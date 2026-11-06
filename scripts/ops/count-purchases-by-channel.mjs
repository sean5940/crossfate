// 채널별 결제 확인 건수 스크립트. 결제가 확인된 구매를 채널(국내·엑심베이)별로 세어 낸다. D1 을 읽기만 한다.
//
// 사용
//   node scripts/ops/count-purchases-by-channel.mjs --channel <domestic|eximbay> (--local | --remote) [--env <이름>] [--first-day <YYYY-MM-DD> --days <N>]
//
// - --channel 은 꼭 준다. domestic 과 eximbay 둘만 받는다.
// - --local 또는 --remote 는 둘 중 하나를 꼭 준다. 기본값이 없다(refund.mjs 와 같다).
// - --env dev 는 wrangler 의 개발 환경(개발용 D1)을 가리킨다.
// - --first-day 와 --days 는 함께 준다. KST 로 첫날 00:00 이상, 첫날부터 N일 뒤 00:00 미만에 결제한 구매만 센다.
//   안 주면 결제 확인된 구매를 모두 센다.
// - 환불된 구매도 결제가 확인된 구매라 센다. 환불 건수는 `그 가운데 환불` 줄에 따로 낸다.
//
// 출력
//   채널: <이름>
//   결제 확인 건수: N
//   그 가운데 환불: M
//   <결제 아이디> <통화> <주 단위 금액> <결제 시각>   (구매마다 한 줄. 결제 시각은 저장된 값 그대로)
//   { "channel": …, "count": …, "refunded": …, "purchases": [{ "id", "currency", "amount", "amountMajor", "paidAt" }] }   (끝 JSON 한 줄)
//
// 종료 코드
//   0  정상
//   1  사용법 오류, D1 조회 실패, 구간을 줬는데 그 채널 행 가운데 하나라도 결제 시각을 읽지 못한 경우
//      (구간 밖 행이어도 읽어야 안팎을 가를 수 있어 셈 전체가 멈춘다)
//
// 테스트 결제를 빼는 일과 포트원 콘솔 대조는 사람이 한다(NFR-global-launch-02).
// SQL 한 문장과 금액 표기와 구간 걸러내기와 결제 시각 읽기는 apps/web/server/purchases/count-by-channel.ts,
// apps/web/server/payment/channel.ts 의 formatMajorAmount, apps/web/server/time.ts 의 parseIsoWithOffset 을
// .mjs 가 import 하지 못해 옮긴 사본이다. 한쪽을 고치면 다른 쪽도 본다.

import { fileURLToPath } from "node:url";

import { createWranglerD1 } from "./refund-adapters.mjs";
import { EXIT } from "./refund-rules.mjs";

const USAGE = [
  "사용: node scripts/ops/count-purchases-by-channel.mjs --channel <domestic|eximbay> (--local | --remote) [--env <이름>] [--first-day <YYYY-MM-DD> --days <N>]",
  "자세한 설명은 이 파일 머리말을 본다.",
];

const CHANNELS = ["domestic", "eximbay"];

const DAY_MS = 24 * 60 * 60 * 1000;

const ISO_WITH_OFFSET =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{3}))?)?(?:Z|([+-])(\d{2}):(\d{2}))$/;

/**
 * parseIsoWithOffset 의 사본이다. 오프셋(Z 또는 ±hh:mm)이 없거나 시·분·초·오프셋이 범위 밖이거나
 * 달력에 없는 날짜면 던진다. `Date.parse` 에 맡기지 않는 까닭은 굴려 읽는 값이 TS 본과 갈리지 않게 하려는 것이다. 밀리초 값을 낸다.
 */
function parseIsoMs(raw) {
  const match = ISO_WITH_OFFSET.exec(raw);
  if (!match) throw new Error(`오프셋이 든 ISO 8601 시각이 아니다: ${raw}`);
  const [, year, month, day, hour, minute, second, millis, sign, offsetHour, offsetMinute] = match;
  const hours = Number(hour);
  const minutes = Number(minute);
  const seconds = Number(second ?? 0);
  const offsetHours = Number(offsetHour ?? 0);
  const offsetMinutes = Number(offsetMinute ?? 0);
  if (hours > 23 || minutes > 59 || seconds > 59 || offsetHours > 23 || offsetMinutes > 59) {
    throw new Error(`오프셋이 든 ISO 8601 시각이 아니다: ${raw}`);
  }
  const wallClock = new Date(0);
  wallClock.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
  wallClock.setUTCHours(hours, minutes, seconds, Number(millis ?? 0));
  if (wallClock.getUTCMonth() !== Number(month) - 1 || wallClock.getUTCDate() !== Number(day)) {
    throw new Error(`오프셋이 든 ISO 8601 시각이 아니다: ${raw}`);
  }
  const offsetMs = (sign === "-" ? -1 : 1) * (offsetHours * 60 + offsetMinutes) * 60 * 1000;
  return wallClock.getTime() - offsetMs;
}

/** 'YYYY-MM-DD' 꼴이면서 달력에 있는 날짜인지 본다. */
function isCalendarDay(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const [year, month, day] = text.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** formatMajorAmount 의 사본이다. USD 199 는 '1.99' 이고 KRW 는 원 그대로다. 부동소수를 피해 정수 나눗셈을 쓴다. */
function formatMajorAmount(currency, minor) {
  if (currency === "KRW") return String(minor);
  return `${Math.trunc(minor / 100)}.${String(minor % 100).padStart(2, "0")}`;
}

/** 채널은 화이트리스트를 지난 값만 넣는다. wrangler --command 에는 바인딩이 없다. */
function countSql(channel) {
  return `select id, currency, amount, paid_at, refunded_at from purchases where settled = 1 and pay_channel = '${channel}' order by julianday(paid_at), id`;
}

/** 첫날 00:00 KST 이상, 첫날부터 days 일 뒤 00:00 KST 미만에 결제한 행만 남기는 조건이다. */
function inWindow({ firstDay, days }) {
  const startMs = parseIsoMs(`${firstDay}T00:00:00+09:00`);
  const endMs = startMs + days * DAY_MS;
  return (row) => {
    const paidMs = parseIsoMs(row.paid_at);
    return startMs <= paidMs && paidMs < endMs;
  };
}

export function parseArgs(argv) {
  let channel = null;
  let target = null;
  let wranglerEnv = null;
  let firstDay = null;
  let days = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--channel" || arg === "--env" || arg === "--first-day" || arg === "--days") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) return { ok: false, message: `${arg} 에 값이 없다.` };
      i += 1;
      if (arg === "--channel") channel = value;
      else if (arg === "--env") wranglerEnv = value;
      else if (arg === "--first-day") firstDay = value;
      else days = value;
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
  if ((firstDay === null) !== (days === null)) return { ok: false, message: "--first-day 와 --days 는 함께 준다." };
  let window = null;
  if (firstDay !== null) {
    if (!isCalendarDay(firstDay)) return { ok: false, message: `--first-day 는 YYYY-MM-DD 꼴의 실제 날짜여야 한다: ${firstDay}` };
    if (!/^[1-9]\d*$/.test(days)) return { ok: false, message: `--days 는 1 이상의 정수여야 한다: ${days}` };
    window = { firstDay, days: Number(days) };
  }
  return { ok: true, args: { channel, target, wranglerEnv, window } };
}

/** factories 로 시험이 D1 대역을 넘긴다. 운영에서는 기본값을 쓴다. */
export async function main(argv, env, factories = {}) {
  void env;
  const parsed = parseArgs(argv);
  if (!parsed.ok) return { exitCode: EXIT.USAGE, lines: [parsed.message, ...USAGE] };
  const { channel, target, wranglerEnv, window } = parsed.args;
  const make = { createWranglerD1, ...factories };
  let allRows;
  try {
    allRows = await make.createWranglerD1({ target, wranglerEnv }).query(countSql(channel));
  } catch (error) {
    return { exitCode: EXIT.USAGE, lines: [`D1 조회에 실패했다: ${error instanceof Error ? error.message : String(error)}`] };
  }
  let rows;
  try {
    rows = window ? allRows.filter(inWindow(window)) : allRows;
  } catch (error) {
    return { exitCode: EXIT.USAGE, lines: [`결제 시각을 읽지 못했다: ${error instanceof Error ? error.message : String(error)}`] };
  }
  const purchases = rows.map((row) => {
    const amount = row.amount ?? 0;
    return { id: row.id, currency: row.currency, amount, amountMajor: formatMajorAmount(row.currency, amount), paidAt: row.paid_at };
  });
  const refunded = rows.filter((row) => row.refunded_at !== null && row.refunded_at !== undefined).length;
  return {
    exitCode: EXIT.OK,
    lines: [
      `채널: ${channel}`,
      `결제 확인 건수: ${purchases.length}`,
      `그 가운데 환불: ${refunded}`,
      ...purchases.map((purchase) => `${purchase.id} ${purchase.currency} ${purchase.amountMajor} ${purchase.paidAt}`),
      JSON.stringify({ channel, count: purchases.length, refunded, purchases }),
    ],
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exitCode, lines } = await main(process.argv.slice(2), process.env);
  for (const line of lines) console.log(line);
  process.exitCode = exitCode;
}
