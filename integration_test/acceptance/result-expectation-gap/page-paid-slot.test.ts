// @vitest-environment node
/**
 * 유료 안내 자리의 위치(TC-006)와 열기 전 본문 누출(TC-007)을 서버 렌더 HTML 로 본다.
 *
 * TC-006 은 사지 않음 상태의 골든 조각(test/acceptance/result-expectation-gap/__golden__)과 결제 진입 요소를 견준다.
 * 골든은 Key 속성이 없던 때 뽑았으므로 진입 요소는 태그로 찾는다(폼이면 form, 링크면 a).
 * 결제 진입 마크업에는 결과 id 가 없다. 결과 id 는 진입을 눌렀을 때 서버 액션에 닿는 값으로 본다(「진입을 누른 결과」).
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  loadRepresentatives,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext, otherBrowserContexts } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";
import { uxKey } from "./support/copy";
import { findAllByKey, isHidden, parseHtml } from "./support/html-reading";
import { LUCK_DEEP_AMOUNT } from "./ops-conversion-rows";
import { findEntryProps, pressEntry } from "./support/entry-click";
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
 * 유료 안내 자리·결제 진입·열기 Key 요소가 0개이고 [data-empty] 요소가 0개이며 운세 요약 바로 다음이 유형 블록이다.
 */
function expectNoPaidSlot(document: Document, label: string): void {
  expect.soft(findAllByKey(document, uxKey("01.paid_slot")).length, `${label} 의 01.paid_slot 요소 수`).toBe(0);
  expect.soft(findAllByKey(document, uxKey("01.paid_checkout_entry")).length, `${label} 의 결제 진입 요소 수`).toBe(0);
  expect.soft(document.querySelectorAll('[data-ux-key^="ux.open_to_unlock.01."]').length, `${label} 페이지의 ux.open_to_unlock.01.* 요소 수`).toBe(0);
  expect.soft(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
  const summaries = findAllByKey(document, uxKey("01.fortune_summary"));
  expect.soft(summaries.length, `${label} 의 01.fortune_summary 수`).toBe(1);
  expect.soft(summaries[0]?.nextElementSibling?.getAttribute("data-ux-key"), `${label} 운세 요약의 다음 형제 Key`).toBe(uxKey("01.type_block"));
}

describe("유료 안내 자리 위치", () => {
  it("TC-result-expectation-gap-006 사지 않은 결과에서 운세 요약 바로 뒤 접힘 밖에 유료 안내와 결제 화면 진입이 있다", async () => {
    await headChecks();
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");

    expect(isPaidSaleOpen("en"), "영어 유료 판매 열림").toBe(false);

    for (const { label, context } of contextsFor(resultId)) {
      for (const state of ["none", "unconfirmed", "refunded"] as const) {
        const html = await renderHtml("en", resultId, state, context);
        const { document, close } = parseHtml(html);
        expectNoPaidSlot(document, `en ${label} ${state}`);
        close();
      }
    }

    // 진입을 누른 결과: 결과 id 는 렌더 트리의 진입 컴포넌트 prop(targetId·action)에서 얻고 시험이 손으로 넣지 않는다.
    // 구매 행 단언 셋은 epic root 에서 결제창 단계라 행이 0건이어서 실패한다. 사람 판단을 기다리는 사안이라 약하게 바꾸지 않는다.
    const { R_SECOND } = await loadRepresentatives();
    const pressTargets = [
      { name: "R_MAIN", id: resultId },
      { name: "R_SECOND", id: found(R_SECOND, "R_SECOND") },
    ];
    for (const { name, id } of pressTargets) {
      const label = `진입을 누른 결과 ${name}`;
      const context = creatorContext(id);
      const store = purchaseStoreFor("none", id);
      useStore(store);
      useReactionStore(createMemoryReactionStore());
      useReadingSource(createReadingSource({}));
      useRenderContext(context, id);
      const { resultPageElement } = await import("@/components/result-layout/result-page-element");
      const tree = await settle(() => resultPageElement("ko", id));
      expect.soft(tree.ok, tree.ok ? "" : `${label} 렌더 트리: ${describeError(tree.error)}`).toBe(true);
      const entry = tree.ok ? findEntryProps(tree.value) : null;
      expect.soft(entry, `${label} 렌더 트리의 진입 컴포넌트(action 함수와 targetId 문자열 prop)`).not.toBeNull();
      if (entry !== null) {
        expect.soft(entry.targetId, `${label} 진입 prop 의 targetId`).toBe(id);
        const { submitted, settled } = await pressEntry("ko", entry);
        console.log(`${label} 제출 칸 ${JSON.stringify(submitted)} 결과 ${JSON.stringify(settled.ok ? settled.value : describeError(settled.error))}`);
        expect.soft(settled.ok, settled.ok ? "" : `${label} 액션 던짐: ${describeError(settled.error)}`).toBe(true);
        const returned = settled.ok && typeof settled.value === "object" && settled.value !== null ? (settled.value as Record<string, unknown>) : {};
        expect.soft(returned.error, `${label} 반환의 error`).toBeUndefined();
        expect.soft(returned.checkout, `${label} 반환의 checkout(결제창 값)`).toBeDefined();
        // 관측 보조: 테스트 계획 단언을 대신하지 않고 결제창 값에 결과 id 가 실렸는지만 덧붙여 본다.
        expect.soft(JSON.stringify(returned.checkout ?? null), `${label} 결제창 값에 든 결과 id`).toContain(id);
        const rows = store.all();
        console.log(`${label} 저장소 행 ${JSON.stringify(rows.map((row) => ({ product: row.product, subjectId: row.subjectId })))}`);
        expect.soft(rows.length, `${label} 구매 저장소 행 수`).toBe(1);
        expect.soft(rows[0]?.product, `${label} 구매 행 상품`).toBe("luck-deep");
        expect.soft(rows[0]?.subjectId, `${label} 구매 행 subjectId(target_id)`).toBe(id);
      }
      const payHtml = parseHtml(await renderHtml("ko", id, "none", context));
      const pay = payHtml.document.querySelector(`[data-ux-key="ux.open_to_unlock.04.pay_button"]`);
      expect.soft(pay, `${label} 같은 결과 페이지의 결제 버튼 Key 요소`).not.toBeNull();
      expect.soft(pay?.closest("form") ?? null, `${label} 결제 버튼이 든 결제 진입 폼`).not.toBeNull();
      payHtml.close();
    }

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

        const entries = findAllByKey(slot, uxKey("01.paid_checkout_entry"));
        expect(entries.length, `${locale} ${label} 의 결제 진입 요소 수`).toBe(1);
        const entry = found(entries[0], "paid_checkout_entry");
        expect(isHidden(entry), `${locale} ${label} 결제 진입 숨김`).toBe(false);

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
      return found(slots[0], "paid_slot");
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
          expect.soft(findAllByKey(locked.document, uxKey("01.paid_checkout_entry")).length, `${label} 열기 전 페이지의 결제 진입 요소 수`).toBe(0);
        }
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
