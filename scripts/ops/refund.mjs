// 환불 스크립트. 포트원 결제를 전액 취소하고 D1 구매 기록에 환불 시각을 남긴다.
//
// 사용
//   node scripts/ops/refund.mjs <결제 아이디> --reason "<사유>" (--local | --remote) [--env <이름>] [--execute] [--orphan]
//
// - --local 또는 --remote 는 둘 중 하나를 꼭 준다. 기본값이 없다.
// - --execute 가 없으면 dry-run 이다. 포트원 결제와 D1 행을 읽기만 하고 아무것도 바꾸지 않는다.
// - --env dev 는 wrangler 의 개발 환경(개발용 D1)을 가리킨다.
// - --orphan 은 포트원에만 있는 이중 결제를 포트원 쪽만 취소한다. D1 에 그 결제 아이디의 행이 있으면 거절한다.
//
// 환경 변수
//   PORTONE_API_SECRET  포트원 API 비밀. 인자로 받지 않는다(셸 기록과 ps 에 남는다).
//   셸 기록에 남지 않게 넣는 방법: read -rs PORTONE_API_SECRET && export PORTONE_API_SECRET
//
// 운영 절차
//   1. 요청 접수: 문의 메일에서 결제 아이디와 사유를 확인하고 접수 시각을 적는다. 3영업일 안에 처리한다.
//   2. dry-run: 출력의 결제 아이디·금액·대상·채널 종류(LIVE/TEST)를 요청과 맞춰 본다.
//   3. 실행: 같은 명령에 --execute 를 붙인다.
//   4. 확인: 포트원 콘솔의 취소 내역과 D1 의 refunded_at 을 보고 결과 페이지가 다시 잠겼는지 본다.
//      select 예시: npx wrangler d1 execute DB --remote -c "select refunded_at from purchases where payment_id = '<결제 아이디>'"
//
// 종료 코드
//   0  정상(dry-run 계획 출력 포함)
//   1  사용법 오류
//   2  판정 거절(없는 결제, 이미 환불, 이미 취소 등)
//   3  외부 호출 실패. 아무것도 안 바뀌었거나 취소 여부를 모른다.
//   4  부분 완료. 취소 접수만 됐거나 취소 뒤 D1 기록이 안 됐다.
//      REQUESTED 면 포트원 콘솔에서 취소 완료를 보고 웹훅이나 출력된 SQL 로 기록한다.
//      기록 실패면 출력된 SQL 을 같은 D1 에 직접 실행한다.
//
// 에이전트는 사용자 승인 없이 --remote --execute 를 돌리지 않는다.
// 포트원 조회 호출은 apps/web/lib/payment/portoneClient.ts 와 같은 모양으로 맞췄다. 한쪽을 고치면 다른 쪽도 본다.

import { fileURLToPath } from "node:url";

import { createPortoneClient, createWranglerD1 } from "./refund-adapters.mjs";
import { runRefund } from "./refund-run.mjs";
import { EXIT, parseRefundArgs } from "./refund-rules.mjs";

const USAGE = [
  "사용: node scripts/ops/refund.mjs <결제 아이디> --reason \"<사유>\" (--local | --remote) [--env <이름>] [--execute] [--orphan]",
  "환경 변수 PORTONE_API_SECRET 이 필요하다. 자세한 절차는 이 파일 머리말을 본다.",
];

export async function main(argv, env) {
  const parsed = parseRefundArgs(argv, env);
  if (!parsed.ok) {
    return { exitCode: EXIT.USAGE, lines: [parsed.message, ...USAGE] };
  }
  if (parsed.help) {
    return { exitCode: EXIT.OK, lines: USAGE };
  }
  const { args } = parsed;
  return runRefund(args, {
    portone: createPortoneClient({ apiSecret: env.PORTONE_API_SECRET }),
    d1: createWranglerD1({ target: args.target, wranglerEnv: args.wranglerEnv }),
    now: new Date(),
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exitCode, lines } = await main(process.argv.slice(2), process.env);
  for (const line of lines) console.log(line);
  process.exitCode = exitCode;
}
