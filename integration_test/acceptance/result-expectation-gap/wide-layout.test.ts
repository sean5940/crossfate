// @vitest-environment node
/**
 * 폭 1024 이상 배치(UXDR-0043)의 마크업 계약을 서버 렌더 문자열로 본다(TC-036).
 *
 * 칸 폭·위치는 재지 않는다. 그것은 개발용 스크립트 `wide-layout-check.ts` 와 S5 화면 실측 몫이다.
 * 이 파일이 보는 것은 셋이다.
 * (가) 구매 상태 하나에서 두 단·한 단을 정하는 순수 함수(`paidSlotStateOf`·`resultBodyLayout`).
 * (나) 결과 페이지 서버 렌더의 `data-result-layout`·`data-result-part`·직계 자식·클래스 토큰.
 * (다) `ResultPageFrame` 틀 렌더.
 *
 * 한 `it` 안에서 경우마다 `expect.soft` 로 단언해 앞 경우가 틀려도 뒤 경우까지 돈다. 경우 이름은 모든 메시지에 싣는다.
 * 폭 390·1280 렌더는 `vi.stubGlobal` 로 `innerWidth`·`matchMedia` 만 바꾸고 렌더마다 되돌린다(ADR-0020 7절).
 * 영어 문맥은 이 에픽 지원 모듈의 `@/i18n/config` 대체로 켠다. 환경 값 대입은 쓰지 않는다.
 *
 * 순서 줄(첫 요소 자식·운세 요약과 유료 안내 자리의 이웃)은 기대 순서를 다시 적지 않고 `RESULT_BODY_CHILD_ORDER` 에서 읽는다
 * (AC-result-expectation-gap-2-001, ADR-0054 2.6). 그 렌더에 없는 유료 안내 자리는 상수 목록에서 걸러 낸다. page-order TC-001 이 같은 규칙을 쓴다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { RESULT_LAYOUT_UX_KEY } from "@/components/result-layout/ux-key-2";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import { RESULT_BODY_CHILD_ORDER } from "@/server/result-view/assemble";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { React, ReactDOMServer } from "../open-to-unlock/support/web-modules";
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
import { createReadingSource, useReadingSource } from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";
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

afterEach(() => {
  vi.unstubAllGlobals();
  resetRenderContext();
});
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

type Layout = "split" | "single";

const LOCALES: readonly AppLocale[] = ["ko", "en"];
const STATES: readonly { name: string; state: PurchaseState }[] = [
  { name: "사지 않음", state: "none" },
  { name: "결제 확인 전 행만", state: "unconfirmed" },
  { name: "환불 시각이 있는 행만", state: "refunded" },
  { name: "열기 전", state: "before-open" },
  { name: "연 구매", state: "opened" },
];
const CONTEXT_KINDS: readonly { name: string; isCreator: boolean }[] = [
  { name: "창작자", isCreator: true },
  { name: "다른 브라우저(가)", isCreator: false },
];
const WIDTHS: readonly number[] = [390, 1280];
const VIEW_KINDS = ["unchanged", "unconfirmed", "pre_open", "opened", "future_kind"] as const;

/** 판매가 닫힌 영어 화면에서 사지 않은 결과(결제 확인 전·환불 포함)는 유료 안내 자리가 요소째 없다(UXDR-0020). */
function slotExpected(locale: AppLocale, state: PurchaseState): boolean {
  return !(locale === "en" && (state === "none" || state === "unconfirmed" || state === "refunded"));
}

/**
 * 로캘과 구매 상태에서만 정해지는 기대 값이다. 자리 상태를 정한 뒤 판정 함수 `resultBodyLayout` 으로 계산한다
 * (result-expectation-gap-2 ADR-0054 2.6: 두 단 기대값을 시험에 다시 적지 않는다. 2.2 가 판정 값을 바꿔도 같은 뜻으로 선다).
 */
function expectedLayout(locale: AppLocale, state: PurchaseState, resultBodyLayout: (state: "offer" | "pre_open" | "opened" | null) => Layout): Layout {
  if (!slotExpected(locale, state)) return resultBodyLayout(null);
  if (state === "opened") return resultBodyLayout("opened");
  return resultBodyLayout(state === "before-open" ? "pre_open" : "offer");
}

/** 폭 값에 맞춰 `(min-width: Npx)`·`(max-width: Npx)` 만 판정하는 `matchMedia` 대역이다. */
function matchMediaFor(width: number) {
  return (query: string) => {
    const min = /min-width:\s*(\d+)px/.exec(query);
    const max = /max-width:\s*(\d+)px/.exec(query);
    const matches = (min === null || width >= Number(min[1])) && (max === null || width <= Number(max[1]));
    return {
      matches,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    };
  };
}

function tokensOf(element: Element | null | undefined): string[] {
  return (element?.getAttribute("class") ?? "").split(/\s+/).filter((token) => token !== "");
}

type CaseResult = {
  label: string;
  locale: AppLocale;
  state: PurchaseState;
  isCreator: boolean;
  want: Layout;
  actual: string | null;
  slotTokens: string[] | null;
  bodyTokens: string[];
  otherTokens: string[][];
  childKeys: string[];
};

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

describe("폭 1024 이상 배치 마크업 계약", () => {
  it("TC-result-expectation-gap-036 폭 1024 이상 배치 판정은 구매 상태 하나에서 정해지고 결과 본문의 직계 자식 수·순서는 단 수와 상관없이 같다", async () => {
    await headChecks();
    const layoutModule = await import("@/components/result-layout/layout");
    const { RESULT_BODY_CHUNK_ELEMENTS } = await import("@/components/result-layout/ux-key");
    const chunkKeys: readonly string[] = RESULT_BODY_CHUNK_ELEMENTS;

    // 상수
    expect(layoutModule.RESULT_WIDE_BREAKPOINT_PX, "RESULT_WIDE_BREAKPOINT_PX").toBe(1024);
    expect(layoutModule.RESULT_LAYOUT_WIDTHS, "RESULT_LAYOUT_WIDTHS").toEqual({
      frameSplit: 1000,
      frameSingle: 640,
      columnLeft: 640,
      columnRight: 320,
      columnGap: 40,
      sideMargin: 32,
    });

    // (가) 순수 함수
    const stateByKind = (shown: boolean, kind: (typeof VIEW_KINDS)[number]) => {
      if (!shown) return null;
      if (kind === "opened") return "opened";
      if (kind === "pre_open") return "pre_open";
      return "offer";
    };
    // 상태별 두 단·한 단 값은 판정 함수에서 읽는다(ADR-0054 2.6). 여기서 보는 것은 판정이 구매 상태 하나에서 정해지는지다.
    const layoutByState = {
      offer: layoutModule.resultBodyLayout("offer"),
      pre_open: layoutModule.resultBodyLayout("pre_open"),
      opened: layoutModule.resultBodyLayout("opened"),
    } as const;
    for (const shown of [true, false]) {
      for (const kind of VIEW_KINDS) {
        const label = `(가) paidSlotShown=${shown} viewKind=${kind}`;
        const wantState = stateByKind(shown, kind);
        const gotState = layoutModule.paidSlotStateOf({ paidSlotShown: shown, viewKind: kind as never });
        expect.soft(gotState, `${label} 의 paidSlotStateOf`).toBe(wantState);
        expect.soft(layoutModule.resultBodyLayout(gotState), `${label} 의 resultBodyLayout(반환값)`).toBe(
          gotState === null ? "single" : layoutByState[gotState],
        );
      }
    }
    for (const state of ["offer", "pre_open", "opened", null] as const) {
      expect.soft(layoutModule.resultBodyLayout(state), `(가) resultBodyLayout(${String(state)})`).toBe(
        state === null ? "single" : layoutByState[state],
      );
    }

    // (나) 결과 페이지 서버 렌더
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    const results: CaseResult[] = [];

    for (const locale of LOCALES) {
      for (const { name: stateName, state } of STATES) {
        for (const { name: contextName, isCreator } of CONTEXT_KINDS) {
          const label = `(나) ${stateName} ${locale} ${contextName}`;
          const context: BrowserContext = isCreator ? creatorContext(resultId) : (otherBrowserContexts(resultId)[0] as BrowserContext);
          const seed = () => {
            useStore(purchaseStoreFor(state, resultId));
            useReactionStore(createMemoryReactionStore());
            useReadingSource(createReadingSource({}));
            useRenderContext(context, resultId);
          };
          seed();
          const plain = await settle(() => renderResultHtml(locale, resultId));
          expect.soft(plain.ok, plain.ok ? "" : `${label} 렌더: ${describeError(plain.error)}`).toBe(true);
          if (!plain.ok) continue;

          // 판정에 화면 폭을 쓰지 않는다
          for (const width of WIDTHS) {
            seed();
            vi.stubGlobal("innerWidth", width);
            vi.stubGlobal("matchMedia", matchMediaFor(width));
            const stubbed = await settle(() => renderResultHtml(locale, resultId));
            vi.unstubAllGlobals();
            expect.soft(stubbed.ok, stubbed.ok ? "" : `${label} 폭 ${width} 렌더: ${describeError(stubbed.error)}`).toBe(true);
            if (stubbed.ok) expect.soft(stubbed.value === plain.value, `${label} 폭 ${width} 값을 건 렌더와 건 것 없는 렌더의 HTML 이 글자 그대로 같은지`).toBe(true);
          }

          const { document, close } = parseHtml(plain.value);
          const want = expectedLayout(locale, state, layoutModule.resultBodyLayout);
          const hasSlot = slotExpected(locale, state);

          const layoutElements = Array.from(document.querySelectorAll("[data-result-layout]"));
          const bodies = findAllByKey(document, uxKey("01.result_body"));
          expect.soft(bodies.length, `${label} 의 01.result_body 수`).toBe(1);
          const body = bodies[0] ?? null;
          expect.soft(layoutElements.length, `${label} 의 data-result-layout 요소 수`).toBe(2);
          expect.soft(body !== null && layoutElements.includes(body), `${label} 의 data-result-layout 요소 가운데 01.result_body 가 있는지`).toBe(true);
          const frameRoot = layoutElements.find((element) => element !== body) ?? null;
          expect.soft(frameRoot !== null && body !== null && frameRoot.contains(body), `${label} 틀 뿌리가 01.result_body 를 담는지`).toBe(true);
          expect.soft(body?.getAttribute("data-result-layout") ?? null, `${label} 01.result_body 의 data-result-layout`).toBe(want);
          expect.soft(frameRoot?.getAttribute("data-result-layout") ?? null, `${label} 틀 뿌리의 data-result-layout`).toBe(want);

          const parts = Array.from(document.querySelectorAll("[data-result-part]"));
          expect.soft(parts.map((part) => part.getAttribute("data-result-part")), `${label} 의 data-result-part 값 차례`).toEqual(["header", "body", "page_end"]);
          expect.soft(parts.map((part) => part.tagName), `${label} 의 data-result-part 요소 태그`).toEqual(["DIV", "DIV", "DIV"]);
          expect.soft(frameRoot !== null && parts.every((part) => frameRoot.contains(part)), `${label} 의 data-result-part 셋이 틀 뿌리 안에 있는지`).toBe(true);
          const bodyPart = parts[1] ?? null;
          expect.soft(bodyPart !== null && body !== null && bodyPart.contains(body), `${label} 의 body 요소가 01.result_body 를 담는지`).toBe(true);
          // 틀 뿌리에는 에픽 result-expectation-gap-2 의 배치 틀 Key 하나만 붙을 수 있다(ADR-0054 2.3). 그 밖의 ux. Key 는 없어야 한다.
          const keyedFrameElements = [frameRoot, ...parts].filter((element) => {
            const key = element?.getAttribute("data-ux-key") ?? "";
            return key.startsWith("ux.") && !(element === frameRoot && key === RESULT_LAYOUT_UX_KEY);
          });
          expect.soft(keyedFrameElements.length, `${label} 틀 뿌리와 data-result-part 요소 가운데 배치 틀 Key 밖 ux. Key 를 단 것의 수`).toBe(0);

          // 직계 자식: 수·순서·Key
          const children = body === null ? [] : Array.from(body.children);
          const keys = children.map((child) => child.getAttribute("data-ux-key") ?? "");
          expect.soft(keys.filter((key) => key === "").length, `${label} data-ux-key 없는 직계 자식 수`).toBe(0);
          expect.soft(keys.filter((key, index) => keys.indexOf(key) !== index), `${label} 두 번 이상 나온 직계 자식 Key`).toEqual([]);
          // 순서 줄의 기대값은 상수 목록에서 그 렌더에 없는 유료 안내 자리를 걸러 낸 차례다(ADR-0054 2.6).
          const expectedOrder = (RESULT_BODY_CHILD_ORDER as readonly string[]).filter((key) => hasSlot || key !== uxKey("01.paid_slot"));
          const keyOf = (element: Element | null | undefined) => element?.getAttribute("data-ux-key") ?? null;
          expect.soft(keyOf(body?.firstElementChild), `${label} 결과 본문 첫 요소 자식 Key`).toBe(expectedOrder[0] ?? null);
          const summaries = findAllByKey(document, uxKey("01.fortune_summary"));
          expect.soft(summaries.length, `${label} 의 01.fortune_summary 수`).toBe(1);
          const summary = summaries[0] ?? null;
          const summaryAt = expectedOrder.indexOf(uxKey("01.fortune_summary"));
          expect.soft(summaryAt, `${label} 상수 안 운세 요약 자리`).toBeGreaterThanOrEqual(0);
          expect.soft(keyOf(summary?.previousElementSibling), `${label} 운세 요약의 앞 요소 형제 Key`).toBe(expectedOrder[summaryAt - 1] ?? null);
          const slots = findAllByKey(document, uxKey("01.paid_slot"));
          expect.soft(slots.length, `${label} 의 01.paid_slot 수`).toBe(hasSlot ? 1 : 0);
          const slot = slots[0] ?? null;
          if (hasSlot && slot !== null) {
            const slotAt = expectedOrder.indexOf(uxKey("01.paid_slot"));
            expect.soft(keyOf(slot.previousElementSibling), `${label} 01.paid_slot 의 앞 요소 형제 Key`).toBe(expectedOrder[slotAt - 1] ?? null);
            expect.soft(isHidden(slot), `${label} 01.paid_slot 의 조상에 hidden 이 있는지`).toBe(false);
          }
          expect.soft(keys.filter((key) => chunkKeys.includes(key)).length, `${label} 덩어리 Key 직계 자식 수`).toBe(hasSlot ? 4 : 3);

          results.push({
            label,
            locale,
            state,
            isCreator,
            want,
            actual: body?.getAttribute("data-result-layout") ?? null,
            slotTokens: slot === null ? null : tokensOf(slot),
            bodyTokens: tokensOf(body),
            otherTokens: children.filter((child) => child !== slot).map((child) => tokensOf(child)),
            childKeys: keys,
          });
          close();
        }
      }
    }

    // 같은 경우의 창작자 문맥과 다른 브라우저 문맥이 같은 값이다
    for (const locale of LOCALES) {
      for (const { name: stateName, state } of STATES) {
        const pair = results.filter((result) => result.locale === locale && result.state === state);
        expect.soft(new Set(pair.map((result) => result.actual)).size, `(나) ${stateName} ${locale} 두 문맥의 data-result-layout 값 가짓수`).toBeLessThanOrEqual(1);
      }
    }

    // 직계 자식 불변: 같은 문맥의 두 단 렌더와 한 단 렌더에서 유료 안내 자리를 뺀 Key 차례가 같다.
    // 견줄 두 경우는 판정 값에서 고른다(ADR-0054 2.6). 2.2 가 연 구매도 두 단으로 바꾸면 한 단은 자리가 없는 경우만 남는다.
    const splitRef = results.find((result) => result.locale === "ko" && result.state === "none" && result.isCreator);
    const singleRef = results.find((result) => result.want === "single" && result.isCreator);
    const withoutSlot = (keys: readonly string[] | undefined) => (keys ?? []).filter((key) => key !== uxKey("01.paid_slot"));
    expect.soft(splitRef?.want, "(나) ko 창작자 사지 않음의 배치").toBe("split");
    expect.soft(singleRef, "(나) 한 단 경우(창작자)").toBeDefined();
    expect.soft(withoutSlot(splitRef?.childKeys), `(나) 두 단(${splitRef?.label}) 직계 자식 Key 차례가 한 단(${singleRef?.label})과 같은지(자리 뺌)`).toEqual(withoutSlot(singleRef?.childKeys));

    // 오른쪽 단으로 가는 요소는 01.paid_slot 하나다. 두 단 클래스는 판정 모듈 상수에서 읽는다(옛 판은 연 구매 한 단과의 토큰 차로 구했다).
    const minus = (left: readonly string[] | null | undefined, right: readonly string[] | null | undefined): string[] =>
      (left ?? []).filter((token) => !(right ?? []).includes(token));
    const right: string[] = [layoutModule.RESULT_SPLIT_SLOT_CLASS];
    const wide: string[] = [layoutModule.RESULT_SPLIT_BODY_CLASS];
    expect.soft(right.length, "(나) 01.paid_slot 에서 split 에만 더해지는 클래스 토큰 수(오른쪽 단 클래스)").toBeGreaterThan(0);
    expect.soft(wide.length, "(나) 01.result_body 에서 split 에만 더해지는 클래스 토큰 수(격자 켜짐)").toBeGreaterThan(0);
    for (const result of results) {
      if (result.actual === "split") {
        expect.soft(minus(right, result.slotTokens), `${result.label} split 의 01.paid_slot 에 없는 오른쪽 단 토큰`).toEqual([]);
        expect.soft(minus(wide, result.bodyTokens), `${result.label} split 의 01.result_body 에 없는 격자 토큰`).toEqual([]);
        const leaked = result.otherTokens.flatMap((tokens) => tokens.filter((token) => right.includes(token)));
        expect.soft(leaked, `${result.label} split 의 01.paid_slot 밖 직계 자식에 든 오른쪽 단 토큰`).toEqual([]);
      } else {
        expect.soft((result.slotTokens ?? []).filter((token) => right.includes(token) || wide.includes(token)), `${result.label} single 의 01.paid_slot 에 든 split 전용 토큰`).toEqual([]);
        expect.soft(result.bodyTokens.filter((token) => right.includes(token) || wide.includes(token)), `${result.label} single 의 01.result_body 에 든 split 전용 토큰`).toEqual([]);
      }
    }

    // (다) 틀
    const { ResultPageFrame } = await import("@/components/result-layout/ResultPageFrame");
    const h = React.createElement;
    for (const layout of ["split", "single"] as const) {
      const label = `(다) 틀 ${layout}`;
      const html = ReactDOMServer.renderToStaticMarkup(
        h(ResultPageFrame, {
          layout,
          header: h("div", { id: "arg-header" }, h("span", null, "머리글 인자")),
          children: h("div", { id: "arg-body" }, h("p", null, "본문 인자 하나"), h("p", null, "본문 인자 둘")),
          pageEnd: h("div", { id: "arg-end" }, h("button", null, "끝글 인자")),
        }),
      );
      const { document, close } = parseHtml(`<!doctype html><html><body><main>${html}</main></body></html>`);
      const root = found(document.querySelector("main"), `${label} 감싼 main`);
      const frameRoots = Array.from(root.querySelectorAll("[data-result-layout]"));
      expect.soft(frameRoots.length, `${label} 틀 뿌리 수`).toBe(1);
      expect.soft(frameRoots[0]?.getAttribute("data-result-layout") ?? null, `${label} 틀 뿌리의 data-result-layout`).toBe(layout);
      const framed = Array.from(root.querySelectorAll("[data-result-part]"));
      expect.soft(framed.map((part) => part.getAttribute("data-result-part")), `${label} 의 data-result-part 값 차례`).toEqual(["header", "body", "page_end"]);
      const texts = ["머리글 인자", "본문 인자", "끝글 인자"];
      framed.forEach((part, index) => {
        texts.forEach((text, textIndex) => {
          expect.soft((part.textContent ?? "").includes(text), `${label} ${part.getAttribute("data-result-part")} 요소가 ${text} 를 담는지`).toBe(textIndex === index);
        });
      });
      // 틀이 더하는 요소는 뿌리 하나와 data-result-part 셋뿐이다. 인자의 자손 수는 넘긴 수 그대로다(머리글 2 · 본문 3 · 끝글 2).
      expect.soft(root.querySelectorAll("*").length, `${label} 의 요소 수(뿌리 1 + data-result-part 3 + 인자 자손 7)`).toBe(11);
      expect.soft(root.querySelectorAll("#arg-header *").length, `${label} 머리글 인자 자손 수`).toBe(1);
      expect.soft(root.querySelectorAll("#arg-body *").length, `${label} 본문 인자 자손 수`).toBe(2);
      expect.soft(root.querySelectorAll("#arg-end *").length, `${label} 끝글 인자 자손 수`).toBe(1);
      close();
    }
    vi.unstubAllGlobals();
  }, 900_000);
});
