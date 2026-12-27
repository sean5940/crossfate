// @vitest-environment node
/**
 * TC-age-limit-off-006 판정 집계가 픽스처에서 기간과 숫자 셋(5·2·잴 수 없음)만 내고 어떤 표도 바꾸지 않는다(TASK-2).
 *
 * 머리 단언은 TASK-0a 가 채운 `CHILD_AGE_LIMIT`·`PAYMENT_START_ROW_PRODUCTS`·`PAYMENT_START_MEASURABLE` 만 견준다.
 * 픽스처는 기존 저장 경로로 넣는다. 만든 시각은 시계를 그 시각으로 옮긴 뒤 저장해 정한다.
 * - 결과: `parseBirthFields` → `saveReading(input, nickname)`(개인 결과 저장 메서드)
 * - 궁합 상대: `saveReading` → `saveMatch(a1, 상대)`(`submitMatch` 는 같은 두 줄을 `saveReadingAndMatch` 로 한 번에 쓴다)
 * - luck-deep 결제 시작: 운영 서버 액션 `unlockReport` 를 결제창 방식(`prepare: "window"`) 대역으로 두 번 부른다(결제 확인 전에서 멈춘다)
 * - luck-deep 결제 확인: 기존 결제 확인 저장 경로 `recordPurchase(..., settled true)`
 * - year-deep 결제 시작: `startPeriodPurchase(..., null, deps)`
 * 판정 집계 명령이 넘기는 값과 같게 세 함수를 조합한다(테스트 계획 N절 상류 확인 1).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { d1Store } from "@/lib/db/d1";
import { parseBirthFields } from "@/lib/parse";
import { saveMatch, saveReading } from "@/lib/store";
import { formatKst } from "@/server/time";
import { parsePeriod } from "@/server/metrics/period";
import { createD1JudgmentTallySource } from "@/server/metrics/judgment-tally-source";
import {
  CHILD_AGE_LIMIT,
  PAYMENT_START_MEASURABLE,
  PAYMENT_START_ROW_PRODUCTS,
  computeJudgmentTally,
  formatJudgmentTally,
} from "@/server/metrics/judgment-tally";
import { startPeriodPurchase } from "@/server/fortune-calendar/start-purchase";
import { createD1GroupStore } from "@/server/groups/d1-group-store";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import { runUnlockReportForTest, unlockReportFormForTest } from "@/test-support/locale-flows";

import { newWorld, worldDb } from "./support/world-db";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/world-db")).worldHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/world-db")).worldDbModule }));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/world-db")).worldPurchaseStoreModule,
}));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) =>
  (await import("../epic-20261102/support/context-parts")).groupReleasedModuleOf(await importOriginal<object>()),
);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const S = "2026-11-01T00:00:00+09:00";
const E = "2026-12-01T00:00:00+09:00";

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-tally-secret");
  newWorld();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

function at(iso: string): void {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(iso));
}

async function saveResultAt(iso: string, birthDate: string, nickname: string): Promise<string> {
  at(iso);
  const parsed = parseBirthFields({ date: birthDate, time: "08:30", unknownTime: false, calendar: "solar", gender: "male", locale: "ko" });
  if (!parsed.ok) throw new Error(`픽스처 생년월일을 읽지 못했다: ${birthDate} ${parsed.error}`);
  const saved = await saveReading(parsed.input, nickname);
  vi.useRealTimers();
  return saved.id;
}

/** 모든 사용자 표의 행 수와 행 값이다. */
async function tableSnapshot(): Promise<Record<string, unknown[]>> {
  const db = worldDb();
  const tables = await db
    .prepare("select name from sqlite_master where type = 'table' and substr(name, 1, 7) <> 'sqlite_' order by name")
    .run<{ name: string }>();
  const out: Record<string, unknown[]> = {};
  for (const { name } of tables.results) out[name] = (await db.prepare(`select * from "${name}" order by rowid`).run()).results;
  return out;
}

describe("TC-age-limit-off-006 판정 집계", () => {
  it("TC-age-limit-off-006 픽스처에서 기간과 숫자 셋(5·2·잴 수 없음)만 내고 생년월일·아이디·닉네임이 없으며 어떤 표도 바꾸지 않는다", async () => {
    expect(CHILD_AGE_LIMIT).toBe(14);
    expect([...PAYMENT_START_ROW_PRODUCTS]).toEqual(expect.arrayContaining(["luck-deep", "year-deep"]));
    expect(PAYMENT_START_MEASURABLE).toBe(false);

    const ids = {
      a1: await saveResultAt("2026-11-10T12:00:00+09:00", "1996-05-17", "어른하나"),
      a2: await saveResultAt("2026-11-11T12:00:00+09:00", "1996-05-17", "어른둘"),
      c1: await saveResultAt("2026-11-15T12:00:00+09:00", "2012-11-16", "아이하나"),
      c2: await saveResultAt("2026-11-20T10:00:00+09:00", "2012-11-21", "아이둘"),
      e1: await saveResultAt("2026-11-18T00:30:00+09:00", "2012-11-18", "생일당일"),
      o1: await saveResultAt("2026-10-20T12:00:00+09:00", "2012-10-21", "기간밖"),
      partner: await saveResultAt("2026-11-12T12:00:00+09:00", "2012-11-13", "상대아이"),
    };
    at("2026-11-12T12:00:00+09:00");
    const match = await saveMatch(ids.a1, ids.partner);
    vi.useRealTimers();

    // c1: luck-deep 결제 시작 두 번(결제창 대역에서 멈춘다).
    for (let i = 0; i < 2; i += 1) {
      await runUnlockReportForTest({ formData: unlockReportFormForTest({ product: "luck-deep", subjectId: ids.c1, locale: "ko" }), prepare: "window" });
    }
    // c2: luck-deep 결제 확인까지 한 번.
    await d1Store(worldDb()).recordPurchase("luck-deep", ids.c2, null, true, { amount: 1000, paymentId: "payment-tally-c2" });
    // a1: year-deep 결제 시작 한 번.
    const started = await startPeriodPurchase({ product: "year-deep", subjectId: ids.a1, locale: "ko" }, null, {
      store: createD1PurchaseStore(worldDb()),
      clock: { now: () => new Date("2026-11-20T12:00:00+09:00") },
      owners: { ownedResultIds: async () => [] },
      payments: {
        requestSinglePayment: async (input) => ({ ...input, storeId: "store-test", channelKey: "channel-test" }) as never,
      },
      groups: createD1GroupStore(worldDb()),
    });
    expect(started.status, "a1 year-deep 결제 시작 준비").toBe("started");
    // 픽스처가 섰는지: 구매 표에는 c2 luck-deep(결제 확인)과 a1 year-deep(결제 확인 전) 두 행뿐이다(c1 결제 시작은 행을 만들지 않는다).
    const purchaseRows = await worldDb().prepare("select product_id, target_id from purchases").run<{ product_id: string; target_id: string }>();
    expect(purchaseRows.results.map((row) => `${row.product_id}:${row.target_id}`).sort(), "픽스처 구매 행").toEqual(
      [`luck-deep:${ids.c2}`, `year-deep:${ids.a1}`].sort(),
    );

    const before = await tableSnapshot();
    const src = createD1JudgmentTallySource(worldDb());
    const rows = await src.listPersonalResultBirths();
    const starts = await src.listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS);
    const marked = await src.listMarkedResultIds();
    const period = parsePeriod(S, E);
    const r = computeJudgmentTally({ results: rows, paymentStarts: starts, marked, paymentStartMeasurable: PAYMENT_START_MEASURABLE }, period);
    const lines = formatJudgmentTally(r);
    const after = await tableSnapshot();

    expect(
      starts.map((row) => `${row.product}:${row.targetId}`).sort(),
      "결제 시작 행은 c2 대상 luck-deep(결제 확인 행)과 a1 대상 year-deep 뿐이고 c1 대상 행이 없다",
    ).toEqual([`luck-deep:${ids.c2}`, `year-deep:${ids.a1}`].sort());
    expect({ personalResults: r.personalResults, childResults: r.childResults, childResultsWithPaymentStart: r.childResultsWithPaymentStart }).toEqual({
      personalResults: 5,
      childResults: 2,
      childResultsWithPaymentStart: null,
    });

    expect(lines.slice(0, 4)).toEqual([
      `기간 ${formatKst(new Date(S))} ~ ${formatKst(new Date(E))}`,
      "개인 결과 5",
      "만 14세 미만 결과 2",
      "결제 시작이 있는 만 14세 미만 결과 잴 수 없음",
    ]);
    expect(lines).toHaveLength(5);
    const json = JSON.parse(lines[4] ?? "null") as Record<string, unknown>;
    expect(Object.keys(json).sort()).toEqual(["childResults", "childResultsWithPaymentStart", "from", "personalResults", "record", "to"]);
    expect({ record: json.record, personalResults: json.personalResults, childResults: json.childResults, childResultsWithPaymentStart: json.childResultsWithPaymentStart }).toEqual({
      record: "judgment_tally",
      personalResults: 5,
      childResults: 2,
      childResultsWithPaymentStart: null,
    });

    const output = lines.join("\n");
    const births = ["1996-05-17", "2012-11-16", "2012-11-21", "2012-11-18", "2012-10-21", "2012-11-13"];
    const leaks = [
      ...births.flatMap((date) => [date, date.replaceAll("-", ""), date.replaceAll("-", ".")]),
      ...Object.values(ids),
      match.id,
      "어른하나",
      "어른둘",
      "아이하나",
      "아이둘",
      "생일당일",
      "기간밖",
      "상대아이",
    ].filter((needle) => output.includes(needle));
    expect(leaks, "출력에 든 픽스처 생년월일·아이디·닉네임").toEqual([]);

    expect(after, "부른 뒤 모든 표의 행 수와 값").toEqual(before);

    const measured = computeJudgmentTally({ results: rows, paymentStarts: starts, marked, paymentStartMeasurable: true }, period);
    expect(measured.childResultsWithPaymentStart, "paymentStartMeasurable true 로 센 셋째 숫자").toBe(1);
  });
});
