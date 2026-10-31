// @vitest-environment node
/**
 * 채널별 결제 확인 건수 인수 테스트다. TC-global-launch-018 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `isLocaleEnabled('en')` 이 true 인지 본다.
 * 이 파일은 화면을 그리지 않아 `payButtonCount`·`hangulCount('Life 원 Flow')` 는 부르지 않는다.
 * 이관 파일은 구현 task 가 만든다. 지금은 `applyGlobalLaunchMigration` 이 `{ file: null }` 로 끝나 칸 단언에서 실패한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { isLocaleEnabled } from "@/i18n/config";
import { createD1PurchaseStore } from "@/server/purchases/d1-purchase-store";
import { countConfirmedByChannel } from "@/server/purchases/count-by-channel";
import { GLOBAL_LAUNCH_PURCHASE_COLUMNS } from "@/server/purchases/purchase-store";

import { settle } from "../open-to-unlock/support/assert-helpers";
import { insertPurchaseRow } from "../open-to-unlock/support/sqlite";
import { okValue } from "../open-to-unlock/support/refund-harness";
import { expectHeads } from "./support/keys";
import { applyGlobalLaunchMigration, numberedD1, preGlobalLaunchD1, purchaseColumns } from "./support/migration";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));

afterEach(restoreEnv);
afterEach(() => expectHeads({ isLocaleEnabled }));

const PAID_AT = "2026-11-02T01:00:00.000Z";

function domesticRow(id: string, extra: Record<string, string | number | null> = {}) {
  return {
    id,
    product_id: "luck-deep",
    target_id: `subject-${id}`,
    settled: 1,
    paid_at: PAID_AT,
    amount: 9900,
    payment_id: `pay-${id}`,
    ...extra,
  };
}

describe("TC-global-launch-018 채널별 결제 확인 건수", () => {
  it("TC-global-launch-018 엑심베이 결제 확인 건수는 2이고 두 기록은 USD 1.99 이며 국내는 이관 전 행까지 4건이다", async () => {
    const raw = preGlobalLaunchD1();
    await insertPurchaseRow(raw, domesticRow("legacy"));
    const migration = await applyGlobalLaunchMigration(raw);
    const columns = await purchaseColumns(raw);

    expect(migration.file, "이 에픽 이관 파일").not.toBeNull();
    expect(columns, "이관 뒤 purchases 칸").toEqual(expect.arrayContaining([...GLOBAL_LAUNCH_PURCHASE_COLUMNS]));

    const db = numberedD1(raw);
    const store = createD1PurchaseStore(db);
    const paidAt = new Date(PAID_AT);

    const made = okValue(
      await settle(async () => {
        const ids: string[] = [];
        for (const [index, product] of (["luck-deep", "match-deep"] as const).entries()) {
          const pending = await store.createPending(
            { product, subjectId: `eximbay-subject-${index}`, paymentKey: `pay-eximbay-${index}`, payChannel: "eximbay", currency: "USD", amount: 199 },
            paidAt,
          );
          await store.markSettled(pending.id, `pay-eximbay-${index}`, paidAt, "eximbay");
          ids.push(pending.id);
        }
        const unsettled = await store.createPending(
          { product: "luck-deep", subjectId: "eximbay-subject-unsettled", paymentKey: "pay-eximbay-unsettled", payChannel: "eximbay", currency: "USD", amount: 199 },
          paidAt,
        );
        for (const id of ["domestic-a", "domestic-b", "domestic-c"]) {
          await insertPurchaseRow(raw, domesticRow(id, { pay_channel: "domestic", currency: "KRW" }));
        }
        return { settledIds: ids, unsettledId: unsettled.id };
      }),
      "엑심베이 구매와 국내 구매 만들기",
    );

    const eximbay = okValue(await settle(() => countConfirmedByChannel(db, "eximbay")), "countConfirmedByChannel eximbay");
    expect(eximbay.count, "엑심베이 결제 확인 건수").toBe(2);
    expect(eximbay.purchases.map((purchase) => purchase.id).sort(), "엑심베이 기록 id").toEqual([...made.settledIds].sort());
    expect(eximbay.purchases.map((purchase) => purchase.id), "결제 확인 전 구매").not.toContain(made.unsettledId);
    for (const purchase of eximbay.purchases) {
      expect(purchase, `엑심베이 기록 ${purchase.id}`).toMatchObject({ currency: "USD", amount: 199, amountMajor: "1.99" });
    }

    const domestic = okValue(await settle(() => countConfirmedByChannel(db, "domestic")), "countConfirmedByChannel domestic");
    expect(domestic.count, "국내 결제 확인 건수").toBe(4);
    expect(domestic.purchases.map((purchase) => purchase.id), "이관 전 행").toContain("legacy");
    for (const purchase of domestic.purchases) {
      expect(purchase.currency, `국내 기록 ${purchase.id} 통화`).toBe("KRW");
    }
  });
});
