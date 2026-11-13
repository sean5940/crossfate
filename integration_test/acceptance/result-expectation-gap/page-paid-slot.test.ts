// @vitest-environment node
/**
 * 유료 안내 자리의 위치(TC-006)와 열기 전 본문 누출(TC-007)을 서버 렌더 HTML 로 본다.
 *
 * TC-006 은 사지 않음 상태의 골든 조각(test/acceptance/result-expectation-gap/__golden__)과 결제 진입 요소를 견준다.
 * 골든은 Key 속성이 없던 때 뽑았으므로 진입 요소는 태그로 찾는다(폼이면 form, 링크면 a).
 * 결제 진입 마크업에는 결과 id 가 없다. 결과 id 는 진입을 눌렀을 때 결제창 요청에 실리는 값으로 본다(「진입을 누른 결과」).
 * 그 관측은 시험 도우미 submitPaidCheckoutEntryForTest 하나로 한다. 도우미가 결과 페이지 렌더 트리의 결제 진입 prop 에서
 * 결과 id 를 얻어 운영 결제 진입 액션을 부르므로, 이 파일은 서버 액션·결제 어댑터를 따로 대체하거나 FormData 를 만들지 않는다.
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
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

/** 사지 않음 골든의 본문이다. 머리 주석과 끝 줄바꿈을 뗀다. 파일이 없으면 assertion 실패다. 골든은 한국어 판뿐이다. */
function unpurchasedGolden(): string {
  const path = fileURLToPath(new URL("../../../test/acceptance/result-expectation-gap/__golden__/paid-slot.unpurchased.ko.html", import.meta.url));
  expect(existsSync(path), "골든 파일 unpurchased ko").toBe(true);
  return existsSync(path) ? readFileSync(path, "utf8").replace(/^<!--[\s\S]*?-->\n/, "").replace(/\n$/, "") : "";
}

function squash(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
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
 * 판매가 닫힌 영어 화면에서 사지 않은 결과(결제 확인 전·환불 포함)의 모습이다.
 * 유료 안내 자리·결제 진입·열기 Key 요소와 빈 자리 표시 요소가 모두 0개이고 결과 본문 직계 자식이 TC-001 Key 목록 가운데 것뿐이다.
 * 자리를 대신하는 Key 없는 요소가 없다는 것은 운세 요약의 다음 형제가 그 Key 목록 가운데 하나라는 것으로 본다.
 * 다음 형제가 무엇인지는 AC 가 정하지 않아 단언하지 않는다(테스트 계획 1절 「기준 코드」).
 */
function expectNoPaidSlot(document: Document, label: string): void {
  expect.soft(findAllByKey(document, uxKey("01.paid_slot")).length, `${label} 의 01.paid_slot 요소 수`).toBe(0);
  expect.soft(findAllByKey(document, uxKey("01.paid_checkout_entry")).length, `${label} 의 결제 진입 요소 수`).toBe(0);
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
}

describe("유료 안내 자리 위치", () => {
  it("TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다", async () => {
    await headChecks();
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");

    expect(isPaidSaleOpen("en"), "영어 유료 판매 열림").toBe(false);

    // en: 두 문맥 × 세 구매 상태(사지 않음, 결제 확인 전 행만, 환불된 행만)에서 유료 안내 자리가 요소째 없다
    for (const { label, context } of contextsFor(resultId)) {
      for (const state of ["none", "unconfirmed", "refunded"] as const) {
        const html = await renderHtml("en", resultId, state, context);
        const { document, close } = parseHtml(html);
        expectNoPaidSlot(document, `en ${label} ${state}`);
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

    // ko: 두 문맥에서 골든과 같은 결제 진입이 운세 요약 바로 뒤 자리 안에 하나 있다
    for (const locale of ["ko"] as const) {
      const golden = parseHtml(unpurchasedGolden());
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

        const entries = findAllByKey(slot, uxKey("01.paid_checkout_entry"));
        expect(entries.length, `${locale} ${label} 의 결제 진입 요소 수`).toBe(1);
        const entry = found(entries[0], "paid_checkout_entry");
        expect(isHidden(entry), `${locale} ${label} 결제 진입 숨김`).toBe(false);
        // 결제 진입은 페이지 전체에 하나이고 자리 밖에는 없다
        expect(findAllByKey(document, uxKey("01.paid_checkout_entry")).length, `${locale} ${label} 페이지의 결제 진입 요소 수`).toBe(1);

        expect(squash(slot.textContent), `${locale} ${label} 유료 상품 안내 글`).toBe(squash(golden.document.body.textContent));

        const goldenEntry = entry.tagName === "FORM" || entry.closest("form") !== null
          ? golden.document.querySelector("form")
          : golden.document.querySelector(`a[href]`);
        expect(goldenEntry, `${locale} ${label} 골든의 같은 진입 요소`).not.toBeNull();
        const got = entryTargets(entry, resultId);
        const want = goldenEntry === null ? [] : entryTargets(goldenEntry, "__none__");
        expect(got, `${locale} ${label} 진입 요소 값`).toEqual(want);
        close();
      }
      golden.close();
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
        expect(findAllByKey(locked.document, uxKey("01.paid_checkout_entry")).length, `${label} 열기 전 페이지의 결제 진입 요소 수`).toBe(0);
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
        expect(findAllByKey(opened.document, uxKey("01.paid_checkout_entry")).length, `${label} 연 구매 페이지의 결제 진입 요소 수`).toBe(0);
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
