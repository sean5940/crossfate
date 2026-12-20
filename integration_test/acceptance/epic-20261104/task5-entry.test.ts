// @vitest-environment node
/**
 * 결제 안내 카드의 모양·진입·결제 대행 없음, 판매가 꺼진 판, 잠긴 궁합 화면의 덩어리 순서를 본다.
 * 이 파일의 TC 는 009·010·011·014·028 이다.
 *
 * 결과 화면은 `resultPageElement`, 잠긴 궁합 화면은 `lockedMatchPageElement` 를 스트리밍 렌더해 `data-ux-key` 로 찾는다.
 * 렌더나 시험 도움 함수가 던져도 TypeError 가 아니라 assertion 실패로 끝나도록 `settle` 로 감싸 `ok` 를 먼저 단언한다.
 * 문구 머리 단언은 각 TC 첫머리에서 부르고 `beforeEach` 는 시험 DB 와 문맥을 되돌리기만 한다.
 *
 * 판매가 꺼진 판 TC 가 읽는 골든(`sales-off.json`)은 다른 task 가 뽑는다. 파일이 없으면 있다는 단언으로 실패한다.
 * 골든 칸 모양은 `{ cases: [{ edition, screen, paidSlotPresent, noticeKey }] }` 로 가정했다.
 * `edition` 은 `en`·`ko-foreign`, `screen` 은 `result`·`match`, `noticeKey` 는 문구 사전의 점 경로이고 안내 문장이 없으면 null 이다.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { isBefore } from "../result-expectation-gap/support/html-reading";
import { T_NEW } from "./support/clock";
import { MATCH_COPY, RESULT_COPY } from "./support/copy";
import { assertGuideCardCopy, assertResultCopy } from "./support/copy-heads";
import {
  assertSalesOffHead,
  assertSalesOpenHead,
  resetEpicContext,
  useOtherBrowser,
  useSalesOff,
  useSalesOpenKo,
  type SalesOffKind,
} from "./support/context";
import { renderStreamDocument, type StreamDocument } from "./support/dom";
import { P2, createLockedMatch, createResult, resetFixtureWorld } from "./support/fixtures";
import {
  CONSENT_CHECKBOX_KEY,
  CONSENT_LABEL_KEY,
  NOTICE_FOLD_KEY,
  PAID_SLOT_KEY,
  PAY_BUTTON_KEY,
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
// 「ko + 꺼진 나라」 판은 페이지가 읽는 판매 문맥을 접속 나라로 갈라야 선다. `isPaidSaleOpen` 만 끄면 한국어 화면은 그대로 국내 판매다.
// 그래서 이 파일만 접속 나라 모듈을 대체해 문맥을 끼운다. 끼우지 않으면 원래 판정으로 간다.
const saleOverride = vi.hoisted(() => ({ ctx: null as import("@/server/global-launch/sale-offer").SaleContext | null }));
vi.mock("@/server/global-launch/access-country-source", async (o) => {
  const original = await o<typeof import("@/server/global-launch/access-country-source")>();
  return {
    ...original,
    getSaleContext: async (locale: AppLocale) => saleOverride.ctx ?? original.getSaleContext(locale),
    getAccessCountry: async () => (saleOverride.ctx === null ? original.getAccessCountry() : saleOverride.ctx.country),
  };
});
vi.setConfig({ testTimeout: 60_000 });

/** 판매 스위치는 켰고 접속 나라가 EU(독일)인 한국어 문맥이다. 판매 판정이 판매 불가(EU·영국)를 낸다. */
const FOREIGN_COUNTRY = "DE";

type Screen = "result" | "match";

/** 결제 화면 진입 쪽 이름이다. 결과는 luck-deep 이고 궁합은 match-deep 이다. */
const PRODUCT_OF: Readonly<Record<Screen, PremiumProduct>> = { result: "luck-deep", match: "match-deep" };
const SCREEN_NUMBER: Readonly<Record<Screen, "03" | "07">> = { result: "03", match: "07" };
const SCREENS: readonly Screen[] = ["result", "match"];
const PAID_CHECKOUT_ENTRY_KEY = "ux.result_expectation_gap.01.paid_checkout_entry";
const SALES_OFF_GOLDEN_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "../../../test/acceptance/epic-20261104/__golden__/sales-off.json");

const opened: StreamDocument[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  saleOverride.ctx = null;
  resetEpicContext();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 요소를 렌더해 문서를 낸다. 렌더가 던지면 assertion 으로 실패한다. */
async function openDocument(what: string, element: () => Promise<Parameters<typeof renderStreamDocument>[0]>): Promise<Document> {
  const rendered = await settle(async () => renderStreamDocument(await element()));
  expect(rendered.ok, `${what} 렌더가 던지지 않아야 한다 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  return rendered.value.document;
}

/** 다른 브라우저(쿠키 없음)로 결과 화면을 렌더한다. */
async function renderResult(what: string, locale: AppLocale, resultId: string): Promise<Document> {
  useOtherBrowser(resultId, "none");
  const { resultPageElement } = await import("@/components/result-layout/result-page-element");
  return openDocument(what, () => resultPageElement(locale, resultId));
}

/** 잠긴 궁합 화면을 렌더한다. `creatorResultIds` 가 없으면 쿠키 없는 문맥이다. */
async function renderMatch(what: string, locale: AppLocale, matchId: string, creatorResultIds: readonly string[] = []): Promise<Document> {
  const { lockedMatchPageElement } = await import("@/test-support/epic-20261104");
  return openDocument(what, () => lockedMatchPageElement(locale, matchId, { creatorResultIds }));
}

function renderScreen(what: string, screen: Screen, locale: AppLocale, ids: { resultId: string; matchId: string }): Promise<Document> {
  return screen === "result" ? renderResult(what, locale, ids.resultId) : renderMatch(what, locale, ids.matchId);
}

/** `/checkout` 으로 끝나는 주소를 가진 `a[href]` 목록이다. 쿼리와 해시는 뗀다. */
function checkoutLinks(document: Document): Element[] {
  return Array.from(document.querySelectorAll("a[href]")).filter((link) => (link.getAttribute("href") ?? "").split(/[?#]/)[0]!.endsWith("/checkout"));
}

describe("결제 안내 카드", () => {
  it("TC-epic-20261104-009 결과 화면과 잠긴 궁합 화면의 결제 안내 카드에 결제 칸이 없다", async () => {
    await assertResultCopy();
    await assertGuideCardCopy();
    useSalesOpenKo();
    await assertSalesOpenHead();
    const ids = await createLockedMatch();
    const { checkoutPageElement } = await import("@/test-support/epic-20261104");
    const subjectOf: Readonly<Record<Screen, string>> = { result: ids.resultId, match: ids.matchId };

    for (const screen of SCREENS) {
      const what = screen === "result" ? "결과 화면" : "잠긴 궁합 화면";
      const number = SCREEN_NUMBER[screen];
      const document = await renderScreen(what, screen, "ko", ids);

      const card = found(byKey(document, epicKey(`${number}.guide_card`)), `${what} guide_card`);
      const priceKey = epicKey(`${number}.guide_price`);
      const heading = found(card.querySelector("h2, h3"), `${what} 카드 상품 이름 제목`);
      const intro = found(Array.from(card.querySelectorAll("p")).find((paragraph) => paragraph.getAttribute("data-ux-key") !== priceKey), `${what} 카드 소개 p`);
      const list = found(card.querySelector("ul"), `${what} 카드 받는 것 ul`);
      const price = found(byKey(card, priceKey), `${what} guide_price`);
      const button = found(byKey(card, epicKey(`${number}.guide_button`)), `${what} guide_button`);
      expect(list.querySelectorAll("li").length, `${what} 받는 것 li 수`).toBeGreaterThanOrEqual(1);
      expect(
        [isBefore(heading, intro), isBefore(intro, list), isBefore(list, price), isBefore(price, button)],
        `${what} 제목 → 소개 → 받는 것 → 가격 → 버튼 순서`,
      ).toEqual([true, true, true, true]);
      expect(button.tagName, `${what} guide_button 요소`).toBe("A");
      const buttonLabel = screen === "result" ? RESULT_COPY.ko.guideCardButton : MATCH_COPY.ko.guideCardButton;
      expect(foldText(button.textContent), `${what} guide_button 글`).toBe(buttonLabel);

      const checkout = await openDocument(`${what} 결제 화면`, () =>
        checkoutPageElement({ product: PRODUCT_OF[screen], subjectId: subjectOf[screen], locale: "ko", now: T_NEW() }),
      );
      const productName = found(byKey(checkout, epicKey("04.product_name")), `${what} 결제 화면 product_name`);
      const checkoutPrice = found(byKey(checkout, epicKey("04.price")), `${what} 결제 화면 price`);
      expect(foldText(heading.textContent), `${what} 카드 상품 이름`).toBe(foldText(productName.textContent));
      expect(foldText(price.textContent), `${what} 카드 가격`).toBe(foldText(checkoutPrice.textContent));

      for (const [name, key] of [
        ["04.preview_card", epicKey("04.preview_card")],
        ["동의 칸", CONSENT_CHECKBOX_KEY],
        ["동의 문구", CONSENT_LABEL_KEY],
        ["결제 버튼", PAY_BUTTON_KEY],
        ["청약철회 안내", WITHDRAWAL_NOTICE_KEY],
        ["notice_fold", NOTICE_FOLD_KEY],
        ["paid_checkout_entry", PAID_CHECKOUT_ENTRY_KEY],
      ] as const) {
        expect(allByKey(document, key), `${what} 의 ${name} 수`).toHaveLength(0);
      }
      expect(card.querySelectorAll("form, input, button[type=submit]").length, `${what} 카드 안 form·input·submit 수`).toBe(0);
    }
  });

  it("TC-epic-20261104-010 안내 카드 버튼이 그 결과와 궁합의 그 상품 결제 화면을 연다", async () => {
    await assertResultCopy();
    await assertGuideCardCopy();
    useSalesOpenKo();
    await assertSalesOpenHead();
    const { resultId, matchId } = await createLockedMatch();
    const { observeGuideEntryForTest } = await import("@/test-support/epic-20261104");
    const { premiumCheckoutPath } = await import("@/components/premium/checkout-path");
    const { luckDeepCheckoutTarget } = await import("@/components/result-layout/luck-deep-checkout-target");

    for (const locale of ["ko", "en"] as const) {
      const observedResult = await settle(() => observeGuideEntryForTest({ screen: "result", entry: "guide", locale, subjectId: resultId }));
      expect(observedResult.ok, `${locale} 결과 진입 관찰이 던지지 않아야 한다`).toBe(true);
      if (!observedResult.ok) throw observedResult.error;
      const resultEntry = observedResult.value;
      expect(resultEntry.href, `${locale} 결과 안내 카드 href`).not.toBe("");
      expect(resultEntry.href, `${locale} 결과 안내 카드 href`).toBe(premiumCheckoutPath("luck-deep", locale, resultId));
      expect(resultEntry.opensScreen, `${locale} 결과 안내 카드가 여는 화면`).toEqual({ product: "luck-deep", subjectId: resultId });
      expect(luckDeepCheckoutTarget(locale, resultId).href, `${locale} luckDeepCheckoutTarget 주소`).toBe(resultEntry.href);

      const observedMatch = await settle(() => observeGuideEntryForTest({ screen: "match", entry: "guide", locale, subjectId: matchId }));
      expect(observedMatch.ok, `${locale} 궁합 진입 관찰이 던지지 않아야 한다`).toBe(true);
      if (!observedMatch.ok) throw observedMatch.error;
      const matchEntry = observedMatch.value;
      expect(matchEntry.href, `${locale} 궁합 안내 카드 href`).not.toBe("");
      expect(matchEntry.href, `${locale} 궁합 안내 카드 href`).toBe(premiumCheckoutPath("match-deep", locale, matchId));
      expect(matchEntry.opensScreen, `${locale} 궁합 안내 카드가 여는 화면`).toEqual({ product: "match-deep", subjectId: matchId });
    }
  });

  it("TC-epic-20261104-011 안내 카드와 고정 구매 막대를 따라가도 결제 대행 요청이 없다", async () => {
    await assertResultCopy();
    await assertGuideCardCopy();
    useSalesOpenKo();
    await assertSalesOpenHead();
    const { resultId, matchId } = await createLockedMatch();
    const { observeGuideEntryForTest, submitCheckoutForTest } = await import("@/test-support/epic-20261104");

    const submitted = await settle(() => submitCheckoutForTest({ product: "luck-deep", subjectId: resultId, locale: "ko", consentChecked: true, gateway: "ok" }));
    expect(submitted.ok, `결제 제출 도움 함수가 던지지 않아야 한다 ${submitted.ok ? "" : describeError(submitted.error)}`).toBe(true);
    if (!submitted.ok) throw submitted.error;
    expect(submitted.value.gatewayRequests, "동의 칸을 채운 제출의 결제 대행 요청 수").toHaveLength(1);

    const subjectOf: Readonly<Record<Screen, string>> = { result: resultId, match: matchId };
    for (const screen of SCREENS) {
      for (const entry of ["guide", "sticky"] as const) {
        const what = `${screen} ${entry}`;
        const observed = await settle(() => observeGuideEntryForTest({ screen, entry, locale: "ko", subjectId: subjectOf[screen] }));
        expect(observed.ok, `${what} 진입 관찰이 던지지 않아야 한다`).toBe(true);
        if (!observed.ok) throw observed.error;
        expect(observed.value.gatewayRequests, `${what} 결제 대행 요청 수`).toBe(0);
        expect(observed.value.opensScreen, `${what} 이 여는 화면`).toEqual({ product: PRODUCT_OF[screen], subjectId: subjectOf[screen] });
      }
    }
  });
});

describe("판매가 꺼진 판과 잠긴 궁합 화면", () => {
  it("TC-epic-20261104-014 판매가 꺼진 판에는 결제로 가는 링크와 막대가 없고 판매 안내 문장이 그대로다", async () => {
    await assertResultCopy();
    await assertGuideCardCopy();
    const ids = await createLockedMatch();

    useSalesOpenKo();
    await assertSalesOpenHead();
    for (const screen of SCREENS) {
      const what = `판매가 열린 ko ${screen}`;
      const document = await renderScreen(what, screen, "ko", ids);
      expect(checkoutLinks(document).length, `${what} 의 /checkout 링크 수`).toBeGreaterThanOrEqual(1);
      expect(allByKey(document, epicKey(`${SCREEN_NUMBER[screen]}.guide_button`)), `${what} 의 guide_button 수`).toHaveLength(1);
    }

    expect(existsSync(SALES_OFF_GOLDEN_PATH), "골든 sales-off.json 이 있어야 한다").toBe(true);
    const golden = JSON.parse(readFileSync(SALES_OFF_GOLDEN_PATH, "utf8")) as {
      cases: { edition: string; screen: Screen; paidSlotPresent: boolean; noticeKey: string | null }[];
    };
    const { getMessages } = await import("@/i18n/messages");
    const saleDictionary = (await import("@/i18n/sale.json")).default as Record<string, unknown>;
    // 골든 noticeKey 는 문구 사전의 점 경로다. `sale.` 로 시작하면 판매 안내 사전(`apps/web/i18n/sale.json`, 로캘이 첫 칸)에 있고
    // 그 밖은 로캘 사전(`getMessages(locale)`)에 있다. 어느 쪽이든 그 키의 지금 값과 견준다(테스트 계획 TC-014 「골든의 문구 사전 키의 지금 값」).
    const messageAt = (key: string, locale: AppLocale): unknown => {
      const [dictionary, path] = key.startsWith("sale.") ? [saleDictionary, key.slice("sale.".length)] : [getMessages(locale), key];
      return path.split(".").reduce<unknown>((value, part) => (value as Record<string, unknown> | undefined)?.[part], dictionary);
    };

    for (const kind of ["en", "ko-foreign"] as const satisfies readonly SalesOffKind[]) {
      for (const screen of SCREENS) {
        const what = `판매가 꺼진 ${kind} ${screen}`;
        const locale = useSalesOff(kind);
        await assertSalesOffHead(kind);
        saleOverride.ctx = null;
        if (kind === "ko-foreign") {
          const { resolveSaleOffer, saleContextFor } = await import("@/server/global-launch/sale-offer");
          saleOverride.ctx = saleContextFor({ country: FOREIGN_COUNTRY, locale: "ko", salesOpen: true, overseasSales: true });
          expect(resolveSaleOffer(saleOverride.ctx, PRODUCT_OF[screen]).kind, `${what} 판매 판정이 판매 불가여야 한다`).toBe("unavailable");
        }
        const document = await renderScreen(what, screen, locale, ids);

        expect(checkoutLinks(document).length, `${what} 의 /checkout 링크 수`).toBe(0);
        for (const number of ["03", "07"] as const) {
          for (const name of ["guide_card", "guide_button", "sticky_buy_bar"] as const) {
            expect(allByKey(document, epicKey(`${number}.${name}`)), `${what} 의 ${number}.${name} 수`).toHaveLength(0);
          }
        }

        const row = found(golden.cases.find((candidate) => candidate.edition === kind && candidate.screen === screen), `${what} 골든 행`);
        const noticeValue = row.noticeKey === null ? null : messageAt(row.noticeKey, locale);
        if (row.noticeKey !== null) {
          expect(typeof noticeValue, `${what} 골든 문구 키 ${row.noticeKey} 의 지금 값`).toBe("string");
          expect(foldText(String(noticeValue)), `${what} 골든 문구 키 ${row.noticeKey} 의 지금 값이 비지 않았다`).not.toBe("");
        }
        const noticeText = noticeValue === null ? null : foldText(String(noticeValue));
        const bodyText = foldText(document.body.textContent);
        const slot = byKey(document, PAID_SLOT_KEY);
        const present = screen === "result" ? slot !== null : noticeText !== null && bodyText.includes(noticeText);
        expect(present, `${what} 유료 안내 영역이 있는지`).toBe(row.paidSlotPresent);
        if (row.paidSlotPresent) {
          expect(noticeText, `${what} 골든의 판매 안내 문구 키`).not.toBeNull();
          const scope = screen === "result" ? foldText(found(slot, `${what} paid_slot`).textContent) : bodyText;
          expect(scope.includes(noticeText ?? ""), `${what} 판매 안내 문장 ${noticeText}`).toBe(true);
        }
      }
    }
  });

  it("TC-epic-20261104-028 잠긴 궁합 화면의 덩어리가 유형 카드 → 잠긴 점수 → 결제 안내 카드 → 보내기 상자 순이다", async () => {
    await assertResultCopy();
    await assertGuideCardCopy();
    useSalesOpenKo();
    await assertSalesOpenHead();
    const { resultId, matchId } = await createLockedMatch();
    const guestResultId = (await createResult(P2)).resultId;
    const contexts = [
      ["P1 결과 소유", [resultId]],
      ["P2 결과 소유", [guestResultId]],
      ["쿠키 없음", []],
    ] as const;

    for (const [contextName, creatorResultIds] of contexts) {
      const what = `잠긴 궁합 ${contextName}`;
      const document = await renderMatch(what, "ko", matchId, creatorResultIds);

      const parts: Record<string, Element> = {};
      for (const name of ["type_cards", "type_cards_heading", "locked_score", "locked_score_note", "guide_card", "share_box"] as const) {
        const all = allByKey(document, epicKey(`07.${name}`));
        expect(all, `${what} 의 07.${name} 수`).toHaveLength(1);
        parts[name] = found(all[0], `${what} ${name}`);
      }
      const typeCards = found(parts.type_cards, `${what} type_cards`);
      const lockedScore = found(parts.locked_score, `${what} locked_score`);
      const guideCard = found(parts.guide_card, `${what} guide_card`);
      const shareBox = found(parts.share_box, `${what} share_box`);
      expect(
        [isBefore(typeCards, lockedScore), isBefore(lockedScore, guideCard), isBefore(guideCard, shareBox)],
        `${what} 유형 카드 → 잠긴 점수 → 결제 안내 카드 → 보내기 상자 순서`,
      ).toEqual([true, true, true]);
      expect(typeCards.contains(found(parts.type_cards_heading, `${what} heading`)), `${what} type_cards_heading 이 type_cards 안`).toBe(true);
      expect(lockedScore.contains(found(parts.locked_score_note, `${what} note`)), `${what} locked_score_note 가 locked_score 안`).toBe(true);
      const shareTitle = found(byKey(shareBox, epicKey("07.share_title")), `${what} share_title`);
      expect(foldText(shareTitle.textContent), `${what} share_title 글`).toBe(MATCH_COPY.ko.shareTitle);
    }
  });
});
