// @vitest-environment node
/**
 * 엑심베이 결제를 연 날부터 90일 구간 인수 테스트다. TC-global-launch-054 를 본다.
 *
 * 이 파일은 화면을 그리지 않아 셈 도우미 머리 단언을 두지 않는다.
 * 시험 DB 는 TC-global-launch-018 과 같은 도우미로 이 에픽 이관(`NNNN_purchase_currency_channel.sql`)까지 적용한다.
 * 결제 확인 시각은 `paidAt` 글을 `Date` 로 읽어 견준다. 저장 꼴(오프셋 표기)이 달라도 같은 순간이면 같다고 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { ninetyDayWindowOf } from "@/scripts/lib/launch-checklist";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import { countConfirmedByChannel } from "@/server/purchases/count-by-channel";

import { settle } from "../open-to-unlock/support/assert-helpers";
import { insertPurchaseRow } from "../open-to-unlock/support/sqlite";
import { okValue } from "../open-to-unlock/support/refund-harness";
import { applyGlobalLaunchMigration, numberedD1, preGlobalLaunchD1 } from "./support/migration";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));

afterEach(restoreEnv);

/** 엑심베이 구매 다섯의 결제 확인 시각이다. 둘째·셋째·다섯째만 구간 안이다. */
const EXIMBAY_PAID_AT = [
  "2026-11-19T23:59:59+09:00",
  "2026-11-20T00:00:00+09:00",
  "2027-02-17T23:59:59+09:00",
  "2027-02-18T00:00:00+09:00",
  "2026-12-01T12:00:00+09:00",
] as const;
const DOMESTIC_PAID_AT = "2026-12-01T12:00:00+09:00";
const WINDOW = { firstDay: "2026-11-20", days: 90 };

const instant = (text: string): number => new Date(text).getTime();

/** 이관까지 적용한 D1 에 엑심베이 결제 확인 다섯, 국내 결제 확인 하나, 결제 확인 전 엑심베이 하나를 넣는다. */
async function seededDb() {
  const raw = preGlobalLaunchD1();
  await applyGlobalLaunchMigration(raw);
  const db = numberedD1(raw);
  const store = createD1PurchaseStore(db);

  const made = okValue(
    await settle(async () => {
      const settledIds: string[] = [];
      for (const [index, paidAtText] of EXIMBAY_PAID_AT.entries()) {
        const paidAt = new Date(paidAtText);
        const pending = await store.createPending(
          { product: "luck-deep", subjectId: `eximbay-subject-${index}`, paymentKey: `pay-eximbay-${index}`, payChannel: "eximbay", currency: "USD", amount: 199 },
          paidAt,
        );
        await store.markSettled(pending.id, `pay-eximbay-${index}`, paidAt, "eximbay");
        settledIds.push(pending.id);
      }
      const unsettled = await store.createPending(
        { product: "luck-deep", subjectId: "eximbay-subject-unsettled", paymentKey: "pay-eximbay-unsettled", payChannel: "eximbay", currency: "USD", amount: 199 },
        new Date(DOMESTIC_PAID_AT),
      );
      await insertPurchaseRow(raw, {
        id: "domestic-in-window",
        product_id: "luck-deep",
        target_id: "subject-domestic",
        settled: 1,
        paid_at: new Date(DOMESTIC_PAID_AT).toISOString(),
        amount: 9900,
        payment_id: "pay-domestic",
        pay_channel: "domestic",
        currency: "KRW",
      });
      return { settledIds, unsettledId: unsettled.id };
    }),
    "엑심베이 구매와 국내 구매 만들기",
  );
  return { db, made };
}

describe("TC-global-launch-054 90일 구간", () => {
  it("TC-global-launch-054 엑심베이 결제를 연 순간이 KST 2026-11-20 이면 UTC 표기와 상관없이 구간은 2026-11-20 부터 90일이다", () => {
    const windows = [
      ninetyDayWindowOf(new Date("2026-11-20T09:00:00+09:00")),
      ninetyDayWindowOf(new Date("2026-11-19T15:30:00Z")),
      ninetyDayWindowOf(new Date("2026-11-20T14:59:59Z")),
    ];

    expect(windows, "KST 09:00 / UTC 15:30(KST 다음 날 00:30) / UTC 14:59:59(KST 23:59:59) 구간").toEqual([WINDOW, WINDOW, WINDOW]);
  });

  it("TC-global-launch-054 구간을 주고 세면 첫날 00:00 KST 부터 90일째 끝까지 결제 확인한 엑심베이 구매 셋만 세고 구간 없이 세면 다섯이다", async () => {
    const { db, made } = await seededDb();

    const windowed = okValue(await settle(() => countConfirmedByChannel(db, "eximbay", WINDOW)), "countConfirmedByChannel eximbay 구간");
    expect(windowed.count, "구간 안 엑심베이 결제 확인 건수").toBe(3);
    expect(
      windowed.purchases.map((purchase) => instant(purchase.paidAt)).sort((a, b) => a - b),
      "구간 안 기록의 결제 확인 시각",
    ).toEqual([EXIMBAY_PAID_AT[1], EXIMBAY_PAID_AT[4], EXIMBAY_PAID_AT[2]].map(instant));
    expect(
      windowed.purchases.map((purchase) => purchase.id).sort(),
      "구간 안 기록 id",
    ).toEqual([made.settledIds[1], made.settledIds[2], made.settledIds[4]].sort());
    expect(windowed.purchases.map((purchase) => purchase.id), "국내 구매").not.toContain("domestic-in-window");
    expect(windowed.purchases.map((purchase) => purchase.id), "결제 확인 전 구매").not.toContain(made.unsettledId);

    const all = okValue(await settle(() => countConfirmedByChannel(db, "eximbay")), "countConfirmedByChannel eximbay 구간 없음");
    expect(all.count, "구간 없는 엑심베이 결제 확인 건수").toBe(5);
  });
});
