// @vitest-environment node
/**
 * 유료 안내 자리의 위치(TC-006)와 열기 전 본문 누출(TC-007)을 서버 렌더 HTML 로 본다.
 *
 * TC-006 의 결제 진입은 epic-20261104 뒤 결제 안내 카드 버튼(`ux.epic_20261104.03.guide_button`)이다. 옛 판은 결제 구획의 폼
 * (`01.paid_checkout_entry`)이라 사지 않음 골든 조각과 견줬다. 결제 구획이 결과 화면에서 걷혀(ADR-0029 2.1 의 3) 카드 모양과
 * 결제 화면 주소로 본다(아래 「CR 대기」 주석).
 * 결과 id 는 진입을 눌렀을 때 결제창 요청에 실리는 값으로도 본다(「진입을 누른 결과」).
 * 그 관측은 시험 도우미 submitPaidCheckoutEntryForTest 하나로 한다. 도우미가 그 결과의 결제 화면 렌더 트리의 결제 폼 prop 에서
 * 결과 id 를 얻어 운영 결제 진입 액션을 부르므로, 이 파일은 서버 액션·결제 어댑터를 따로 대체하거나 FormData 를 만들지 않는다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
import { RESULT_BODY_CHILD_ORDER } from "@/server/result-view/assemble";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import { submitPaidCheckoutEntryForTest } from "@/test-support/paid-entry-flow";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  loadRepresentatives,
  RESULT_BODY_ALLOWED_CHILD_KEYS,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext, otherBrowserContexts } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";
import { uxKey } from "./support/copy";
import { findAllByKey, isHidden, parseHtml } from "./support/html-reading";
import { LUCK_DEEP_AMOUNT } from "./ops-conversion-rows";
import { createReadingSource, useReadingSource } from "./support/reading-fixture";
import { FORBIDDEN_SENTENCES, leakedFragments, purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";
import type { PurchaseState } from "./support/store-swap";

vi.setConfig({ testTimeout: 60_000 });
// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("./support/english-context")).englishConfigModule(await importOriginal<typeof import("@/i18n/config")>()),
);
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("./support/store-swap")).reactionStoreModule(await importOriginal()));
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-swap")).holderPurchaseStoreModule);
vi.mock("@/server/open-step/report-content-source", async () => (await import("./report-source-ids")).reportContentSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./page-render")).pageLibDbModule,
}));

afterEach(resetRenderContext);
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const LOCALES: readonly AppLocale[] = ["ko", "en"];

function contextsFor(resultId: string): { label: string; context: BrowserContext }[] {
  return [
    { label: "창작자", context: creatorContext(resultId) },
    { label: "다른 브라우저(가)", context: otherBrowserContexts(resultId)[0] as BrowserContext },
  ];
}

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

async function renderHtml(locale: AppLocale, resultId: string, state: PurchaseState, context: BrowserContext): Promise<string> {
  useStore(purchaseStoreFor(state, resultId));
  useReactionStore(createMemoryReactionStore());
  useReadingSource(createReadingSource({}));
  useRenderContext(context, resultId);
  const rendered = await settle(() => renderResultHtml(locale, resultId));
  expect(rendered.ok, rendered.ok ? "" : `${resultId} ${locale} 렌더: ${describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

/** 진입 요소가 가리키는 이동 값이다. 폼이면 action 과 숨은 입력 칸, 링크면 href 다. 마크업에 든 결과 id 가 있으면 자리표시자로 바꾼다. */
function entryTargets(entry: Element, resultId: string): string[] {
  const swap = (value: string | null) => (value ?? "").split(resultId).join("__RESULT_ID__");
  const form = entry.tagName === "FORM" ? entry : entry.closest("form");
  if (form !== null) {
    const hidden = Array.from(form.querySelectorAll('input[type="hidden"]'))
      .map((input) => `${input.getAttribute("name")}=${swap(input.getAttribute("value"))}`)
      // React 서버 액션 칸 이름의 useId 꼴은 렌더마다 달라질 수 있어 뗀다
      .map((pair) => pair.replace(/«[^»]*»|_R_[A-Za-z0-9]*_|_r_[A-Za-z0-9]+_/g, "__ID__"));
    return [`action=${swap(form.getAttribute("action"))}`, ...hidden];
  }
  return [`href=${swap(entry.getAttribute("href"))}`];
}

/**
 * 결과 화면 유료 안내 자리의 결제 화면 진입 Key 다. 옛 `01.paid_checkout_entry`(결제 구획의 폼)가 걷히고
 * 결제 안내 카드 버튼으로 옮겨 갔다(Product epics/epic-20261104/test-plan.md 5절, ux/keys.md N절, ADR-0029 2.9).
 */
const PAID_ENTRY_KEY = "ux.epic_20261104.03.guide_button";
const GUIDE_CARD_KEY = "ux.epic_20261104.03.guide_card";
const GUIDE_PRICE_KEY = "ux.epic_20261104.03.guide_price";

/**
 * 판매가 닫힌 영어 화면에서 사지 않은 결과(결제 확인 전·환불 포함)의 모습이다.
 * 유료 안내 자리·결제 진입·열기 Key 요소와 빈 자리 표시 요소가 모두 0개이고 결과 본문 직계 자식이 TC-001 Key 목록 가운데 것뿐이다.
 * 자리를 대신하는 Key 없는 요소가 없다는 것은 운세 요약의 다음 형제가 그 Key 목록 가운데 하나라는 것으로 본다.
 * 그 위에 다음 형제가 결과 본문 순서 상수(`RESULT_BODY_CHILD_ORDER`)에서 운세 요약 다음 칸(유료 안내 자리는 건너뜀)이라는 것도 본다.
 * 기대 순서를 시험에 다시 적지 않고 상수에서 읽는다(result-expectation-gap-2 ADR-0054 2.6). result-expectation-gap 테스트 계획은 다음 형제를 정하지 않는다.
 */
function expectNoPaidSlot(document: Document, label: string, expectedNextKey: string): void {
  expect.soft(findAllByKey(document, uxKey("01.paid_slot")).length, `${label} 의 01.paid_slot 요소 수`).toBe(0);
  expect.soft(findAllByKey(document, PAID_ENTRY_KEY).length, `${label} 의 결제 진입 요소 수`).toBe(0);
  expect.soft(document.querySelectorAll('[data-ux-key^="ux.open_to_unlock.01."]').length, `${label} 페이지의 ux.open_to_unlock.01.* 요소 수`).toBe(0);
  expect.soft(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
  const bodies = findAllByKey(document, uxKey("01.result_body"));
  expect.soft(bodies.length, `${label} 의 01.result_body 수`).toBe(1);
  const childKeyList = Array.from(bodies[0]?.children ?? []).map((child) => child.getAttribute("data-ux-key") ?? "");
  expect.soft(childKeyList.filter((key) => !RESULT_BODY_ALLOWED_CHILD_KEYS.includes(key)), `${label} 허용 목록 밖 직계 자식 Key`).toEqual([]);
  const summaries = findAllByKey(document, uxKey("01.fortune_summary"));
  expect.soft(summaries.length, `${label} 의 01.fortune_summary 수`).toBe(1);
  const nextKey = summaries[0]?.nextElementSibling?.getAttribute("data-ux-key") ?? "";
  expect.soft(RESULT_BODY_ALLOWED_CHILD_KEYS.includes(nextKey), `${label} 운세 요약의 다음 형제 Key(${nextKey})가 허용 목록 안`).toBe(true);
  expect.soft(nextKey, `${label} 운세 요약의 다음 형제 Key`).toBe(expectedNextKey);
}

/** 결과 본문 순서 상수에서 운세 요약 다음 칸의 Key 다. 유료 안내 자리는 없는 화면이라 건너뛴다. */
function nextKeyAfterSummaryWithoutSlot(order: readonly string[]): string {
  // 상수 값은 Key 전체 문자열이다(`apps/web/server/result-view/assemble.ts`).
  const summaryAt = order.indexOf(uxKey("01.fortune_summary"));
  expect(summaryAt, "RESULT_BODY_CHILD_ORDER 안 운세 요약 자리").toBeGreaterThanOrEqual(0);
  const rest = order.slice(summaryAt + 1).filter((key) => key !== uxKey("01.paid_slot"));
  return rest[0] ?? "";
}

describe("유료 안내 자리 위치", () => {
  it("TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다", async () => {
    await headChecks();
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");

    expect(isPaidSaleOpen("en"), "영어 유료 판매 열림").toBe(false);
    const expectedNextKey = nextKeyAfterSummaryWithoutSlot(RESULT_BODY_CHILD_ORDER);

    // en: 두 문맥 × 세 구매 상태(사지 않음, 결제 확인 전 행만, 환불된 행만)에서 유료 안내 자리가 요소째 없다
    for (const { label, context } of contextsFor(resultId)) {
      for (const state of ["none", "unconfirmed", "refunded"] as const) {
        const html = await renderHtml("en", resultId, state, context);
        const { document, close } = parseHtml(html);
        expectNoPaidSlot(document, `en ${label} ${state}`, expectedNextKey);
        close();
      }
    }

    // 진입을 누른 결과: 사지 않음 저장소 위에서 결제 진입을 제출하면 결제창 요청이 luck-deep 과 그 결과 id 를 싣는다.
    // 결과 id 는 도우미가 결과 페이지 렌더 트리의 결제 진입 prop 에서 얻는다(시험이 손으로 넣지 않는다).
    // 구매 기록·결제 화면 렌더는 보지 않고 결제 확인을 흉내 내지 않는다.
    // 아래 ko DOM 단언이 hard 라 그보다 앞에 두고 soft 로 모아, 조립이 스텁인 판에서도 이 관측이 돈다.
    const { R_SECOND } = await loadRepresentatives();
    for (const [name, id] of [["R_MAIN", resultId], ["R_SECOND", found(R_SECOND, "R_SECOND")]] as const) {
      useStore(purchaseStoreFor("none", id));
      useReactionStore(createMemoryReactionStore());
      useReadingSource(createReadingSource({}));
      useRenderContext(creatorContext(id), id);
      const observed = await settle(() => submitPaidCheckoutEntryForTest({ locale: "ko", resultId: id }));
      expect.soft(observed.ok, observed.ok ? "" : `진입을 누른 결과 ${name}: ${describeError(observed.error)}`).toBe(true);
      expect.soft(observed.ok ? observed.value : null, `진입을 누른 결과 ${name} 의 결제창 요청`).toEqual({
        checkoutOpened: true,
        productId: "luck-deep",
        targetId: id,
        error: null,
      });
    }

    // ko: 두 문맥에서 결제 화면 진입이 운세 요약 바로 뒤 자리 안에 하나 있다
    for (const locale of ["ko"] as const) {
      for (const { label, context } of contextsFor(resultId)) {
        const html = await renderHtml(locale, resultId, "none", context);
        const { document, close } = parseHtml(html);

        const summaries = findAllByKey(document, uxKey("01.fortune_summary"));
        expect(summaries.length, `${locale} ${label} 의 01.fortune_summary 수`).toBe(1);
        const slots = findAllByKey(document, uxKey("01.paid_slot"));
        expect(slots.length, `${locale} ${label} 의 01.paid_slot 수`).toBe(1);
        const slot = found(slots[0], "paid_slot");
        expect(summaries[0]?.nextElementSibling, `${locale} ${label} 운세 요약의 다음 형제`).toBe(slot);
        expect(slot.closest(`[data-ux-key="${uxKey("02.section_list")}"]`), `${locale} ${label} 접힘 구획 목록 안`).toBeNull();
        expect(slot.closest(`[data-ux-key="${uxKey("02.section_body")}"]`), `${locale} ${label} 접힘 본문 안`).toBeNull();
        expect(isHidden(slot), `${locale} ${label} 유료 안내 자리 숨김`).toBe(false);
        expect(slot.closest("details:not([open])"), `${locale} ${label} 닫힌 details 안`).toBeNull();

        const entries = findAllByKey(slot, PAID_ENTRY_KEY);
        expect(entries.length, `${locale} ${label} 의 결제 진입 요소 수`).toBe(1);
        expect(findAllByKey(document, PAID_ENTRY_KEY).length, `${locale} ${label} 페이지 전체의 결제 진입 요소 수`).toBe(1);
        const entry = found(entries[0], "guide_button");
        expect(isHidden(entry), `${locale} ${label} 결제 진입 숨김`).toBe(false);
        // 결제 진입은 페이지 전체에 하나이고 자리 밖에는 없다(위 「페이지 전체의 결제 진입 요소 수」 줄이 새 Key 로 본다).
        // 옛 결제 구획 Key 는 결과 화면에서 걷혔다
        expect(findAllByKey(document, uxKey("01.paid_checkout_entry")).length, `${locale} ${label} 페이지의 옛 결제 진입 요소 수`).toBe(0);

        // CR 대기: 옛 줄은 자리 안 글과 진입 폼 값이 바꾸기 전 골든(결제 구획 `#paywall` 조각)과 같은지 봤다.
        // epic-20261104 가 결과 화면의 결제 구획(폼·동의 칸·결제 버튼)을 걷고 자리 안을 결제 안내 카드 하나로 바꿨다
        // (Product decisions/adr/0029 2.1 의 3·2.3, UXDR-0022 Negative). 결제 진입 골든은 결제 화면 쪽으로 옮겨 간다(ADR-0029 2.9).
        // 그래서 이 두 줄을 그 결정을 담은 AC-epic-20261104-009(카드에 결제 칸 없음)·010(카드 버튼이 그 결과의 결제 화면을 연다)으로 바꾼다.
        const cards = findAllByKey(slot, GUIDE_CARD_KEY);
        expect(cards.length, `${locale} ${label} 자리 안 결제 안내 카드 수`).toBe(1);
        const card = found(cards[0], "guide_card");
        // 유료 상품 안내: 상품 이름 제목·받는 것·가격 한 줄이 카드 안에 펼침 없이 있다(AC-epic-20261104-009)
        expect(card.querySelectorAll("h2, h3").length, `${locale} ${label} 카드 상품 이름 제목 수`).toBeGreaterThanOrEqual(1);
        expect(card.querySelectorAll("ul li").length, `${locale} ${label} 카드 받는 것 항목 수`).toBeGreaterThanOrEqual(1);
        expect(findAllByKey(card, GUIDE_PRICE_KEY).length, `${locale} ${label} 카드 가격 줄 수`).toBe(1);
        expect(card.contains(entry), `${locale} ${label} 결제 진입이 카드 안`).toBe(true);
        expect(slot.querySelectorAll('form, input, button[type="submit"]').length, `${locale} ${label} 자리 안 결제 칸 수`).toBe(0);
        expect(entry.tagName, `${locale} ${label} 결제 진입 요소`).toBe("A");
        // premiumCheckoutPath('luck-deep', 'ko', id) = 한국어 공개 경로 `/result/<id>/checkout`(ADR-0029 2.3)
        expect(entryTargets(entry, resultId), `${locale} ${label} 진입 요소 값`).toEqual(["href=/result/__RESULT_ID__/checkout"]);
        close();
      }
    }
  });
});

describe("열기 전 본문 누출", () => {
  it("TC-result-expectation-gap-007 산 결과의 유료 리포트 자리가 운세 요약 바로 뒤에 있고 열기 전에는 본문이 응답에 없다", async () => {
    await headChecks();
    const { R_MAIN, R_SECOND } = await loadRepresentatives();
    const mainId = found(R_MAIN, "R_MAIN");
    const secondId = found(R_SECOND, "R_SECOND");
    expect(FORBIDDEN_SENTENCES.length, "금지 목록 길이").toBeGreaterThan(0);

    const slotOf = (document: Document, label: string) => {
      const summaries = findAllByKey(document, uxKey("01.fortune_summary"));
      const slots = findAllByKey(document, uxKey("01.paid_slot"));
      expect(summaries.length, `${label} 의 01.fortune_summary 수`).toBe(1);
      expect(slots.length, `${label} 의 01.paid_slot 수`).toBe(1);
      expect(summaries[0]?.nextElementSibling, `${label} 운세 요약의 다음 형제`).toBe(slots[0]);
      const outside = Array.from(document.querySelectorAll('[data-ux-key^="ux.open_to_unlock.01."]')).filter(
        (element) => slots[0] === undefined || !slots[0].contains(element),
      );
      expect(outside.length, `${label} 유료 안내 자리 밖 open_to_unlock Key 수`).toBe(0);
      const slot = found(slots[0], "paid_slot");
      expect(isHidden(slot), `${label} 유료 안내 자리와 조상의 hidden`).toBe(false);
      return slot;
    };

    // 같은 구매 상태·문맥의 ko 자리 안 data-ux-key 목록(문서 순서)이다. LOCALES 순서가 ko 먼저라는 데 기댄다.
    const koSlotKeys = new Map<string, string[]>();
    const slotKeyList = (slot: Element) => Array.from(slot.querySelectorAll("[data-ux-key]")).map((element) => element.getAttribute("data-ux-key") ?? "");
    const amountForms = [LUCK_DEEP_AMOUNT.toLocaleString("en-US"), String(LUCK_DEEP_AMOUNT)];

    for (const locale of LOCALES) {
      for (const { label: contextLabel, context } of contextsFor(mainId)) {
        const label = `${locale} ${contextLabel}`;

        const lockedHtml = await renderHtml(locale, mainId, "before-open", context);
        const locked = parseHtml(lockedHtml);
        const lockedSlot = slotOf(locked.document, `${label} 열기 전`);
        if (locale === "ko") {
          koSlotKeys.set(`before-open|${contextLabel}`, slotKeyList(lockedSlot));
        } else {
          const want = koSlotKeys.get(`before-open|${contextLabel}`) ?? [];
          expect.soft(want.length, `${label} ko 열기 전 자리 안 Key 목록 길이(비교 전제)`).toBeGreaterThan(0);
          expect.soft(slotKeyList(lockedSlot), `${label} 열기 전 자리 안 Key 목록(ko 와 같음)`).toEqual(want);
          const slotText = lockedSlot.textContent ?? "";
          for (const form of amountForms) {
            expect.soft(slotText.includes(form), `${label} 열기 전 자리 글에 가격 숫자 ${form}`).toBe(false);
          }
        }
        // 결제 진입 Key 를 새 Key 로 옮겼다(epic-20261104 테스트 계획 5절). 옛 Key 도 0개인지 함께 본다
        expect(findAllByKey(locked.document, PAID_ENTRY_KEY).length, `${label} 열기 전 페이지의 결제 진입 요소 수`).toBe(0);
        expect(findAllByKey(locked.document, uxKey("01.paid_checkout_entry")).length, `${label} 열기 전 페이지의 옛 결제 진입 요소 수`).toBe(0);
        for (const key of ["ux.open_to_unlock.01.toc", "ux.open_to_unlock.01.pre_open_notice", "ux.open_to_unlock.01.open_button"]) {
          expect(findAllByKey(lockedSlot, key).length, `${label} 열기 전 ${key} 수`).toBeGreaterThanOrEqual(1);
        }
        expect(leakedFragments(lockedHtml), `${label} 열기 전 HTML 의 금지 문장`).toEqual([]);
        expect(leakedFragments(locked.document.documentElement.textContent ?? ""), `${label} 열기 전 텍스트의 금지 문장`).toEqual([]);
        locked.close();

        const openedHtml = await renderHtml(locale, secondId, "opened", contextsFor(secondId)[contextLabel === "창작자" ? 0 : 1]?.context as BrowserContext);
        const opened = parseHtml(openedHtml);
        const openedSlot = slotOf(opened.document, `${label} 연 구매`);
        if (locale === "ko") {
          koSlotKeys.set(`opened|${contextLabel}`, slotKeyList(openedSlot));
        } else {
          expect.soft(slotKeyList(openedSlot), `${label} 연 구매 자리 안 Key 목록(ko 와 같음)`).toEqual(koSlotKeys.get(`opened|${contextLabel}`) ?? []);
        }
        expect(findAllByKey(opened.document, PAID_ENTRY_KEY).length, `${label} 연 구매 페이지의 결제 진입 요소 수`).toBe(0);
        expect(findAllByKey(opened.document, uxKey("01.paid_checkout_entry")).length, `${label} 연 구매 페이지의 옛 결제 진입 요소 수`).toBe(0);
        expect(findAllByKey(openedSlot, "ux.open_to_unlock.01.open_button").length, `${label} 연 구매의 열어보기 버튼 수`).toBe(0);
        expect(findAllByKey(openedSlot, "ux.open_to_unlock.01.section_body").length, `${label} 연 구매의 섹션 본문 수`).toBeGreaterThanOrEqual(1);
        expect(
          leakedFragments(opened.document.documentElement.textContent ?? "").length,
          `${label} 연 구매 텍스트에 보이는 금지 문장 수(대조)`,
        ).toBeGreaterThan(0);
        opened.close();
      }
    }
  });
});
