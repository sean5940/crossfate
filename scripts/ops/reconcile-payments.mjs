// 결제 대조 스크립트. 포트원에는 결제 완료인데 D1 구매 기록에 없는 결제를 찾아 보여 준다.
// 읽기 전용이다. 포트원 결제를 취소하지 않고 D1 도 바꾸지 않는다.
//
// 사용
//   node scripts/ops/reconcile-payments.mjs --from <날짜> [--until <날짜>] (--local | --remote) [--env <이름>] [--d1-json <파일>] [--store <아이디>]
//
// - 날짜는 YYYY-MM-DD(UTC 자정) 또는 시간대가 붙은 ISO 8601 시각(2026-10-08T09:00:00+09:00)이다.
// - --until 을 생략하면 현재보다 10분 앞이다. 결제 직후 아직 확인하지 않은 결제를 이중 결제로 오인하지 않으려는 것이다.
// - --local 또는 --remote 는 둘 중 하나를 꼭 준다. 기본값이 없다. 출력되는 취소 명령 예시가 가리킬 D1 이기도 하다.
// - --d1-json 은 D1 을 wrangler 로 부르지 않고 저장해 둔 wrangler 출력 파일에서 읽는다.
//   이때도 --local/--remote 는 취소 명령 예시의 대상으로만 쓰이므로 꼭 준다.
//   파일 만들기(apps/web 에서): npx wrangler d1 execute DB --remote --command "select payment_id, product_id, target_id, refunded_at from purchases where payment_id is not null;" --json > d1.json
//   위 select 는 reconcile-d1.mjs 의 LIST_PURCHASES_SQL 과 같은 문장이다. 한쪽을 고치면 다른 쪽도 본다.
// - --env dev 는 wrangler 의 개발 환경(개발용 D1)을 가리킨다.
// - --store 는 포트원 상점 아이디다. 생략하면 환경 변수 PORTONE_STORE_ID 를 쓰고 그것도 없으면 상점으로 거르지 않는다.
//
// 환경 변수
//   PORTONE_API_SECRET  포트원 API 비밀. 인자로 받지 않는다(셸 기록과 ps 에 남는다).
//   PORTONE_STORE_ID    선택. --store 의 기본값.
//
// 운영 절차
//   1. 기간 정하기: 확인하려는 날부터 오늘까지로 잡는다.
//      날짜만 적은 --from·--until 은 UTC 자정, 곧 한국 시간 오전 9시로 읽는다.
//      한국 날짜 하루를 통째로 보려면 2026-10-08T00:00:00+09:00 처럼 +09:00 을 붙인 시각으로 적는다.
//   2. 실행: 위 사용 형식대로 돌린다.
//   3. 출력 읽기: 같은 대상에 기록된 다른 결제가 있으면 이중 결제로 보인다.
//      없으면 결제만 되고 리포트가 안 열린 건일 수 있어 문의 내역부터 본다.
//   4. 취소할 건: 출력의 refund.mjs ... --orphan 명령 예시를 먼저 dry-run 으로 돌려 계획을 보고 맞으면 --execute 를 붙인다.
//
// 종료 코드
//   0  완료. D1 에 없는 결제가 있어도 0 이다(읽기 전용 보고).
//   1  사용법 오류
//   3  외부 호출 실패. 포트원 조회나 D1 읽기가 안 돼 보고를 만들지 못했다.
//
// 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.

import { fileURLToPath } from "node:url";

import { parseReconcileArgs } from "./reconcile-args.mjs";
import { findUnrecordedPayments } from "./reconcile-core.mjs";
import { readD1RowsFromFile, readD1RowsViaWrangler } from "./reconcile-d1.mjs";
import { createPortoneLister } from "./reconcile-portone.mjs";
import { formatReport } from "./reconcile-report.mjs";
import { createWranglerD1 } from "./refund-adapters.mjs";
import { EXIT } from "./refund-rules.mjs";

const USAGE = [
  "사용: node scripts/ops/reconcile-payments.mjs --from <날짜> [--until <날짜>] (--local | --remote) [--env <이름>] [--d1-json <파일>] [--store <아이디>]",
  "환경 변수 PORTONE_API_SECRET 이 필요하다. 자세한 절차는 이 파일 머리말을 본다.",
];

function createDeps(env, args) {
  return {
    portone: createPortoneLister({ apiSecret: env.PORTONE_API_SECRET, storeId: args.storeId }),
    d1: {
      viaWrangler: () => readD1RowsViaWrangler(createWranglerD1({ target: args.target, wranglerEnv: args.wranglerEnv })),
      fromFile: (path) => readD1RowsFromFile(path),
    },
  };
}

/** @param {{ now?: Date, portone: object, d1: object } | undefined} deps 없으면 실제 어댑터를 만든다 */
export async function main(argv, env, deps) {
  const parsed = parseReconcileArgs(argv, env, deps?.now ?? new Date());
  if (!parsed.ok) {
    return { exitCode: EXIT.USAGE, lines: [parsed.message, ...USAGE] };
  }
  if (parsed.help) {
    return { exitCode: EXIT.OK, lines: USAGE };
  }
  const { args } = parsed;
  const { portone, d1 } = deps ?? createDeps(env, args);

  const listed = await portone.listPaidPayments({ from: args.from, until: args.until });
  if (listed.kind === "error") {
    return { exitCode: EXIT.EXTERNAL, lines: [`포트원 결제 목록을 읽지 못했다: ${listed.message}`] };
  }
  let d1Rows;
  try {
    d1Rows = args.d1JsonPath !== null ? await d1.fromFile(args.d1JsonPath) : await d1.viaWrangler();
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { exitCode: EXIT.EXTERNAL, lines: [`D1 구매 기록을 읽지 못했다: ${reason}`] };
  }

  const { checked, missing } = findUnrecordedPayments(listed.payments, d1Rows);
  const lines = formatReport({
    range: { from: args.from, until: args.until },
    checked,
    missing,
    d1Target: { target: args.target, wranglerEnv: args.wranglerEnv },
  });
  return { exitCode: EXIT.OK, lines };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exitCode, lines } = await main(process.argv.slice(2), process.env);
  for (const line of lines) console.log(line);
  process.exitCode = exitCode;
}
