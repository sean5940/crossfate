// @vitest-environment node
/**
 * 엑심베이 결제 확인 인수 테스트다. TC-global-launch-013·014·015·046 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `payButtonCount` 손 조각 2·0, `hangulCount('Life 원 Flow')` 1,
 * `isLocaleEnabled('en')` true, 이 파일이 기대값으로 쓰는 결제 미확인 문구 상수가 화면 명세 3절과 같은지 본다.
 * 014 는 결과 페이지를 렌더해 열어보기 버튼 유무를 보고, 046 은 결제 미확인 문구 상수를 견주기 때문이다.
 * 스텁의 `startCheckoutForTest` 는 `ready` 를 내지 않아 구매를 만드는 줄이 먼저 assertion 으로 실패한다.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getUnconfirmedMessages, UNCONFIRMED_MESSAGES_EN, UNCONFIRMED_MESSAGES_KO } from "@/components/global-launch/unconfirmed-messages";
import { hangulCount } from "@/components/global-launch/__tests__/locale-screens";
import { payButtonCount, resultPageElement, startCheckoutForTest } from "@/components/global-launch/__tests__/sale-screens";
import { isLocaleEnabled } from "@/i18n/config";
import { getRefundContact } from "@/i18n/legal/refund-contact";
import { CONTACT_EMAIL } from "@/lib/legal";
import { getReportView } from "@/server/open-step/report-view";
import { checkEximbayPaid, settleEximbayPayment } from "@/server/payment/settle-eximbay";
import { createFakePaymentLookup, eximbayPendingRecord } from "@/server/purchases/__tests__/eximbay-fixtures";
import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PremiumProduct, PurchaseRecord } from "@/server/purchases/purchase-store";

import { describeError, peek, settle, snap } from "../open-to-unlock/support/assert-helpers";
import { OTU_KEYS, expectHeads } from "./support/keys";
import { FIXTURE_SUBJECTS } from "../open-to-unlock/support/fixtures";
import { useStore } from "../open-to-unlock/support/store-holder";
import { C, fixedClock } from "./support/fixtures";
import { countOfKey, ready, refundDocStrings, renderOk } from "./support/b4-8-common";
import { makeEximbayPurchase } from "./support/store";
import { restoreEnv, stubGlobalLaunchEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source")).localizedReportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/report-source")).localizedMatchPaidItemsSourceModule);
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubGlobalLaunchEnv());
afterEach(restoreEnv);
afterEach(() => expectHeads({ payButtonCount, hangulCount, isLocaleEnabled, specEn: "unconfirmed" }));

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const LUCK = FIXTURE_SUBJECTS["luck-deep"];
const MATCH = FIXTURE_SUBJECTS["match-deep"];

describe("TC-global-launch-013 엑심베이 결제 대조", () => {
  it("TC-global-launch-013 금액 199 에 통화 USD 인 결제만 match 이고 금액이나 통화가 다르면 불일치다", () => {
    const inputs = [
      { total: 199, currency: "USD" },
      { total: 99, currency: "USD" },
      { total: 199, currency: "KRW" },
      { total: 99, currency: "KRW" },
      { total: 199, currency: "usd" },
    ];
    expect(inputs.map((paid) => checkEximbayPaid(paid))).toEqual([
      "match",
      "amount_mismatch",
      "currency_mismatch",
      "currency_mismatch",
      "currency_mismatch",
    ]);
  });
});

/** 결과 페이지에 열어보기 버튼이 몇 개 있는지 센다. */
async function openButtonCount(store: MemoryPurchaseStore, subjectId: string, label: string): Promise<number> {
  const html = await renderOk(label, () => resultPageElement({ locale: "en", country: "US", id: subjectId, store }));
  return countOfKey(html, OTU_KEYS.luckOpenButton);
}

describe("TC-global-launch-014 금액·통화가 다른 결제", () => {
  it("TC-global-launch-014 금액이나 통화가 다른 결제는 결제 확인되지 않고 결과 페이지에 열어보기 버튼이 없다", async () => {
    const store = createMemoryPurchaseStore([]);
    useStore(store);
    const [subjectA, subjectB, subjectC] = LUCK;
    const a = await makeEximbayPurchase(startCheckoutForTest, store, "luck-deep", subjectA);
    const b = await makeEximbayPurchase(startCheckoutForTest, store, "luck-deep", subjectB);
    const c = await makeEximbayPurchase(startCheckoutForTest, store, "luck-deep", subjectC);
    const lookup = createFakePaymentLookup([
      { paymentId: a.paymentKey, status: "PAID", total: 199, currency: "USD" },
      { paymentId: b.paymentKey, status: "PAID", total: 99, currency: "USD" },
      { paymentId: c.paymentKey, status: "PAID", total: 199, currency: "KRW" },
    ]);
    const deps = { store, lookup, clock: fixedClock() };

    const settledA = await settleEximbayPayment({ purchaseId: a.id, paymentId: a.paymentKey }, deps);
    const settledB = await settleEximbayPayment({ purchaseId: b.id, paymentId: b.paymentKey }, deps);
    const settledC = await settleEximbayPayment({ purchaseId: c.id, paymentId: c.paymentKey }, deps);

    expect(settledA.status, "A 결제 확인").toBe("settled");
    expect(settledB, "B 금액 불일치").toEqual({ status: "rejected", code: "amount_mismatch" });
    expect(settledC, "C 통화 불일치").toEqual({ status: "rejected", code: "currency_mismatch" });

    const rowA = snap(store, a.id);
    const rowB = snap(store, b.id);
    const rowC = snap(store, c.id);
    expect(rowA.paymentConfirmedAt, "A 행은 결제 확인 상태").not.toBeNull();
    expect(rowA.settleFailure ?? null, "A 행의 settleFailure").toBeNull();
    expect(rowB.paymentConfirmedAt, "B 행은 결제 확인 전 그대로").toBeNull();
    expect(rowC.paymentConfirmedAt, "C 행은 결제 확인 전 그대로").toBeNull();
    expect(rowB.settleFailure, "B 행의 settleFailure").toBe("amount_mismatch");
    expect(rowC.settleFailure, "C 행의 settleFailure").toBe("currency_mismatch");
    expect(rowB.settleCheckedAt, "B 행의 settleCheckedAt").toEqual(C);
    expect(rowC.settleCheckedAt, "C 행의 settleCheckedAt").toEqual(C);

    expect(await openButtonCount(store, subjectA, "A 결과 페이지"), "A 결과 페이지의 열어보기 버튼").toBeGreaterThan(0);
    expect(await openButtonCount(store, subjectB, "B 결과 페이지"), "B 결과 페이지의 열어보기 버튼").toBe(0);
    expect(await openButtonCount(store, subjectC, "C 결과 페이지"), "C 결과 페이지의 열어보기 버튼").toBe(0);

    const again = await settleEximbayPayment({ purchaseId: a.id, paymentId: a.paymentKey }, deps);
    expect(again, "A 에 한 번 더 부름").toEqual({ status: "rejected", code: "already_settled" });
  });
});

/** 국내 결제(`globalLaunch: false`)로 구매를 만들고 기록을 돌려준다. `ready` 가 아니면 assertion 실패다. */
async function makeDomesticPurchase(store: MemoryPurchaseStore, product: PremiumProduct, subjectId: string): Promise<PurchaseRecord> {
  const result = await startCheckoutForTest({ product, subjectId, locale: "ko", country: "KR", globalLaunch: false }, store);
  return snap(store, ready(result, "KR ko 국내 결제 시작").purchaseId);
}

describe("TC-global-launch-015 결제 하나로 다른 구매를 결제 확인하지 못함", () => {
  it("TC-global-launch-015 P 의 결제 번호로 Q 나 국내 구매 R 을 결제 확인하지 못하고 저장소에 직접 써도 거절된다", async () => {
    const store = createMemoryPurchaseStore([]);
    const p = await makeEximbayPurchase(startCheckoutForTest, store, "luck-deep", LUCK[0]);
    const q = await makeEximbayPurchase(startCheckoutForTest, store, "luck-deep", LUCK[1]);
    const r = await makeDomesticPurchase(store, "match-deep", MATCH[0]);
    const lookup = createFakePaymentLookup([{ paymentId: p.paymentKey, status: "PAID", total: 199, currency: "USD" }]);
    const deps = { store, lookup, clock: fixedClock() };
    const qBefore = peek(store, q.id);

    const crossed = await settleEximbayPayment({ purchaseId: q.id, paymentId: p.paymentKey }, deps);
    expect(crossed, "P 의 결제 번호로 Q 를 부름").toEqual({ status: "rejected", code: "payment_mismatch" });
    expect(lookup.calls, "결제 조회 호출").toEqual([]);
    expect(peek(store, q.id), "Q 행은 그대로").toEqual(qBefore);

    const domestic = await settleEximbayPayment({ purchaseId: r.id, paymentId: r.paymentKey }, deps);
    expect(domestic, "국내 구매 R").toEqual({ status: "rejected", code: "not_eximbay" });

    const missing = await settleEximbayPayment({ purchaseId: "missing", paymentId: p.paymentKey }, deps);
    expect(missing, "없는 구매").toEqual({ status: "rejected", code: "not_found" });

    const direct = await settle(() => store.markSettled(q.id, p.paymentKey, new Date(C.getTime()), "eximbay"));
    expect(direct.ok, `markSettled 직접 호출${direct.ok ? "" : `: ${describeError(direct.error)}`}`).toBe(true);
    expect(direct.ok ? direct.value : null, "markSettled 결과").toEqual({ result: "not_settled", reason: "payment_mismatch" });
    expect(peek(store, q.id), "직접 호출 뒤에도 Q 행은 그대로").toEqual(qBefore);
  });
});

/** 구매 하나의 리포트 영역 갈래다. */
async function viewKindOf(store: MemoryPurchaseStore, record: PurchaseRecord): Promise<string> {
  const view = await settle(() => getReportView(record.product, record.subjectId, { store }));
  expect(view.ok, `getReportView ${record.id}${view.ok ? "" : `: ${describeError(view.error)}`}`).toBe(true);
  return view.ok ? view.value.kind : "";
}

describe("TC-global-launch-046 결제 미확인 갈래", () => {
  it("TC-global-launch-046 대행사가 완료로 알린 어긋난 결제만 미확인이고 문의처는 환불 정책 본문과 같은 값이다", async () => {
    const w = eximbayPendingRecord({ id: "w", product: "luck-deep", subjectId: LUCK[0] });
    const x = eximbayPendingRecord({ id: "x", product: "luck-deep", subjectId: LUCK[1] });
    const y = eximbayPendingRecord({ id: "y", product: "luck-deep", subjectId: LUCK[2] });
    const z = eximbayPendingRecord({ id: "z", product: "match-deep", subjectId: MATCH[0] });
    const d: PurchaseRecord = {
      ...eximbayPendingRecord({ id: "d", product: "match-deep", subjectId: MATCH[1] }),
      payChannel: "domestic",
      currency: "KRW",
      amount: 9900,
    };
    const store = createMemoryPurchaseStore([w, x, y, z, d]);
    const lookup = createFakePaymentLookup([
      { paymentId: w.paymentKey, status: "FAILED", total: 199, currency: "USD" },
      { paymentId: x.paymentKey, status: "READY", total: 99, currency: "USD" },
      { paymentId: z.paymentKey, status: "PAID", total: 99, currency: "USD" },
    ]);
    const deps = { store, lookup, clock: fixedClock() };
    const attempt = (record: PurchaseRecord, using = deps) =>
      settleEximbayPayment({ purchaseId: record.id, paymentId: record.paymentKey }, using);

    const [settledW, settledX, settledY, settledZ] = [await attempt(w), await attempt(x), await attempt(y), await attempt(z)];
    for (const [label, outcome] of [["W", settledW], ["X", settledX], ["Y", settledY]] as const) {
      expect(outcome, `${label} 결제 확인 결과`).toEqual({ status: "rejected", code: "not_paid" });
    }
    expect(settledZ, "Z 첫 호출").toEqual({ status: "rejected", code: "amount_mismatch" });

    for (const record of [w, x, y]) {
      expect(snap(store, record.id).settleFailure ?? null, `${record.id} 행의 settleFailure`).toBeNull();
      expect(await viewKindOf(store, record), `${record.id} 리포트 영역`).toBe("unchanged");
    }
    expect(await viewKindOf(store, d), "국내 결제 확인 전 구매 D 의 리포트 영역").toBe("unchanged");
    expect(await viewKindOf(store, z), "Z 첫 호출 뒤 리포트 영역").toBe("unconfirmed");

    const paidLookup = createFakePaymentLookup([{ paymentId: z.paymentKey, status: "PAID", total: 199, currency: "USD" }]);
    const settledAgain = await attempt(z, { ...deps, lookup: paidLookup });
    expect(settledAgain.status, "Z 둘째 호출").toBe("settled");
    expect(snap(store, z.id).settleFailure ?? null, "Z 둘째 호출 뒤 settleFailure").toBeNull();
    expect(await viewKindOf(store, z), "Z 둘째 호출 뒤 리포트 영역").toBe("pre_open");

    expect(UNCONFIRMED_MESSAGES_EN.notice.length, "영어 결제 미확인 안내").toBeGreaterThan(0);
    expect(getUnconfirmedMessages("en"), "영어 문구").toEqual(UNCONFIRMED_MESSAGES_EN);
    expect(getUnconfirmedMessages("ko"), "한국어 문구").toEqual(UNCONFIRMED_MESSAGES_KO);

    const contact = getRefundContact();
    expect(contact.length, "문의처 값").toBeGreaterThan(0);
    expect(hangulCount(contact), "문의처의 한글 글자 수").toBe(0);
    for (const file of ["KR.ko.json", "GLOBAL.en.json"]) {
      const read = await settle(() => JSON.parse(readFileSync(resolve(REPO_ROOT, "apps/web/i18n/legal", file), "utf8")) as unknown);
      expect(read.ok, `${file} 읽기${read.ok ? "" : `: ${describeError(read.error)}`}`).toBe(true);
      const strings = read.ok ? refundDocStrings(read.value) : [];
      const holdsValue = strings.some((text) => text.includes(contact));
      const holdsPlaceholder = strings.some((text) => text.includes("{email}"));
      expect(holdsValue || holdsPlaceholder, `${file} 환불 정책 본문에 문의처 값이나 {email} 자리표시자가 있어야 한다`).toBe(true);
      if (!holdsValue) {
        expect(CONTACT_EMAIL, `${file} 의 {email} 자리에 들어가는 값`).toBe(contact);
      }
    }
  });
});
