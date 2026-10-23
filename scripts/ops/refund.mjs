// 환불 스크립트. 포트원 결제를 전액 취소하고 D1 구매 기록에 환불 시각을 남긴다.
//
// 사용
//   node scripts/ops/refund.mjs <결제 아이디> --reason "<사유>" --inquiry-at <ISO 8601+오프셋> (--local | --remote) [--env <이름>] [--execute]
//   node scripts/ops/refund.mjs <결제 아이디> --reason "<사유>" --orphan (--local | --remote) [--env <이름>] [--execute]
//
// - --inquiry-at 은 문의를 접수한 시각이고 환불 기간은 이 시각으로 잰다. 스크립트를 돌린 시각이 아니다.
//   오프셋까지 적는다(예: 2026-10-10T14:03:00+09:00). 오프셋이 없거나 달력에 없는 날이면 사용법 오류다.
// - 판정은 열람 여부를 먼저 본다. 구매자가 이미 연 구매는 기간 안이어도 거절하고, 안 열었으면 문의가 환불 기간 안인지 본다.
//   기간은 결제 확인 날짜(한국 시각)의 다음 날을 1일로 세어 7일째 날 23:59:59 KST 까지다.
//   8일째 날 00:00:00 KST 부터는 기간 밖이다. 터미널 시간대와 상관없다.
// - 출력의 맨 첫 줄은 환불·dry-run 계획·거절·오류 어느 쪽이든 `실행 시각: …` 이다. --orphan 출력과 사용법 오류에는 이 줄이 없다.
//   기간 지남으로 거절한 출력에는 기간의 마지막 시각을 `환불 기간 마지막 시각: …` 줄로 적는다.
// - --local 또는 --remote 는 둘 중 하나를 꼭 준다. 기본값이 없다.
// - --execute 가 없으면 dry-run 이다. 포트원 결제와 D1 행을 읽기만 하고 아무것도 바꾸지 않는다. 거절 판정은 dry-run 에서도 나온다.
// - --env dev 는 wrangler 의 개발 환경(개발용 D1)을 가리킨다.
// - --orphan 은 포트원에만 있는 이중 결제를 포트원 쪽만 취소한다. D1 에 그 결제 아이디의 행이 있으면 거절한다.
//   구매 행이 없어 견줄 시각이 없으므로 --inquiry-at 을 함께 주면 사용법 오류다.
//
// 환경 변수
//   PORTONE_API_SECRET  포트원 API 비밀. 인자로 받지 않는다(셸 기록과 ps 에 남는다).
//   셸 기록에 남지 않게 넣는 방법: read -rs PORTONE_API_SECRET && export PORTONE_API_SECRET
//
// 운영 절차
//   1. 요청 접수: 문의 메일에서 결제 아이디와 사유를 확인하고 문의를 접수한 시각을 오프셋(+09:00 등)까지 확인해 적는다. 3영업일 안에 처리한다.
//      보류 규칙: 약관 운영 배포 뒤 열어보기 단계 운영 배포 전에 접수된 문의는 열어보기 코드가 선 뒤에 이 스크립트로 판정하고 출력 첫 줄의 실행 시각을 체크리스트에 적는다. dry-run 과 --execute 는 각자 실행 시각을 내므로 결과를 낸 실행의 첫 줄을 적는다(거절이면 그 판정을 낸 실행, 환불이면 --execute 실행).
//   2. dry-run: --inquiry-at 에 그 시각을 넣어 돌린다. 출력의 결제 아이디·금액·대상·채널 종류(LIVE/TEST)를 요청과 맞춰 본다.
//      거절 줄(열람함·기간 지남)이 나오면 3단계로 가지 않고 접수 시각이 맞는지 다시 확인한다.
//   3. 실행: 같은 명령에 --execute 를 붙인다.
//   4. 확인: 포트원 콘솔의 취소 내역과 D1 의 refunded_at·refund_inquiry_at 을 보고 결과 페이지가 다시 잠겼는지 본다.
//      select 예시: npx wrangler d1 execute DB --remote -c "select refunded_at, refund_inquiry_at, refund_claimed_at, opened_at from purchases where payment_id = '<결제 아이디>'"
//      refund_claimed_at 만 있고 refunded_at 이 비어 있으면 취소 뒤 기록이 안 된 것이다. opened_at 이 있으면 구매자가 이미 연 구매다.
//
// 종료 코드
//   0  환불 완료, 또는 dry-run 계획 출력
//   1  사용법·입력 오류(문의 시각의 꼴·범위, 결제 확인 전, 이미 환불, 없는 결제, 처리 중 표시가 이미 있음, 이관 0005 미적용),
//      조회 실패, 취소 실패, 취소 뒤 기록 실패, 포트원이 취소를 접수만 한 상태
//   2  판정 거절(열람함·기간 지남, 이미 취소됨·결제 완료 아님 등)
//   1 가운데 취소 접수만 됐거나 취소 뒤 D1 기록이 안 된 경우는 출력의 안내를 따른다.
//      REQUESTED 면 포트원 콘솔에서 취소 완료를 보고 웹훅이나 출력된 SQL 로 기록한다.
//      기록 실패면 출력된 SQL 을 같은 D1 에 직접 실행한다.
//
// 운영 D1 에 이관 0005 를 적용하기 전에는 --remote 로 쓸 수 없다. 새 칸이 없으면 스크립트가 쓰기 전에 입력 오류로 멈춘다.
// 에이전트는 사용자 승인 없이 --remote --execute 를 돌리지 않는다.
// 포트원 조회 호출은 apps/web/lib/payment/portoneClient.ts 와 같은 모양으로 맞췄다. 한쪽을 고치면 다른 쪽도 본다.

import { fileURLToPath } from "node:url";

import { createPortoneClient, createWranglerD1 } from "./refund-adapters.mjs";
import { runRefund } from "./refund-run.mjs";
import { EXIT, parseRefundArgs } from "./refund-rules.mjs";

const USAGE = [
  "사용: node scripts/ops/refund.mjs <결제 아이디> --reason \"<사유>\" --inquiry-at <ISO 8601+오프셋> (--local | --remote) [--env <이름>] [--execute]",
  "      node scripts/ops/refund.mjs <결제 아이디> --reason \"<사유>\" --orphan (--local | --remote) [--env <이름>] [--execute]",
  "환경 변수 PORTONE_API_SECRET 이 필요하다. 자세한 절차는 이 파일 머리말을 본다.",
];

const DEFAULT_FACTORIES = { createPortoneClient, createWranglerD1, now: () => new Date() };

/** factories 로 시험이 포트원·D1 대역과 시계를 넘긴다. 운영에서는 기본값을 쓴다. */
export async function main(argv, env, factories = {}) {
  const parsed = parseRefundArgs(argv, env);
  if (!parsed.ok) {
    return { exitCode: EXIT.USAGE, lines: [parsed.message, ...USAGE] };
  }
  if (parsed.help) {
    return { exitCode: EXIT.OK, lines: USAGE };
  }
  const { args } = parsed;
  const make = { ...DEFAULT_FACTORIES, ...factories };
  return runRefund(args, {
    portone: make.createPortoneClient({ apiSecret: env.PORTONE_API_SECRET }),
    d1: make.createWranglerD1({ target: args.target, wranglerEnv: args.wranglerEnv }),
    now: make.now(),
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exitCode, lines } = await main(process.argv.slice(2), process.env);
  for (const line of lines) console.log(line);
  process.exitCode = exitCode;
}
