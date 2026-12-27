// 1,000원 소원지 운영 명령. 아침마다 볼 것을 모아 보이고 글 하나를 펴거나 가리거나 내린다.
//
// 사용
//   node scripts/ops/wish.mjs list (--local | --remote) [--env <이름>] [--notify]
//   node scripts/ops/wish.mjs show <번호 또는 링크의 열쇠> (--local | --remote) [--env <이름>]
//   node scripts/ops/wish.mjs open <번호> (--local | --remote) [--env <이름>] [--execute]
//   node scripts/ops/wish.mjs no <번호> <까닭> (--local | --remote) [--env <이름>] [--execute]
//   node scripts/ops/wish.mjs clear <번호> (--local | --remote) [--env <이름>] [--execute]
//   node scripts/ops/wish.mjs hide <번호> (--local | --remote) [--env <이름>] [--execute]
//   node scripts/ops/wish.mjs down <번호> <까닭> (--local | --remote) [--env <이름>] [--execute]
//
// - list  돈은 받았는데 안 걸린 것, 내렸는데 환불하지 않은 것, 신고된 글, 펴기를 기다리는 글, 걸린 장수를 차례로 보인다.
//         글은 신고된 것과 기다리는 것에만 찍는다. --env 가 없으면 실제 결제만, 있으면 시험 결제만 구매와 대조한다.
//         --notify 는 하루 한 번 맥 알림을 띄운다. 볼 것이 없으면 이상 없다고 알린다. 알림에는 건수만 적고 화면에도 글 없이 번호만 찍는다.
// - show  신고나 문의가 온 글 하나를 읽는다. 접어서 건 글은 그때만 읽는다. 메일로 온 링크의 열쇠 24자도 받는다.
// - open  고쳐 쓴 글을 편다. 신고도 확인한 것으로 둔다.
// - no    펴지 않고 접힌 채로 둔다. 신고는 건드리지 않는다.
// - clear 신고를 확인한 것으로 둔다. 펴지 않기로 한 글은 그대로 접혀 있다.
// - hide  확인한 글도 줄과 링크에서 가린다.
// - down  내리고 글을 지운다. 되돌릴 수 없다. 이어서 환불할 길을 찍는다.
// - 까닭은 1~8 이다. 1 이름, 2 연락처나 링크, 3 병 이야기, 4 헐뜯는 말, 5 옮겨 온 글, 6 욕설이나 성적인 말, 7 광고, 8 마음이 쓰이는 글.
// - 바꾸는 명령은 --execute 가 없으면 읽기만 하고 무엇이 바뀌는지 보인다.
//
// 환경 변수
//   PORTONE_API_SECRET  list 에만 필요하다. 인자로 받지 않는다. 넣는 법은 refund.mjs 머리말과 같다.
//   PORTONE_STORE_ID    있으면 이 상점의 결제만 대조한다.
//
// 종료 코드: 0 성공, 1 사용법 오류, 2 바꿀 수 없는 소원지, 3 D1 이나 포트원을 읽지 못함.
// 에이전트는 사용자 승인 없이 --remote --execute 를 돌리지 않는다.

import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { findUnrecordedPayments } from "./reconcile-core.mjs";
import { LIST_PURCHASES_SQL } from "./reconcile-d1.mjs";
import { createPortoneLister } from "./reconcile-portone.mjs";
import { createPortoneClient, createWranglerD1 } from "./refund-adapters.mjs";
import { formatKst, refundWindowEndsAt } from "./refund-decision.mjs";
import { EXIT } from "./refund-rules.mjs";

// apps/web/lib/wish/product.ts 의 같은 이름과 값이 같다. 시험이 견준다.
export const WISH_PRODUCT = "bell-wish";
export const WISH_LINE_END = "2027-02-22T00:00:00+09:00";
export const WISH_ERASE_AT = "2027-02-28T00:00:00+09:00";

const REASONS = {
  1: "누구인지 알 수 있는 이름",
  2: "연락처나 링크",
  3: "병 이야기",
  4: "다른 사람을 헐뜯는 말",
  5: "다른 사람이 쓴 글을 옮긴 것",
  6: "욕설이나 성적인 말",
  7: "광고",
  8: "읽고 마음이 쓰인 글",
};
const COMMANDS = { list: 0, show: 1, open: 1, no: 2, clear: 1, hide: 1, down: 2 };
const WISH_ID = /^[0-9A-Za-z]{12}$/;
const WISH_KEY = /^[0-9A-Za-z]{24}$/;
const ENV_NAME = /^[a-z][a-z0-9_-]{0,31}$/;
const AT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** 결제하고 이만큼은 웹훅과 화면의 확인을 기다린다. */
const SETTLE_WAIT = 10 * MINUTE;
const LINE_FULL = 150;
/** 안 걸린 줄이 이보다 많으면 누가 결제 없이 줄만 만들고 있을 수 있다. */
const DRAFTS_MANY = 200;

const USAGE = [
  "사용: node scripts/ops/wish.mjs list (--local | --remote) [--env <이름>] [--notify]",
  "      node scripts/ops/wish.mjs show <번호 또는 열쇠> (--local | --remote) [--env <이름>]",
  "      node scripts/ops/wish.mjs open|clear|hide <번호> (--local | --remote) [--env <이름>] [--execute]",
  "      node scripts/ops/wish.mjs no|down <번호> <까닭 1~8> (--local | --remote) [--env <이름>] [--execute]",
];

/** @returns {{ ok: true, args: object } | { ok: false, message: string }} */
export function parseWishArgs(argv, env) {
  const options = { local: { type: "boolean" }, remote: { type: "boolean" }, env: { type: "string" }, execute: { type: "boolean" }, notify: { type: "boolean" } };
  const fail = (message) => ({ ok: false, message });
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options, allowPositionals: true, strict: true });
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
  const { values, positionals } = parsed;
  const [command, id, reason] = positionals;
  if (!Object.hasOwn(COMMANDS, command ?? "")) return fail("명령은 list·show·open·no·clear·hide·down 가운데 하나다.");
  if (positionals.length !== COMMANDS[command] + 1) return fail(`${command} 의 인자 수가 맞지 않는다.`);
  if (id !== undefined && !WISH_ID.test(id) && !(command === "show" && WISH_KEY.test(id))) return fail("소원지 번호는 영문자와 숫자 12자다. 열쇠 24자는 show 만 받는다.");
  if (reason !== undefined && !Object.hasOwn(REASONS, reason)) return fail("까닭은 1~8 이다.");
  if (Boolean(values.local) === Boolean(values.remote)) return fail("--local 과 --remote 중 정확히 하나를 줘야 한다.");
  if (values.env !== undefined && !ENV_NAME.test(values.env)) return fail("--env 이름 형식이 맞지 않는다.");
  if (values.notify && command !== "list") return fail("--notify 는 list 에만 쓴다.");
  if (values.execute && COMMANDS[command] === 0) return fail("list 에는 --execute 를 쓰지 않는다.");
  if (command === "list" && !env.PORTONE_API_SECRET) return fail("환경 변수 PORTONE_API_SECRET 이 비어 있다.");
  return {
    ok: true,
    args: {
      command,
      id: id ?? null,
      reason: reason === undefined ? null : Number(reason),
      target: values.local ? "local" : "remote",
      wranglerEnv: values.env ?? null,
      execute: Boolean(values.execute),
      notify: Boolean(values.notify),
    },
  };
}

function isoLiteral(date) {
  const text = date.toISOString();
  if (!AT.test(text)) throw new Error("시각 형식이 맞지 않는다.");
  return `'${text}'`;
}
function idLiteral(id) {
  if (!WISH_ID.test(id)) throw new Error("소원지 번호 형식이 맞지 않는다.");
  return `'${id}'`;
}
function reasonLiteral(reason) {
  if (!Object.hasOwn(REASONS, reason)) throw new Error("까닭 번호가 맞지 않는다.");
  return String(reason);
}

const PURCHASE = `left join purchases p on p.product_id = '${WISH_PRODUCT}' and p.target_id = w.id and p.payment_id = w.payment_id`;
const HANGING = "hung_at is not null and down_by is null";

const SHOWN = ["id", "payment_id", "body", "open_wanted", "review", "down_by", "reported_at", "link_reported_at", "report_checked_at", "hung_at"];

/** 한 장의 글과 상태다. 열쇠로 찾아도 열쇠는 읽어 오지 않는다. */
export const showSql = (id) =>
  `select ${SHOWN.map((name) => `w.${name}`).join(", ")}, p.paid_at, p.refunded_at from bell_paid_wishes w ${PURCHASE} ` +
  `where ${WISH_KEY.test(id) ? `w.read_key = '${id}'` : `w.id = ${idLiteral(id)}`};`;

/** 명령마다 바꾸는 문장이다. 조건에 맞지 않으면 돌려주는 줄이 없다. */
export const CHANGE_SQL = {
  open: (id, now) =>
    `update bell_paid_wishes set review = 'ok', review_reason = null, reported_at = null, link_reported_at = null, report_checked_at = ${isoLiteral(now)} ` +
    `where id = ${idLiteral(id)} and open_wanted = 1 and review in ('wait', 'no') and ${HANGING} returning id;`,
  no: (id, _now, reason) =>
    `update bell_paid_wishes set review = 'no', review_reason = ${reasonLiteral(reason)} where id = ${idLiteral(id)} and open_wanted = 1 and ${HANGING} returning id;`,
  clear: (id, now) =>
    `update bell_paid_wishes set reported_at = null, link_reported_at = null, report_checked_at = ${isoLiteral(now)} where id = ${idLiteral(id)} and ${HANGING} returning id;`,
  hide: (id, now) =>
    `update bell_paid_wishes set reported_at = ${isoLiteral(now)}, link_reported_at = ${isoLiteral(now)}, report_checked_at = null where id = ${idLiteral(id)} and ${HANGING} returning id;`,
  down: (id, _now, reason) =>
    `update bell_paid_wishes set down_by = 'operator', down_reason = ${reasonLiteral(reason)}, body = null where id = ${idLiteral(id)} and down_by is null returning id;`,
};

const DONE = {
  open: "글을 폈다.",
  no: "접힌 채로 두었다.",
  clear: "신고를 확인한 것으로 두었다.",
  hide: "줄과 링크에서 가렸다.",
  down: "소원지를 내리고 글을 지웠다.",
};

/**
 * 구매는 있는데 안 걸린 것이다. 걸렸던 줄을 모두 지운 뒤에는 줄이 없는 구매가 정상이므로 줄이 남은 것만 본다.
 */
export const paidNotHungSql = (now) =>
  `select w.id, p.target_id, p.payment_id, p.paid_at from purchases p left join bell_paid_wishes w on w.id = p.target_id and w.payment_id = p.payment_id ` +
  `where p.product_id = '${WISH_PRODUCT}' and p.refunded_at is null and ` +
  `${now < new Date(WISH_ERASE_AT) ? "w.hung_at is null" : "w.id is not null and w.hung_at is null"} order by p.paid_at;`;
export const oldDraftsSql = (now) =>
  `select id, payment_id from bell_paid_wishes where hung_at is null and created_at <= ${isoLiteral(new Date(now.getTime() - SETTLE_WAIT))} order by created_at;`;
const NOT_REFUNDED_SQL = `select w.id, w.payment_id, w.down_reason, p.paid_at from bell_paid_wishes w ${PURCHASE} where w.down_by = 'operator' and p.id is not null and p.refunded_at is null order by p.paid_at;`;
const REPORTED_SQL = `select id, body, open_wanted, review, reported_at, link_reported_at, report_checked_at from bell_paid_wishes where (reported_at is not null or link_reported_at is not null) and ${HANGING} order by report_checked_at is not null, coalesce(reported_at, link_reported_at);`;
const WAITING_SQL = `select id, body, hung_at from bell_paid_wishes where review = 'wait' and ${HANGING} order by hung_at;`;
const COUNT_SQL = `select count(case when ${HANGING} then 1 end) as hung, count(case when hung_at is null then 1 end) as drafts from bell_paid_wishes;`;

const kst = (iso) => (iso && !Number.isNaN(Date.parse(iso)) ? formatKst(new Date(iso)) : "모름");
const seen = (iso) => (iso ? kst(iso) : "없음");
const place = ({ target, wranglerEnv }) => `--${target}${wranglerEnv ? ` --env ${wranglerEnv}` : ""}`;

/** 돌려줄 길이다. 7일이 지나면 환불 도구가 거절하므로 포트원 콘솔에서 취소한다. */
function refundLines(row, args, now) {
  if (row.refunded_at) return ["이미 환불했다."];
  if (!row.paid_at) return [`구매 행이 없다. 포트원에 낸 돈이 있으면 이렇게 취소한다: node scripts/ops/refund.mjs ${row.payment_id} --reason "소원지" --orphan ${place(args)}`];
  if (now < refundWindowEndsAt(new Date(row.paid_at))) {
    return [`환불: node scripts/ops/refund.mjs ${row.payment_id} --reason "소원지" --inquiry-at ${formatKst(now)} ${place(args)}`];
  }
  return [
    `결제한 지 7일이 지나 환불 도구가 거절한다. 포트원 콘솔에서 결제 번호 ${row.payment_id} 를 전액 취소한다. 웹훅이 환불 시각을 쓰고 글을 지운다.`,
    // 이미 취소된 결제면 환불 도구가 기한을 보기 전에 D1 을 고치는 SQL 을 찍는다.
    `취소한 뒤 show 로 내려갔는지 본다. 그대로면 이렇게 돌려 찍히는 SQL 을 실행한다: node scripts/ops/refund.mjs ${row.payment_id} --reason "소원지" --inquiry-at ${formatKst(now)} ${place(args)}`,
  ];
}

async function readMoneyTrouble({ d1, portone, lister, now }, { wranglerEnv }) {
  const found = new Map();
  // 개발 서버의 시험 결제와 운영의 실제 결제가 한 상점에 섞여 있다. 다른 쪽 결제는 이 D1 에 없는 것이 맞다.
  const otherChannel = wranglerEnv === null ? "TEST" : "LIVE";
  for (const row of await d1.query(paidNotHungSql(now))) {
    found.set(row.payment_id, { id: row.target_id, paidAt: row.paid_at, why: "구매는 있는데 안 걸림" });
  }
  const drafts = await d1.query(oldDraftsSql(now));
  for (const { id, payment_id: paymentId } of drafts) {
    if (found.has(paymentId)) continue;
    const lookup = await portone.getPayment(paymentId);
    if (lookup.kind === "error") throw new Error(`포트원 조회 실패(${lookup.message})`);
    if (lookup.kind === "found" && lookup.payment.status === "PAID") found.set(paymentId, { id, paidAt: lookup.payment.paidAt, channel: lookup.payment.channel?.type, why: "냈는데 우리 확인을 통과하지 못함" });
  }
  const listed = await lister.listPaidPayments({ from: new Date(now.getTime() - 7 * DAY).toISOString(), until: now.toISOString() });
  if (listed.kind === "error") throw new Error(`포트원 목록 조회 실패(${listed.message})`);
  const { missing } = findUnrecordedPayments(listed.payments, await d1.query(LIST_PURCHASES_SQL));
  for (const { paymentId, paidAt, target, channelType } of missing) {
    if (channelType === otherChannel) continue;
    // 리포트 결제의 대조는 reconcile-payments.mjs 가 한다. 대상을 못 읽는 결제는 어느 쪽인지 몰라 여기에도 보인다.
    if (found.has(paymentId) || (target !== null && target.productId !== WISH_PRODUCT)) continue;
    if (paidAt && now.getTime() - Date.parse(paidAt) < SETTLE_WAIT) continue;
    found.set(paymentId, { id: target?.targetId ?? "모름", paidAt, channel: channelType ?? "모름", why: "구매 행이 없음" });
  }
  return [...found].map(([paymentId, rest]) => ({ paymentId, ...rest }));
}

async function runList(args, deps) {
  const { d1, now } = deps;
  const money = await readMoneyTrouble(deps, args);
  const notRefunded = await d1.query(NOT_REFUNDED_SQL);
  const reported = await d1.query(REPORTED_SQL);
  const waiting = await d1.query(WAITING_SQL);
  const { hung = 0, drafts = 0 } = (await d1.query(COUNT_SQL))[0] ?? {};
  // 알림은 정해진 시각에 혼자 돈다. 그때의 출력은 파일에 남을 수 있어 글을 찍지 않는다.
  const bodyOf = (row) => (args.notify ? [] : [`     ${row.body}`]);

  const lines = [`실행 시각: ${formatKst(now)}`, `1. 돈은 받았는데 안 걸린 것 ${money.length}건`];
  for (const { paymentId, id, paidAt, channel, why } of money) lines.push(`   ${id} / 결제 번호 ${paymentId} / ${kst(paidAt)} / ${why}${channel ? ` / 채널 ${channel}` : ""}`);
  lines.push(`2. 내렸는데 환불하지 않은 것 ${notRefunded.length}건`);
  for (const row of notRefunded) lines.push(`   ${row.id} / ${kst(row.paid_at)} / ${REASONS[row.down_reason] ?? "까닭 없음"}`, ...refundLines(row, args, now).map((line) => `     ${line}`));
  if (notRefunded.length > 0 && now >= new Date(WISH_LINE_END)) lines.push("   2월 28일 새벽에 이 목록이 지워진다. 그 전에 환불을 끝낸다.");
  lines.push(`3. 신고된 글 ${reported.length}건`);
  for (const row of reported) {
    const where = [row.reported_at && "줄", row.link_reported_at && "링크"].filter(Boolean).join("·");
    const how = row.open_wanted ? "펴서 건 글" : "접어서 건 글";
    lines.push(`   ${row.id} / ${kst(row.reported_at ?? row.link_reported_at)} ${where}에서 신고 / ${how}${row.report_checked_at ? " / 확인한 적 있음" : ""}`, ...bodyOf(row));
  }
  lines.push(`4. 펴기를 기다리는 글 ${waiting.length}건`);
  for (const row of waiting) lines.push(`   ${row.id} / ${kst(row.hung_at)}`, ...bodyOf(row));
  lines.push(`5. 걸린 소원지 ${hung}장${hung > LINE_FULL ? ". 줄을 나눠 받게 고칠 때" : ""}`, `   안 걸린 줄 ${drafts}개`);

  if (args.notify) {
    const many = drafts > DRAFTS_MANY ? `, 안 걸린 줄 ${drafts}` : "";
    const quiet = many === "" && [money, notRefunded, reported, waiting].every((found) => found.length === 0);
    await deps.notify(
      quiet
        ? `이상 없음, 걸린 것 ${hung}장`
        : `안 걸린 돈 ${money.length}, 환불 남음 ${notRefunded.length}, 신고 ${reported.length}, 기다리는 글 ${waiting.length}${many}`,
    );
  }
  return { exitCode: EXIT.OK, lines };
}

/** 글은 싣지 않는다. 글을 읽는 것은 show 와 list 뿐이다. */
const describe = (row) => [
  `번호: ${row.id}`,
  `거는 법: ${row.open_wanted ? "펴서" : "접어서"} / 읽기: ${row.review ?? "없음"} / 내림: ${row.down_by ?? "아님"}`,
  `신고: 줄 ${seen(row.reported_at)} / 링크 ${seen(row.link_reported_at)} / 확인 ${seen(row.report_checked_at)}`,
  `결제 번호: ${row.payment_id} / 결제 시각 ${kst(row.paid_at)} / 걸린 때 ${kst(row.hung_at)}`,
];

async function runOne(args, { d1, now }) {
  const row = (await d1.query(showSql(args.id)))[0];
  if (!row) return { exitCode: EXIT.REFUSED, lines: ["그런 소원지가 없다."] };
  if (args.command === "show") return { exitCode: EXIT.OK, lines: [...describe(row), `글: ${row.body ?? "지워짐"}`] };

  const sql = CHANGE_SQL[args.command](args.id, now, args.reason);
  if (!args.execute) {
    return { exitCode: EXIT.OK, lines: [...describe(row), `바꿀 문장: ${sql}`, "dry-run: 아무것도 바꾸지 않았다. 실행하려면 --execute 를 붙인다."] };
  }
  const changed = (await d1.query(sql))[0];
  if (!changed) return { exitCode: EXIT.REFUSED, lines: [`소원지 ${args.id} 는 지금 ${args.command} 로 바꿀 수 없는 상태다. show 로 확인한다.`] };
  const lines = [`소원지 ${args.id}: ${DONE[args.command]}`];
  if (args.reason !== null) lines.push(`까닭: ${REASONS[args.reason]}`);
  if (args.command === "no" && (row.reported_at || row.link_reported_at)) {
    lines.push(`신고가 남아 있다. 이어서 clear 를 친다: node scripts/ops/wish.mjs clear ${args.id} ${place(args)} --execute`);
  }
  if (args.command === "no") lines.push("쓴 사람이 메일로 돌려 달라고 하면 이렇게 한다.");
  if (args.command === "no" || args.command === "down") lines.push(...refundLines(row, args, now));
  return { exitCode: EXIT.OK, lines };
}

/** 알림에는 건수만 싣는다. 글은 넘기지 않는다. */
function notifyMac(text) {
  return new Promise((resolve) => {
    execFile("osascript", ["-e", "on run argv", "-e", 'display notification (item 1 of argv) with title "소원지"', "-e", "end run", text], () => resolve());
  });
}

const DEFAULT_FACTORIES = { createPortoneClient, createPortoneLister, createWranglerD1, notify: notifyMac, now: () => new Date() };

/** factories 로 시험이 포트원·D1 대역과 시계를 넘긴다. */
export async function main(argv, env, factories = {}) {
  const parsed = parseWishArgs(argv, env);
  const make = { ...DEFAULT_FACTORIES, ...factories };
  if (!parsed.ok) {
    if (argv.includes("--notify")) await make.notify("소원지 목록을 읽지 못했다. 비밀값이나 인자가 빠졌다.");
    return { exitCode: EXIT.USAGE, lines: [parsed.message, ...USAGE] };
  }
  const { args } = parsed;
  const apiSecret = env.PORTONE_API_SECRET;
  const deps = {
    d1: make.createWranglerD1({ target: args.target, wranglerEnv: args.wranglerEnv }),
    portone: make.createPortoneClient({ apiSecret }),
    lister: make.createPortoneLister({ apiSecret, storeId: env.PORTONE_STORE_ID || null }),
    notify: make.notify,
    now: make.now(),
  };
  try {
    return await (args.command === "list" ? runList(args, deps) : runOne(args, deps));
  } catch (error) {
    if (args.notify) await deps.notify("소원지 목록을 읽지 못했다. 터미널에서 list 를 돌려 본다.");
    return { exitCode: EXIT.EXTERNAL, lines: [`읽거나 쓰지 못했다: ${error instanceof Error ? error.message : String(error)}`] };
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { exitCode, lines } = await main(process.argv.slice(2), process.env);
  for (const line of lines) console.log(line);
  process.exitCode = exitCode;
}
