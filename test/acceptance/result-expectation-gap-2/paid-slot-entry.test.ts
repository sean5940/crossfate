// @vitest-environment node
/**
 * TC-result-expectation-gap-2-002: 판매가 켜진 판(ko)의 사지 않은 결과에서 운세 요약 바로 다음이 유료 안내 자리이고
 * 그 안 첫 글자 요소가 접힘 밖 안내 카드 안이며 카드 버튼이 그 결과의 luck-deep 결제 화면을 연다.
 * 지금 동작을 지키는 TC 라 쓰자마자 green 이다(테스트 계획 `baseline: green`).
 */
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { checkoutPageElement, observeGuideEntryForTest } from "@/test-support/epic-20261104/checkout";

import { renderToHtmlStream } from "../../../integration_test/acceptance/open-to-unlock/support/page-env";
import { parseHtml } from "../../../integration_test/acceptance/result-expectation-gap/support/html-reading";
import { expectEpicKeysMatch, FORTUNE_SUMMARY, GUIDE_BUTTON, GUIDE_CARD, PAID_SLOT, PAY_BUTTON, SECTION_LIST } from "./support/keys";
import { byKey, CONTEXTS, loadFixtures, renderResult, resetRenderContext } from "./support/result-render";
import { inFoldedArea } from "./support/folded-area";

vi.setConfig({ testTimeout: 120_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/english-context")).englishConfigModule(
    await importOriginal<typeof import("@/i18n/config")>(),
  ),
);
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).reactionStoreModule(await importOriginal()),
);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).holderPurchaseStoreModule);
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/report-source-ids")).reportContentSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/result-expectation-gap/page-render")).pageLibDbModule,
}));

afterEach(resetRenderContext);
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("결제 화면 진입", () => {
  it("TC-result-expectation-gap-2-002 판매가 켜진 판의 사지 않은 결과에서 운세 요약 바로 다음 요소가 접힘 밖 안내 카드이고 그 버튼이 그 결과의 luck-deep 결제 화면을 연다", async () => {
    await expectEpicKeysMatch();
    expect(isPaidSaleOpen("ko"), "ko 판 isPaidSaleOpen").toBe(true);
    const fixtures = await loadFixtures();

    let renders = 0;
    let checkoutRenders = 0;
    for (const [person, resultId] of [["P1", fixtures.p1], ["P2", fixtures.p2]] as const) {
      for (const context of CONTEXTS) {
        const where = `ko 사지 않음 ${person} ${context}`;
        const { document, close } = await renderResult("ko", resultId, "none", context);
        renders += 1;

        // 머리 단언: 자리·카드·버튼이 각각 하나다
        const slots = byKey(document, PAID_SLOT);
        const cards = byKey(document, GUIDE_CARD);
        const buttons = byKey(document, GUIDE_BUTTON);
        expect([slots.length, cards.length, buttons.length], `${where} paid_slot·guide_card·guide_button 수`).toEqual([1, 1, 1]);
        const slot = slots[0] as Element;
        const card = cards[0] as Element;
        const button = buttons[0] as Element;

        const summaries = byKey(document, FORTUNE_SUMMARY);
        expect(summaries.length, `${where} fortune_summary 수`).toBe(1);
        expect(summaries[0]?.nextElementSibling, `${where} 운세 요약의 다음 형제(실제 Key ${summaries[0]?.nextElementSibling?.getAttribute("data-ux-key")})`).toBe(slot);

        // 자리 안 첫 글자 요소가 카드 안에 있다
        const firstText = Array.from(slot.querySelectorAll("*")).find((element) =>
          Array.from(element.childNodes).some((node) => node.nodeType === 3 && (node.textContent ?? "").trim() !== ""),
        );
        expect(firstText, `${where} 자리 안 글자 요소`).toBeDefined();
        expect(card.contains(firstText as Element), `${where} 자리 안 첫 글자 요소(${firstText?.outerHTML.slice(0, 80)})가 카드 안`).toBe(true);

        expect(inFoldedArea(card), `${where} 안내 카드가 접힌 영역`).toBe(false);
        expect(card.closest(`[data-ux-key="${SECTION_LIST}"]`), `${where} 안내 카드가 구획 목록 안`).toBeNull();

        const href = button.getAttribute("href");
        expect(href, `${where} guide_button href`).toBe(premiumCheckoutPath("luck-deep", "ko", resultId));
        close();

        const checkoutHtml = await renderToHtmlStream(await checkoutPageElement({ product: "luck-deep", subjectId: resultId, locale: "ko" }));
        checkoutRenders += 1;
        const checkout = parseHtml(checkoutHtml);
        expect(byKey(checkout.document, PAY_BUTTON).length, `${where} 결제 화면 pay_button 수`).toBe(1);
        checkout.close();
        // 카드 버튼 주소를 상품·대상으로 풀어 그 결제 화면을 실제로 렌더한 관측이다(ADR-0029 6절 도움).
        const observed = await observeGuideEntryForTest({ screen: "result", entry: "guide", locale: "ko", subjectId: resultId });
        expect(observed.opensScreen, `${where} 카드 버튼이 연 결제 화면(href ${observed.href})`).toEqual({ product: "luck-deep", subjectId: resultId });
      }
    }
    expect([renders, checkoutRenders], "결과 렌더 수·결제 화면 렌더 수").toEqual([4, 4]);
  });
});
