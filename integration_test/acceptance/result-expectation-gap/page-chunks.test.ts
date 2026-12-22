// @vitest-environment node
/**
 * 처음 렌더에서 접힘 밖 덩어리가 열여섯 경우 모두 5개 이하인지 센다(TC-035).
 * 경우는 `R_OPEN` 의 열두 경우(구매 상태 셋 x 로캘 둘 x 문맥 둘)와 `R_OPEN` 출생 시각 없음 변형 두 경우(사지 않음 x ko x 문맥 둘),
 * `R_TWO_SECTIONS` 두 경우(사지 않음 x ko x 문맥 둘)다.
 *
 * 덩어리 수는 (1) 결과 본문 직계 자식 중 덩어리 Key 요소 수, (2) 직계 자식 중 덩어리 Key 와 구획 목록 밖의 요소 수,
 * (3) 결과 본문 밖에 보이는 본문 덩어리 묶음 수, (4) 자신과 조상에 hidden 이 없는 `02.section_body` 수의 합이다.
 * result-expectation-gap-2 ADR-0054 2.4 뒤로 합계는 (1)·(2)·(4) 만 센다(`countFoldedOutChunks`). (3) 은 계산해 기록만 남긴다.
 * (3) 은 `countOutsideChunks` 하나가 센다. main 안에서 결과 본문의 조상도 자손도 아니고 숨은 조상이 없으며
 * 글이 모두 a·button·label 안에 있지 않은 p·li·blockquote·article 을 모아 그 요소가 든 덩어리 단위로 묶는다.
 * 단위는 `chunkUnitOf` 가 고른다. 폭 1024 이상 배치의 틀(`data-result-part`)이 있으면 header·page_end 요소 각각과
 * body 요소 안 결과 본문의 형제 각각이고 틀이 없거나 그 밖 영역이면 main 직계 자식(결과 본문을 담은 직계 자식이면 그 안의 결과 본문 형제)이다.
 * 조작 요소 바로 뒤에 붙은 한 줄 `p` 는 그 조작에 딸린 안내로 보고 세지 않는다(Q-result-expectation-gap-39 답).
 * 접힌 구획의 제목은 세지 않는다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import { countFoldedOutChunks } from "@/test-support/folded-out-chunks";
import type { ReadingSection, ResultReading } from "@/server/result-view/result-reading-source";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  CHUNK_KEYS_WITH_TIMING,
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  loadRepresentatives,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext, otherBrowserContexts } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";
import { LAYOUT_EN, LAYOUT_KO, uxKey } from "./support/copy";
import { findAllByKey, isHidden, parseHtml } from "./support/html-reading";
import { createReadingSource, loadReadings, resetReadingVariants, useReadingSource, withReading } from "./support/reading-fixture";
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

afterEach(resetRenderContext);
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const LOCALES: readonly AppLocale[] = ["ko", "en"];
const STATES: readonly { name: string; state: PurchaseState }[] = [
  { name: "사지 않음", state: "none" },
  { name: "열기 전", state: "before-open" },
  { name: "연 구매", state: "opened" },
];
const CONTEXT_KINDS: readonly { name: string; isCreator: boolean }[] = [
  { name: "창작자", isCreator: true },
  { name: "다른 브라우저(가)", isCreator: false },
];
const MAX_CHUNKS = 5;

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

/**
 * 결과 본문 밖 글 요소가 속한 덩어리 단위를 고른다(TC-035 (3), 폭 1024 이상 배치의 틀 UXDR-0043).
 * `data-result-part` 요소가 있는 영역은 `header`·`page_end` 요소 각각과 `body` 요소 안에서 결과 본문의 형제인 직계 자식 각각을 단위로 센다.
 * 그 요소 밖 영역과 틀이 없는 지금 판은 main 직계 자식 각각을 단위로 센다.
 * 결과 본문을 담은 직계 자식이면 그 안에서 결과 본문의 형제를 단위로 센다.
 */
function chunkUnitOf(element: Element, main: Element, body: Element | null): Element {
  const part = element.closest("[data-result-part]");
  if (part !== null && main.contains(part)) {
    if (part.getAttribute("data-result-part") !== "body") return part;
    let unit: Element = element;
    while (unit.parentElement !== null && unit.parentElement !== part && !unit.parentElement.contains(body)) unit = unit.parentElement;
    return unit;
  }
  let unit: Element = element;
  while (unit.parentElement !== null && unit.parentElement !== main && !unit.parentElement.contains(body)) unit = unit.parentElement;
  return unit;
}

/** 그 요소와 자손에 a·button·label 밖에 놓인 글 조각이 하나라도 있으면 참이다. */
function textOutsideControls(element: Element): boolean {
  return Array.from(element.querySelectorAll("*"))
    .concat(element)
    .some((node) =>
      Array.from(node.childNodes).some(
        (child) => child.nodeType === 3 && (child.textContent ?? "").trim() !== "" && node.closest("a, button, label") === null,
      ),
    );
}

/** 조작 요소다. `a`·`button` 이거나 `a`·`button` 을 하나 이상 담고 글이 모두 `a`·`button`·`label` 안에 있는 요소다. */
function isControl(element: Element): boolean {
  const tag = element.tagName.toLowerCase();
  if (tag === "a" || tag === "button") return true;
  return element.querySelector("a, button") !== null && !textOutsideControls(element);
}

/** 딸린 안내다. (ㄱ) 자손에 br·p·li 가 없는 `p` 이고 (ㄴ) 바로 앞 요소 형제가 조작 요소다. */
function isAttachedNote(element: Element): boolean {
  if (element.tagName.toLowerCase() !== "p" || element.querySelector("br, p, li") !== null) return false;
  const previous = element.previousElementSibling;
  return previous !== null && isControl(previous);
}

type OutsideChunks = { units: number; excluded: readonly Element[] };

/**
 * DOM 뿌리 하나를 받아 TC-035 (3) 의 묶음 수와 딸린 안내로 뺀 요소 목록을 낸다.
 * 결과 본문(`01.result_body`)이 없으면(마크업 대조) main 안 모든 글 요소를 본다.
 */
function countOutsideChunks(root: ParentNode): OutsideChunks {
  const main = found(root.querySelector("main"), "main");
  const body = root.querySelector(`[data-ux-key="${uxKey("01.result_body")}"]`);
  const units = new Set<Element>();
  const excluded: Element[] = [];
  for (const element of Array.from(main.querySelectorAll("p, li, blockquote, article"))) {
    if (body !== null && (body.contains(element) || element.contains(body))) continue;
    if (isHidden(element) || !textOutsideControls(element)) continue;
    if (isAttachedNote(element)) {
      excluded.push(element);
      continue;
    }
    units.add(chunkUnitOf(element, main, body));
  }
  return { units: units.size, excluded };
}

/** 마크업 대조 넷(TC-035 대조 (a)~(d)). `main` 안 `data-result-part="page_end"` 요소 하나에 넣는다. */
const MARKUP_CHECKS: readonly { name: string; inner: string; units: number; excluded: number }[] = [
  { name: "(a) button 과 바로 뒤 p 하나", inner: "<button>궁합 보기</button><p>한 줄 안내</p>", units: 0, excluded: 1 },
  { name: "(b) p 하나만", inner: "<p>본문 문단</p>", units: 1, excluded: 0 },
  { name: "(c) button 과 그 뒤 p 둘", inner: "<button>궁합 보기</button><p>한 줄 안내</p><p>둘째 문단</p>", units: 1, excluded: 1 },
  { name: "(d) button 과 바로 뒤 br 이 든 p 하나", inner: "<button>궁합 보기</button><p>첫 줄<br>둘째 줄</p>", units: 1, excluded: 0 },
];

/** 문장이 1개 이상인 문장 구획이거나 custom 구획이면 참이다(처음 펼침 픽스처 (ㄷ)). */
function isCountedSection(section: ResultReading["sections"][number]): boolean {
  return section.kind === "custom" || section.sentences.length >= 1;
}

/**
 * 처음 펼침 픽스처 `R_OPEN` 을 고른다(테스트 계획 1절). `READINGS` 를 `R_MAIN` 부터 목록 순서로 훑어
 * (ㄱ) 반응 항목 3개 이상 (ㄴ) 특징 문장 수가 반응 항목 수보다 많거나 `others` 가 1개 이상 (ㄷ) 성격 설명을 뺀 구획 3개 이상을
 * 모두 채우는 첫 결과다. 없으면 null 이다.
 */
async function pickOpenFixture(mainId: string): Promise<string | null> {
  const { pickReactionItems } = await import("@/server/result-view/reaction-items");
  const entries = await loadReadings(["ko"]);
  const start = entries.findIndex((entry) => entry.id === mainId);
  if (start < 0) return null;
  const hit = entries.slice(start).find((entry) => {
    const reading = entry.readings.ko;
    if (reading === undefined) return false;
    const items = pickReactionItems(reading.personality.features).length;
    const personalityStays = reading.personality.features.length > items || reading.personality.others.length >= 1;
    return items >= 3 && personalityStays && reading.sections.filter(isCountedSection).length >= 3;
  });
  return hit?.id ?? null;
}

/** `R_TWO_SECTIONS` 변형: `sections` 를 문장이 1개 이상인 문장 구획 앞 하나만 남긴다(구획 목록 2개). */
function twoSectionsPatch(base: ResultReading): Partial<ResultReading> {
  const first = base.sections.filter((section): section is ReadingSection => section.kind === "sentences" && section.sentences.length >= 1);
  return { sections: first.slice(0, 1) };
}

describe("접힘 밖 덩어리 수", () => {
  it("TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다", async () => {
    await headChecks();
    const { RESULT_BODY_CHUNK_ELEMENTS } = await import("@/components/result-layout/ux-key");
    const chunkKeys: readonly string[] = RESULT_BODY_CHUNK_ELEMENTS;
    // 다섯 이름: 이 에픽 넷과 ADR-0027 2.3 이 더한 시기 특징 덩어리
    expect([...chunkKeys].sort(), "덩어리 Key 다섯 이름").toEqual([...CHUNK_KEYS_WITH_TIMING].sort());
    // 딸린 안내 조건이 본문을 삼키지 않는지 보는 마크업 대조 넷. 렌더 경우와 같은 함수로 센다.
    for (const check of MARKUP_CHECKS) {
      const { document, close } = parseHtml(`<main><div data-result-part="page_end">${check.inner}</div></main>`);
      const counted = countOutsideChunks(document);
      expect({ units: counted.units, excluded: counted.excluded.length }, `마크업 대조 ${check.name}`).toEqual({
        units: check.units,
        excluded: check.excluded,
      });
      close();
    }

    const { R_MAIN } = await loadRepresentatives();
    const openId = await pickOpenFixture(found(R_MAIN, "R_MAIN"));
    // 처음 펼침 픽스처를 채우는 결과가 없으면 조건을 풀지 않고 red 로 둔다(테스트 계획 1절)
    const resultId = found(openId, "R_OPEN");
    let openedSlotLines = 0;
    type Counts = { chunks: number; strays: number; outside: number; openBodies: number };
    const normal = new Map<string, Counts>();

    /**
     * 한 경우를 새 저장소로 렌더해 덩어리 수를 세고 기준값과 견준다. 던지면 assertion 실패다.
     * wantOpen 은 (4) 의 기대값이다. `R_OPEN` 과 그 출생 시각 없음 변형은 1, `R_TWO_SECTIONS` 는 0 이다.
     */
    async function runCase(
      locale: AppLocale,
      state: PurchaseState,
      id: string,
      contextName: string,
      isCreator: boolean,
      label: string,
      wantOpen: 0 | 1,
    ): Promise<Counts> {
      const context = isCreator ? creatorContext(id) : (otherBrowserContexts(id)[0] as BrowserContext);
      useStore(purchaseStoreFor(state, id));
      useReactionStore(createMemoryReactionStore());
      useReadingSource(createReadingSource({}));
      useRenderContext(context, id);
      const rendered = await settle(() => renderResultHtml(locale, id));
      expect(rendered.ok, rendered.ok ? "" : `${label} 렌더: ${describeError(rendered.error)}`).toBe(true);
      const { document, close } = parseHtml(rendered.ok ? rendered.value : "");

      const bodies = findAllByKey(document, uxKey("01.result_body"));
      expect(bodies.length, `${label} 의 01.result_body 수`).toBe(1);
      const body = found(bodies[0], "result_body");
      const children = Array.from(body.children);
      const keyOf = (element: Element) => element.getAttribute("data-ux-key") ?? "";

      const chunks = children.filter((child) => chunkKeys.includes(keyOf(child))).length;
      const strays = children.filter((child) => !chunkKeys.includes(keyOf(child)) && keyOf(child) !== uxKey("02.section_list")).length;
      // (3) 결과 본문 밖 본문 덩어리. 조작 요소 안 글만 있는 요소와 조작 요소에 딸린 한 줄 안내는 세지 않는다
      const { units: outside, excluded } = countOutsideChunks(document);
      for (const note of excluded) console.log(`딸린 안내(세지 않음): ${(note.textContent ?? "").trim()}`);
      expect(excluded.length, `${label} 딸린 안내로 뺀 요소 수`).toBeLessThanOrEqual(1);
      // (4) 자신과 조상에 hidden 이 없는(처음 렌더에서 펼친) 구획 본문. 문장 수와 상관없이 구획마다 하나로 센다
      const openSectionBodies = findAllByKey(document, uxKey("02.section_body")).filter((element) => !isHidden(element));
      const openBodies = openSectionBodies.length;
      // (3) 다시 쓰기(result-expectation-gap-2 ADR-0054 2.4): 접힘 밖 덩어리 수는 결과 본문 안만 센다.
      // 결과 본문 밖(서비스 이름 줄·제목·다음 행동·지우기)은 세지 않고 시험 도움 `countFoldedOutChunks` 가 센 값을 쓴다.
      // 옛 판은 결과 본문 밖 묶음 수(outside)를 더했다. outside 는 기록으로만 남긴다.
      const folded = countFoldedOutChunks(document);
      expect(folded.length, `${label} countFoldedOutChunks 수가 직계 자식·펼친 구획 본문 합과 같은지`).toBe(chunks + strays + openBodies);
      const total = folded.length;
      console.log(`접힘 밖 덩어리: ${total} (결과 본문 밖 묶음 ${outside}, 세지 않음) (${label})`);
      // 두 문맥 모두 4(창작자는 반응 묶음, 다른 브라우저는 시기 특징 덩어리). 판매가 닫힌 영어 화면의 사지 않은 결과만 자리가 없어 3이다.
      const want = locale === "en" && state === "none" ? 3 : 4;
      expect(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
      expect(chunks, `${label} 덩어리 Key 직계 자식 수`).toBe(want);
      expect(strays, `${label} 덩어리·구획 목록 밖 직계 자식 수`).toBe(0);
      // 펼칠 수 있는 구획은 성격 설명 하나다(AC-result-expectation-gap-003). 2 이상이면 n 과 상관없이 red 다
      expect(openBodies, `${label} 펼친 02.section_body 수`).toBe(wantOpen);
      if (wantOpen === 1) {
        const openBody = found(openSectionBodies[0], `${label} 펼친 구획 본문`);
        const toggle = findAllByKey(document, uxKey("02.section_toggle")).find(
          (element) => openBody.id !== "" && element.getAttribute("aria-controls") === openBody.id,
        );
        const personalityTitle = locale === "en" ? LAYOUT_EN.personalityTitle : LAYOUT_KO.personalityTitle;
        expect(toggle?.textContent, `${label} 펼친 구획의 제목`).toBe(personalityTitle);
      } else {
        // 0 을 기대하는 갈래는 `R_TWO_SECTIONS` 뿐이다. 픽스처 정의대로 구획 목록이 2개인지 먼저 본다
        expect(findAllByKey(document, uxKey("02.section_toggle")).length, `${label} 의 02.section_toggle 수`).toBe(2);
      }
      expect(total, `${label} 접힘 밖 덩어리 수`).toBeLessThanOrEqual(MAX_CHUNKS);

      if (state === "opened" && isCreator && locale === "ko" && contextName === "창작자") {
        const slot = found(findAllByKey(document, uxKey("01.paid_slot"))[0], "paid_slot");
        openedSlotLines = slot.querySelectorAll("li, p").length;
      }
      close();
      return { chunks, strays, outside, openBodies };
    }

    for (const locale of LOCALES) {
      for (const { name: stateName, state } of STATES) {
        for (const { name: contextName, isCreator } of CONTEXT_KINDS) {
          const counts = await runCase(locale, state, resultId, contextName, isCreator, `${stateName} ${locale} ${contextName}`, 1);
          normal.set(`${locale}|${state}|${contextName}`, counts);
        }
      }
    }

    const unknownId = withReading(resultId, { birthTimeKnown: false });
    const twoSectionsId = withReading(resultId, twoSectionsPatch);
    try {
      // 출생 시각을 모르는 읽기: 같은 문맥의 `R_OPEN` 사지 않음 ko 경우와 네 수가 같아야 한다
      for (const { name: contextName, isCreator } of CONTEXT_KINDS) {
        const label = `사지 않음 ko ${contextName} 출생 시각 없음`;
        const counts = await runCase("ko", "none", unknownId, contextName, isCreator, label, 1);
        expect(counts, `${label} 덩어리 수 네 가지`).toEqual(normal.get(`ko|none|${contextName}`));
      }
      // 모두 접힌 채 여는 갈래: 구획 목록 2개(성격 설명과 문장 구획 하나)라 펼친 구획이 없다
      for (const { name: contextName, isCreator } of CONTEXT_KINDS) {
        const label = `사지 않음 ko ${contextName} R_TWO_SECTIONS`;
        await runCase("ko", "none", twoSectionsId, contextName, isCreator, label, 0);
      }
    } finally {
      resetReadingVariants();
    }
    expect(openedSlotLines, "연 구매 유료 안내 자리 안 li·p 수(세는 법 대조)").toBeGreaterThanOrEqual(1);
  }, 300_000);
});
