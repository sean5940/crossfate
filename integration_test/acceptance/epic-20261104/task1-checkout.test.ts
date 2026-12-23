// @vitest-environment node
/**
 * 결제 화면 순서·환불 링크·상자 안 상자, 법 고지 해요체 판, 영수증 청약철회 칸, 동의 기록 판을 본다.
 * 보는 TC 는 015·016·017·018·019 다(결제 화면 route 와 영수증을 HTML 로 읽는 integration).
 *
 * - 판매가 열린 `ko` 판에서 렌더하고 `now` 는 늘 넘긴다. 시계를 옮기는 019 는 `Date` 만 바꾼다.
 * - 문구 머리 단언 `assertLegalCopy` 는 법 고지 글을 읽는 `it` 첫머리에서 부른다.
 * - 기대 문구는 `support/copy.ts` 상수(원문에서 옮긴 값)다. 운영 상수끼리만 견주지 않는다.
 * - 접힘은 정적 HTML 에 `hidden` 이나 `aria-expanded="false"` 로 들어 있다고 가정한다. 펼친 판은 `expandFold` 로 만든다.
 */

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { isBoxedElement } from "@/components/checkout/boxed";
import { CHECKOUT_BLOCK_ORDER } from "@/components/checkout/CheckoutScreen";
import { OPEN_STEP_RETIRED_PHRASES_KO } from "@/components/open-step/checkout-messages";
import {
  CHECKOUT_LEGAL_EDITIONS,
  CHECKOUT_LEGAL_MESSAGES_HAEYO_KO,
  HAEYO_EDITION_LIVE_AT,
  LEGAL_NOTICE_PAIRS_KO,
  consentEditionAt,
  endsWithHaeyo,
} from "@/components/open-step/legal-editions";
import { receiptElement } from "@/components/receipt/receipt-element";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { RECEIPT_WITHDRAWAL_KO } from "@/lib/receipt";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { found, settle } from "../open-to-unlock/support/assert-helpers";
import { foldText } from "../epic-20261102/support/tc-helpers";
import { T_NEW, T_OLD, restoreClock, useFakeDate } from "./support/clock";
import { assertLegalCopy } from "./support/copy-heads";
import { assertSalesOpenHead, resetEpicContext, useSalesOpenKo } from "./support/context";
import { CHECKOUT_COPY, RECEIPT_COPY } from "./support/copy";
import { isInFoldedRegion, nextElementAfter, renderStreamDocument, type StreamDocument } from "./support/dom";
import { P1, P2, createLockedMatch, createResult, resetFixtureWorld, seedBoughtResult, seedOpenedMatch } from "./support/fixtures";
import {
  ANYONE_OPENS_CHECKOUT_KEY,
  CONSENT_LABEL_KEY,
  DELIVERY_METHOD_KEY,
  NOTICE_FOLD_KEY,
  NOTICE_TOGGLE_KEY,
  PAY_BUTTON_KEY,
  REFUND_LINK_KEY,
  RESTRICTION_SENTENCE_KEY,
  WITHDRAWAL_NOTICE_KEY,
  allByKey,
  byKey,
  epicKey,
} from "./support/keys";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 60_000 });

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];
const PRODUCT_LABEL: Readonly<Record<PremiumProduct, string>> = { "luck-deep": "결과 리포트", "match-deep": "궁합 리포트" };
const TIMES = [
  { label: "바꾸기 전 시각", at: T_OLD, edition: "before" },
  { label: "바꾼 뒤 시각", at: T_NEW, edition: "after" },
] as const;

const SLOTS = ["restriction", "consentLabel", "withdrawalNotice", "deliveryMethod", "anyoneOpensNotice"] as const;
type Slot = (typeof SLOTS)[number];
type MessageSlot = Exclude<Slot, "restriction">;

const opened: StreamDocument[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  restoreClock();
  resetEpicContext();
});

function entry() {
  return import("@/test-support/epic-20261104");
}

/**
 * 결제 시작 폼과 같은 칸으로 운영 unlockReport 를 부르고 결제 준비(prepare)가 받은 동의 시각을 돌려준다.
 * 제출 도우미(submitCheckoutForTest)는 같은 메서드를 다시 대체하므로 이 읽기는 도우미를 거치지 않는다.
 */
async function consentedAtOfNewPayment(subjectId: string): Promise<{ consentedAt: string | undefined }> {
  const purchase = await import("@/lib/purchase");
  const { encodeCustomData } = await import("@/lib/payment/verify");
  const { unlockReportFormForTest } = await import("@/test-support/locale-flows");
  const { unlockReport } = await import("@/app/actions");

  const prepared: { consentedAt: string | undefined }[] = [];
  const adapterSpy = vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ productId, targetId, orderName, amount, consentedAt }: { productId: string; targetId: string; orderName: string; amount: number; consentedAt?: string }) => {
          prepared.push({ consentedAt });
          return {
            ok: true,
            mode: "window",
            checkout: { storeId: "store-test", channelKey: "channel-test", paymentId: "payment-test-1", orderName, totalAmount: amount, customData: encodeCustomData(productId as PremiumProduct, targetId) },
          };
        },
        confirm: async () => ({ ok: false, retryable: false }),
      }) as unknown as ReturnType<typeof purchase.paymentAdapter>,
  );
  try {
    await unlockReport({}, unlockReportFormForTest({ product: "luck-deep", subjectId, locale: "ko" }));
  } finally {
    adapterSpy.mockRestore();
  }
  return { consentedAt: prepared[0]?.consentedAt };
}

/** 판매가 열린 `ko` 판의 머리 단언을 먼저 건다. */
async function salesOpenHead(): Promise<void> {
  useSalesOpenKo();
  await assertSalesOpenHead();
}

/** 상품의 결제 대상을 만든다. 결과 리포트는 P1 결과, 궁합 리포트는 잠긴 궁합이다. */
async function createSubject(product: PremiumProduct): Promise<string> {
  return product === "luck-deep" ? (await createResult(P1)).resultId : (await createLockedMatch()).matchId;
}

/** 스트리밍 렌더 결과를 문서로 읽는다. 렌더가 던지면 던진 까닭을 실패 메시지로 낸다. */
async function readStream(what: string, element: Promise<import("react").JSX.Element>): Promise<Document> {
  const rendered = await settle(() => renderStreamDocument(element));
  expect(rendered.ok, `${what} 렌더가 던지지 않아야 한다`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  return rendered.value.document;
}

async function renderCheckout(product: PremiumProduct, at: () => Date): Promise<Document> {
  const subjectId = await createSubject(product);
  const { checkoutPageElement } = await entry();
  return readStream(`${product} 결제 화면`, checkoutPageElement({ product, subjectId, locale: "ko", now: at() }));
}

/** 토글을 펼친 상태로 두고 접힘 본문의 `hidden` 을 걷는다. */
function expandFold(document: Document): void {
  const fold = found(byKey(document, NOTICE_FOLD_KEY), "접힘 notice_fold");
  const toggle = found(byKey(document, NOTICE_TOGGLE_KEY), "접힘 토글");
  toggle.setAttribute("aria-expanded", "true");
  for (const hidden of Array.from(fold.querySelectorAll("[hidden]"))) hidden.removeAttribute("hidden");
}

function textOf(document: Document, key: string, what: string): string {
  return foldText(found(byKey(document, key), what).textContent);
}

/** 문장 경계(`.`·`!`·`?` 뒤 공백)로 나눈다. */
function sentencesOf(text: string): string[] {
  return text.split(/(?<=[.!?])\s+/).filter((sentence) => sentence !== "");
}

function pairOf(product: PremiumProduct, slot: Slot) {
  return found(
    LEGAL_NOTICE_PAIRS_KO.find((row) => row.product === product && row.slot === slot),
    `LEGAL_NOTICE_PAIRS_KO ${product} ${slot} 행`,
  );
}

const haeyoEdition = () => found(CHECKOUT_LEGAL_EDITIONS.find((edition) => edition.id === "haeyo-2026"), "haeyo-2026 판");

describe("결제 화면 순서", () => {
  for (const product of PRODUCTS) {
    for (const time of TIMES) {
      it(`TC-epic-20261104-015 ${PRODUCT_LABEL[product]} 결제 화면이 ${time.label}에 한 덩어리 순서로 이웃해 있고 가격·제한 사실·동의 칸이 접힘 밖이다`, async () => {
        await salesOpenHead();
        expect([...CHECKOUT_BLOCK_ORDER], "CHECKOUT_BLOCK_ORDER 는 AC 순서").toEqual([
          epicKey("04.product_info"),
          epicKey("04.preview_card"),
          NOTICE_FOLD_KEY,
          REFUND_LINK_KEY,
          RESTRICTION_SENTENCE_KEY,
          CONSENT_LABEL_KEY,
          PAY_BUTTON_KEY,
        ]);
        const document = await renderCheckout(product, time.at);

        const counts = CHECKOUT_BLOCK_ORDER.map((key) => allByKey(document, key).length);
        expect(counts, "순서 일곱 Key 의 요소 수").toEqual([1, 1, 1, 1, 1, 1, 1]);
        const block = found(byKey(document, epicKey("04.checkout_block")), "04.checkout_block");
        const ordered = CHECKOUT_BLOCK_ORDER.map((key) => found(byKey(document, key), key));
        expect(ordered.filter((element) => !block.contains(element)).length, "checkout_block 밖 요소 수").toBe(0);
        const outOfOrder = ordered.slice(1).filter((element, index) => (ordered[index]!.compareDocumentPosition(element) & 4) === 0);
        expect(outOfOrder.length, "앞 요소보다 문서 순서가 앞선 요소 수").toBe(0);
        // compareDocumentPosition 의 뒤따름 비트(4)는 조상·자손 관계도 참으로 읽히므로 서로 품지 않는다는 것을 따로 본다.
        const nested = ordered.filter((element, index) => ordered.some((other, otherIndex) => otherIndex !== index && other.contains(element)));
        expect(nested.length, "다른 순서 요소 안에 든 요소 수").toBe(0);

        const [, , , , restriction, label, pay] = ordered as [Element, Element, Element, Element, Element, Element, Element];
        expect(nextElementAfter(restriction), "제한 사실의 바로 다음 요소").toBe(label);
        expect(restriction.nextElementSibling, "제한 사실의 nextElementSibling").toBe(label);
        expect(nextElementAfter(label), "동의 칸의 바로 다음 요소").toBe(pay);
        expect(label.nextElementSibling, "동의 칸의 nextElementSibling").toBe(pay);
        expect([restriction.parentElement === label.parentElement, label.parentElement === pay.parentElement], "세 요소의 부모가 같다").toEqual([true, true]);

        const price = found(byKey(document, epicKey("04.price")), "04.price");
        expect([price, restriction, label].map(isInFoldedRegion), "가격·제한 사실·동의 칸이 접힌 영역에 든다").toEqual([false, false, false]);
        const withdrawal = found(byKey(document, WITHDRAWAL_NOTICE_KEY), "접힘 안 withdrawal_notice");
        expect(isInFoldedRegion(withdrawal), "펼치기 전 withdrawal_notice 는 접힌 영역").toBe(true);
      });
    }
  }
});

describe("결제 화면 환불 링크와 상자", () => {
  const SAMPLES: readonly [string, boolean][] = [
    ['<div class="border rounded"></div>', true],
    ['<div class="bg-card"></div>', true],
    ['<div style="border:1px solid"></div>', true],
    ['<div class="border-0"></div>', false],
    ['<div class="bg-transparent"></div>', false],
    ["<div></div>", false],
  ];

  function sampleVerdicts(): boolean[] {
    return SAMPLES.map(([html]) => isBoxedElement(new JSDOM(`<body>${html}</body>`).window.document.body.firstElementChild!));
  }

  function inlineBoxStyles(document: Document): string[] {
    return Array.from(document.querySelectorAll("[style]"))
      .map((element) => element.getAttribute("style") ?? "")
      .filter((style) => /border|background/i.test(style));
  }

  const PATCH = "[data-ui=patch]";

  /** 다른 조각 안에 든 조각의 `data-ux-key`(없으면 태그 이름) 목록이다. 조각 바탕의 솔기와 구분선은 상자로 세지 않는다(ADR-0078 2.2). */
  function nestedPatches(root: Element): string[] {
    return Array.from(root.querySelectorAll(`${PATCH} ${PATCH}`)).map((element) => element.getAttribute("data-ux-key") ?? element.tagName.toLowerCase());
  }

  const pathOf = (href: string | null): string => (href ?? "").split(/[?#]/)[0]!;

  for (const product of PRODUCTS) {
    for (const time of TIMES) {
      it(`TC-epic-20261104-016 ${PRODUCT_LABEL[product]} 결제 화면의 환불 정책 링크는 ${time.label}에 하나이고 상자 안 상자가 없다`, async () => {
        await salesOpenHead();
        expect(sampleVerdicts(), "isBoxedElement 견본 여섯").toEqual(SAMPLES.map(([, expected]) => expected));
        const document = await renderCheckout(product, time.at);

        const restriction = found(byKey(document, RESTRICTION_SENTENCE_KEY), "restriction_sentence");
        const preview = found(byKey(document, epicKey("04.preview_card")), "04.preview_card");
        expect([isBoxedElement(restriction), isBoxedElement(preview)], "고지 띠와 미리보기 카드는 상자").toEqual([true, true]);

        const refund = found(byKey(document, REFUND_LINK_KEY), "refund_link");
        const refundPath = pathOf(found(refund.getAttribute("href"), "refund_link href"));
        const anchors = Array.from(document.querySelectorAll("a[href]"));
        const sameTarget = anchors.filter((anchor) => pathOf(anchor.getAttribute("href")) === refundPath);
        expect(sameTarget, "환불 정책 페이지로 가는 a").toHaveLength(1);
        expect(sameTarget[0], "그 a 가 refund_link").toBe(refund);
        const mentionsRefund = anchors.filter((anchor) => (anchor.textContent ?? "").includes("환불"));
        expect(mentionsRefund, "글에 환불이 든 a").toHaveLength(1);
        expect(mentionsRefund[0], "그 a 가 refund_link").toBe(refund);
        expect(anchors.filter((anchor) => (anchor.textContent ?? "").includes("취소·환불 정책")), "취소·환불 정책 글의 a").toHaveLength(0);
        const nestedSample = new JSDOM('<body><div data-ui="patch"><p><a data-ui="patch"></a></p></div></body>').window.document.body;
        expect(nestedPatches(nestedSample), "겹친 조각 견본은 잡힌다").toEqual(["a"]);
        expect(document.querySelectorAll(PATCH).length, "결제 화면의 조각 수").toBeGreaterThan(0);
        expect(nestedPatches(document.body), "접기 전 조각 안 조각").toEqual([]);
        expect(inlineBoxStyles(document), "접기 전 인라인 style 의 테두리·바탕").toEqual([]);

        expandFold(document);
        const foldBodies = [DELIVERY_METHOD_KEY, WITHDRAWAL_NOTICE_KEY, ANYONE_OPENS_CHECKOUT_KEY].map((key) => found(byKey(document, key), key));
        expect(foldBodies.map(isBoxedElement), "접힘 안 세 문단은 상자가 아니다").toEqual([false, false, false]);
        expect(nestedPatches(document.body), "펼친 뒤 조각 안 조각").toEqual([]);
        expect(inlineBoxStyles(document), "펼친 뒤 인라인 style 의 테두리·바탕").toEqual([]);
      });
    }
  }
});

describe("법 고지 문구 판", () => {
  function copyAfter(product: PremiumProduct, slot: Slot): string | null {
    if (slot === "restriction") return CHECKOUT_COPY.restrictionSentence;
    if (slot === "consentLabel") return CHECKOUT_COPY.consentLabel;
    if (slot === "withdrawalNotice") return CHECKOUT_COPY.withdrawalNotice;
    if (slot === "deliveryMethod") return product === "luck-deep" ? CHECKOUT_COPY.deliveryMethod.luckDeep : CHECKOUT_COPY.deliveryMethod.matchDeep;
    return product === "luck-deep" ? CHECKOUT_COPY.anyoneOpensLuckDeep : null;
  }

  const KEY_OF_SLOT: Readonly<Record<Slot, string>> = {
    restriction: RESTRICTION_SENTENCE_KEY,
    consentLabel: CONSENT_LABEL_KEY,
    withdrawalNotice: WITHDRAWAL_NOTICE_KEY,
    deliveryMethod: DELIVERY_METHOD_KEY,
    anyoneOpensNotice: ANYONE_OPENS_CHECKOUT_KEY,
  };

  it("TC-epic-20261104-017 법 고지 짝이 두 상품 × 다섯 자리 열 개이고 바꾸기 전·후 글이 판 표 글과 같다", async () => {
    await assertLegalCopy();
    const expectedIds = PRODUCTS.flatMap((product) => SLOTS.map((slot) => `${product}/${slot}`)).sort();

    expect(LEGAL_NOTICE_PAIRS_KO.map((row) => `${row.product}/${row.slot}`).sort(), "짝의 상품/자리 목록").toEqual(expectedIds);
    const first = found(CHECKOUT_LEGAL_EDITIONS[0], "첫 판");
    expect(first.id, "첫 판 id").toBe("open-to-unlock");

    const mismatches: string[] = [];
    for (const product of PRODUCTS) {
      for (const slot of SLOTS) {
        const pair = pairOf(product, slot);
        if (slot === "restriction") {
          if (!first.messages[product].withdrawalNotice.endsWith(pair.before)) mismatches.push(`${product} restriction before 가 첫 판 청약철회 안내의 끝 문장이 아니다: ${pair.before}`);
          if (!haeyoEdition().messages[product].withdrawalNotice.endsWith(pair.after)) mismatches.push(`${product} restriction after 가 새 판 청약철회 안내의 끝 문장이 아니다: ${pair.after}`);
        } else {
          const messageSlot: MessageSlot = slot;
          if (pair.before !== first.messages[product][messageSlot]) mismatches.push(`${product} ${slot} before 가 첫 판 글과 다르다: ${pair.before}`);
          if (pair.after !== haeyoEdition().messages[product][messageSlot]) mismatches.push(`${product} ${slot} after 가 새 판 글과 다르다: ${pair.after}`);
        }
        const expectedAfter = copyAfter(product, slot);
        if (expectedAfter !== null && pair.after !== expectedAfter) mismatches.push(`${product} ${slot} after 가 원문과 다르다: ${pair.after}`);
      }
    }
    expect(mismatches, "짝 글과 판 표 글이 어긋난 칸").toEqual([]);
  });

  it("TC-epic-20261104-017 keep 구절이 짝마다 비지 않고 바꾸기 전·후 글에 글자 그대로 들어 있다", async () => {
    await assertLegalCopy();
    expect(LEGAL_NOTICE_PAIRS_KO, "짝 수").toHaveLength(10);
    const required = [
      "단순 변심",
      "열어보기를 누른 뒤에는",
      "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지",
      "결제 금액 전액",
    ];
    const problems: string[] = [];
    for (const pair of LEGAL_NOTICE_PAIRS_KO) {
      const label = `${pair.product}/${pair.slot}`;
      if (pair.keep.length === 0) problems.push(`${label} keep 이 비었다`);
      for (const phrase of pair.keep) {
        if (!pair.before.includes(phrase)) problems.push(`${label} before 에 keep 구절이 없다: ${phrase}`);
        if (!pair.after.includes(phrase)) problems.push(`${label} after 에 keep 구절이 없다: ${phrase}`);
      }
      for (const phrase of required) {
        if (pair.before.includes(phrase) && !pair.after.includes(phrase)) problems.push(`${label} 필수 구절이 before 에만 있다: ${phrase}`);
      }
    }
    const union = new Set(LEGAL_NOTICE_PAIRS_KO.flatMap((pair) => pair.keep));
    expect(required.filter((phrase) => !union.has(phrase)), "keep 합집합에 빠진 필수 구절").toEqual([]);
    expect(problems, "keep 규칙을 어긴 칸").toEqual([]);
  });

  it("TC-epic-20261104-017 제공 방법 짝은 결과 화면에·궁합 화면에로 고쳤고 keep 에 낱말 바꿈을 넣지 않는다", async () => {
    await assertLegalCopy();
    const luck = pairOf("luck-deep", "deliveryMethod");
    const match = pairOf("match-deep", "deliveryMethod");

    expect(luck.after, "luck-deep 제공 방법 after").toContain("결과 화면에");
    expect(match.after, "match-deep 제공 방법 after").toContain("궁합 화면에");
    expect([luck.after.split("이 화면에").length - 1, match.after.split("이 화면에").length - 1], "after 의 「이 화면에」 횟수").toEqual([0, 0]);
    for (const pair of [luck, match]) {
      expect(pair.keep.filter((phrase) => ["이 화면에", "결과 화면에", "궁합 화면에"].includes(phrase)), `${pair.product} keep 의 낱말 바꿈 구절`).toEqual([]);
      expect(pair.keep, `${pair.product} keep`).toEqual(expect.arrayContaining(["열어보기를 눌러야 리포트 본문이", "리포트 제공이 시작"]));
    }
  });

  it("TC-epic-20261104-017 새 판의 모든 문장이 해요체이고 격식체 끝맺음이 없다", async () => {
    await assertLegalCopy();
    expect(LEGAL_NOTICE_PAIRS_KO, "짝 수").toHaveLength(10);
    const problems: string[] = [];
    for (const pair of LEGAL_NOTICE_PAIRS_KO) {
      for (const sentence of sentencesOf(pair.after)) {
        if (!endsWithHaeyo(sentence) || !/요[.]$/.test(sentence)) problems.push(`${pair.product}/${pair.slot}: ${sentence}`);
      }
      const formal = findFormalEndings(pair.after);
      if (formal.length > 0) problems.push(`${pair.product}/${pair.slot} 격식체 끝맺음: ${formal.map((ending) => ending.matched).join(",")}`);
    }
    expect(problems, "해요체가 아닌 문장").toEqual([]);
  });

  for (const product of PRODUCTS) {
    for (const time of TIMES) {
      it(`TC-epic-20261104-017 ${PRODUCT_LABEL[product]} 결제 화면의 법 고지 다섯 글이 ${time.label}에 ${time.edition === "before" ? "바꾸기 전" : "바꾼 뒤"} 판 글이다`, async () => {
        await salesOpenHead();
        await assertLegalCopy();
        const document = await renderCheckout(product, time.at);
        expandFold(document);

        const mismatches: string[] = [];
        for (const slot of SLOTS) {
          const pair = pairOf(product, slot);
          const expected = foldText(time.edition === "before" ? pair.before : pair.after);
          const actual = textOf(document, KEY_OF_SLOT[slot], `${slot} 요소`);
          if (actual !== expected) mismatches.push(`${slot}: 기대 ${expected} / 실제 ${actual}`);
        }
        expect(mismatches, "판 글과 다른 렌더 글").toEqual([]);
      });
    }
  }
});

describe("영수증 청약철회 칸", () => {
  for (const product of PRODUCTS) {
    for (const isOpened of [false, true]) {
      it(`TC-epic-20261104-018 ${PRODUCT_LABEL[product]} 영수증(${isOpened ? "연 뒤" : "열기 전"})의 청약철회 칸에 옛 문구가 없고 7일 기한 해요체 문장이 있다`, async () => {
        await salesOpenHead();
        await assertLegalCopy();
        const subjectId = await createSubject(product);
        const openedAt = isOpened ? new Date("2026-11-02T00:00:00.000Z") : null;
        if (product === "luck-deep") await seedBoughtResult(subjectId, openedAt);
        else await seedOpenedMatch(subjectId, openedAt);
        const document = await readStream(`${product} 영수증`, receiptElement({ product, subjectId, locale: "ko", opened: isOpened }));

        expect(allByKey(document, epicKey("05.withdrawal_label")), "05.withdrawal_label").toHaveLength(1);
        expect(allByKey(document, epicKey("05.withdrawal_text")), "05.withdrawal_text").toHaveLength(1);
        const all = foldText(document.body.textContent);
        expect(all.split("결제해 리포트가 열린 뒤에는").length - 1, "옛 문구 「결제해 리포트가 열린 뒤에는」 횟수").toBe(0);
        expect(OPEN_STEP_RETIRED_PHRASES_KO.filter((phrase) => all.includes(phrase)), "영수증 전체 글에 남은 옛 문구").toEqual([]);

        const text = textOf(document, epicKey("05.withdrawal_text"), "withdrawal_text");
        expect(foldText(RECEIPT_WITHDRAWAL_KO), "RECEIPT_WITHDRAWAL_KO").toBe(foldText(RECEIPT_COPY.withdrawalText));
        expect(text, "withdrawal_text 글").toBe(foldText(RECEIPT_COPY.withdrawalText));
        expect(foldText(CHECKOUT_LEGAL_MESSAGES_HAEYO_KO["luck-deep"].withdrawalNotice), "새 판 청약철회 안내").toBe(text);
        expect(["7일", "결제 금액 전액", "열어보기를 누르기 전에는"].filter((phrase) => !text.includes(phrase)), "withdrawal_text 에 빠진 구절").toEqual([]);
        expect(sentencesOf(text).filter((sentence) => !endsWithHaeyo(sentence)), "해요체가 아닌 문장").toEqual([]);
      });
    }
  }
});

describe("동의 기록의 판", () => {
  /** 바꾸기 전 판 동의 픽스처(P2 결과)와 새 판 대상(사지 않은 P1 결과)을 만든다. */
  async function seedConsentWorld() {
    const { seedPurchaseForTest } = await entry();
    const oldId = (await createResult(P2)).resultId;
    await seedPurchaseForTest("luck-deep", oldId, { confirmed: true, openedAt: null, consentCheckedAt: T_OLD() });
    const newId = (await createResult(P1)).resultId;
    return { oldId, newId };
  }

  it("TC-epic-20261104-019 새 판 시각의 결제 화면은 새 판 동의 칸 글을 보이고 그 시각의 동의는 새 판으로 읽힌다", async () => {
    await salesOpenHead();
    const { oldId, newId } = await seedConsentWorld();
    useFakeDate(T_NEW());
    const { checkoutPageElement, readConsentCheckedAtForTest, submitCheckoutForTest } = await entry();

    const document = await readStream("새 판 결제 화면", checkoutPageElement({ product: "luck-deep", subjectId: newId, locale: "ko", now: T_NEW() }));
    expect(textOf(document, CONSENT_LABEL_KEY, "consent_label"), "화면 동의 칸 글").toBe(foldText(CHECKOUT_COPY.consentLabel));
    expect(foldText(haeyoEdition().messages["luck-deep"].consentLabel), "새 판 동의 칸 글").toBe(foldText(CHECKOUT_COPY.consentLabel));

    const paid = await settle(() => submitCheckoutForTest({ product: "luck-deep", subjectId: newId, locale: "ko", consentChecked: true, gateway: "ok" }));
    expect(paid.ok, "새 판 결제 제출이 던지지 않아야 한다").toBe(true);
    if (!paid.ok) throw paid.error;
    expect(paid.value.shown, "새 판 결제 제출 뒤 표시 종류").toBe("opened");
    expect(paid.value.gatewayRequests.length, "새 판 결제 제출의 요청 수").toBe(1);

    // 제출 도우미가 결제 대행 대역을 쓰는 동안 구매 기록에는 동의 시각이 남지 않는다. 그래서 같은 폼을 직접 한 번 더 내서
    // 결제 준비가 받은 동의 시각을 읽는다. 시계가 상수라 이 값이 구현과 무관하게 참이 되는 일은 없다(값이 안 넘어가면 undefined).
    const prepared = await consentedAtOfNewPayment(newId);
    const consentedAt = found(prepared.consentedAt, "결제 준비가 받은 동의 시각");
    expect(Number.isNaN(Date.parse(consentedAt)), "동의 시각이 읽히는 ISO 문자열이다").toBe(false);
    expect(consentEditionAt(new Date(consentedAt)), "새 결제가 받은 동의 시각의 판").toBe("haeyo-2026");

    // 아래 칸 이름 비교는 같은 구매 표를 두 번 읽어 늘 같은 목록이 나온다. 새 칸이 없다는 것만 원문 단언 그대로 둔다.
    const fresh = await readConsentCheckedAtForTest("luck-deep", newId);
    const past = await readConsentCheckedAtForTest("luck-deep", oldId);
    expect(past.columns.length, "구매 표의 칸 수").toBeGreaterThan(0);
    expect(fresh.columns, "두 행의 칸 이름 목록").toEqual(past.columns);
  });

  it("TC-epic-20261104-019 바꾸기 전 동의 픽스처는 넣은 시각 그대로 옛 판으로 읽히고 판 표가 시행 시각을 담는다", async () => {
    const { oldId } = await seedConsentWorld();
    const { readConsentCheckedAtForTest } = await entry();

    const past = await readConsentCheckedAtForTest("luck-deep", oldId);
    const checkedAt = found(past.checkedAt, "바꾸기 전 픽스처의 동의 체크 시각");
    expect(checkedAt.getTime(), "넣은 T_OLD 와 같은 시각").toBe(T_OLD().getTime());
    expect(consentEditionAt(checkedAt), "바꾸기 전 픽스처의 동의 판").toBe("open-to-unlock");
    expect(consentEditionAt(T_NEW()), "새 판 시행 시각 뒤 동의 시각의 판").toBe("haeyo-2026");

    expect(CHECKOUT_LEGAL_EDITIONS.map((edition) => edition.id), "판 id 순서").toEqual(["open-to-unlock", "haeyo-2026"]);
    const liveTimes = CHECKOUT_LEGAL_EDITIONS.map((edition) => Date.parse(edition.liveAt));
    expect(liveTimes.every((time, index) => !Number.isNaN(time) && (index === 0 || liveTimes[index - 1]! < time)), "liveAt 이 올바른 시각이고 오름차순").toBe(true);
    expect(haeyoEdition().liveAt, "haeyo-2026 liveAt").toBe(HAEYO_EDITION_LIVE_AT);
    expect(CHECKOUT_LEGAL_EDITIONS.every((edition) => /[+-]\d{2}:\d{2}$|Z$/.test(edition.liveAt)), "liveAt 에 오프셋이 붙는다").toBe(true);
  });
});
