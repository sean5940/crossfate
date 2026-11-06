// 채널별 결제 확인 건수 스크립트. 결제가 확인된 구매를 채널(국내·엑심베이)별로 세어 낸다. D1 을 읽기만 한다.
//
// 사용
//   node scripts/ops/count-purchases-by-channel.mjs --channel <domestic|eximbay> (--local | --remote) [--env <이름>]
//
// - --channel 은 꼭 준다. domestic 과 eximbay 둘만 받는다.
// - --local 또는 --remote 는 둘 중 하나를 꼭 준다. 기본값이 없다(refund.mjs 와 같다).
// - --env dev 는 wrangler 의 개발 환경(개발용 D1)을 가리킨다.
// - 환불된 구매도 결제가 확인된 구매라 센다. 환불 건수는 `그 가운데 환불` 줄에 따로 낸다.
//
// 출력
//   채널: <이름>
//   결제 확인 건수: N
//   그 가운데 환불: M
//   <결제 아이디> <통화> <주 단위 금액>   (구매마다 한 줄)
//   { "channel": …, "count": …, "refunded": …, "purchases": [{ "id", "currency", "amount", "amountMajor" }] }   (끝 JSON 한 줄)
//
// 종료 코드
//   0  정상
//   1  사용법 오류, D1 조회 실패
//
// 테스트 결제를 빼는 일과 포트원 콘솔 대조는 사람이 한다(NFR-global-launch-02).
// SQL 한 문장과 금액 표기는 apps/web/server/purchases/count-by-channel.ts 와
// apps/web/server/payment/channel.ts 의 formatMajorAmount 를 .mjs 가 import 하지 못해 옮긴 사본이다. 한쪽을 고치면 다른 쪽도 본다.

import { fileURLToPath } from "node:url";

import { createWranglerD1 } from "./refund-adapters.mjs";
import { EXIT } from "./refund-rules.mjs";

const USAGE = [
  "사용: node scripts/ops/count-purchases-by-channel.mjs --channel <domestic|eximbay> (--local | --remote) [--env <이름>]",
  "자세한 설명은 이 파일 머리말을 본다.",
];

const CHANNELS = ["domestic", "eximbay"];

/** formatMajorAmount 의 사본이다. USD 199 는 '1.99' 이고 KRW 는 원 그대로다. 부동소수를 피해 정수 나눗셈을 쓴다. */
function formatMajorAmount(currency, minor) {
  if (currency === "KRW") return String(minor);
  return `${Math.trunc(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

/** 채널은 화이트리스트를 지난 값만 넣는다. wrangler --command 에는 바인딩이 없다. */
function countSql(channel) {
  return `select id, currency, amount, refunded_at from purchases where settled = 1 and pay_channel = '${channel}' order by julianday(paid_at), id`;
}

function parseArgs(argv) {
  let channel = null;
  let target = null;
  let wranglerEnv = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--channel" || arg === "--env") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) return { ok: false, message: `${arg} 에 값이 없다.` };
      i += 1;
      if (arg === "--channel") channel = value;
      else wranglerEnv = value;
    } else if (arg === "--local" || arg === "--remote") {
      const next = arg === "--local" ? "local" : "remote";
      if (target !== null && target !== next) return { ok: false, message: "--local 과 --remote 는 하나만 준다." };
      target = next;
    } else {
      return { ok: false, message: `모르는 인자: ${arg}` };
    }
  }
  if (channel === null) return { ok: false, message: "--channel 이 없다." };
  if (!CHANNELS.includes(channel)) return { ok: false, message: `--channel 은 domestic 또는 eximbay 여야 한다: ${channel}` };
  if (target === null) return { ok: false, message: "--local 또는 --remote 를 꼭 준다." };
  return { ok: true, args: { channel, target, wranglerEnv } };
}

/** factories 로 시험이 D1 대역을 넘긴다. 운영에서는 기본값을 쓴다. */
export async function main(argv, env, factories = {}) {
  void env;
  const parsed = parseArgs(argv);
  if (!parsed.ok) return { exitCode: EXIT.USAGE, lines: [parsed.message, ...USAGE] };
  const { channel, target, wranglerEnv } = parsed.args;
  const make = { createWranglerD1, ...factories };
  let rows;
  try {
    rows = await make.createWranglerD1({ target, wranglerEnv }).query(countSql(channel));
  } catch (error) {
    return { exitCode: EXIT.USAGE, lines: [`D1 조회에 실패했다: ${error instanceof Error ? error.message : String(error)}`] };
  }
  const purchases = rows.map((row) => {
    const amount = row.amount ?? 0;
    // paidAt 은 apps/web/server/purchases/count-by-channel.ts 와 같은 꼴을 지키는 빈 값이다. 저장된 paid_at 을 읽는 일은 뒤 task 가 한다.
    return { id: row.id, currency: row.currency, amount, amountMajor: formatMajorAmount(row.currency, amount), paidAt: "" };
  });
  const refunded = rows.filter((row) => row.refunded_at !== null && row.refunded_at !== undefined).length;
  return {
    exitCode: EXIT.OK,
    lines: [
      `채널: ${channel}`,
      `결제 확인 건수: ${purchases.length}`,
      `그 가운데 환불: ${refunded}`,
      ...purchases.map((purchase) => `${purchase.id} ${purchase.currency} ${purchase.amountMajor}`),
      JSON.stringify({ channel, count: purchases.length, refunded, purchases }),
    ],
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exitCode, lines } = await main(process.argv.slice(2), process.env);
  for (const line of lines) console.log(line);
  process.exitCode = exitCode;
}
