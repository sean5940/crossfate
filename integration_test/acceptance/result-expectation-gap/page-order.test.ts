// @vitest-environment node
/**
 * 결과 본문의 덩어리 순서(TC-001)와 처음 렌더의 구획 펼침 상태(TC-003)를 서버 렌더 HTML 로 본다.
 *
 * 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가) 를 모두 돈다.
 * 던질 수 있는 호출은 settle 로 감싸 assertion 실패로 끝나게 한다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import { RESULT_BODY_CHILD_ORDER } from "@/server/result-view/assemble";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  loadRepresentatives,
  RESULT_BODY_ALLOWED_CHILD_KEYS,
  TIMING_BLOCK,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext, otherBrowserContexts } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";
import { LAYOUT_EN, LAYOUT_KO, uxKey } from "./support/copy";
import { childKeys, findAllByKey, isBefore, isHidden, parseHtml, textsByKey } from "./support/html-reading";
import { createReadingSource, loadReadings, resetReadingVariants, useReadingSource, withReading } from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";
import type { PurchaseState } from "./support/store-swap";
import type { ResultReading } from "@/server/result-view/result-reading-source";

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

const LONG_TIMEOUT = 300_000;
const LOCALES: readonly AppLocale[] = ["ko", "en"];

type Cases = { label: string; locale: AppLocale; context: BrowserContext; isCreator: boolean }[];

function casesFor(resultId: string): Cases {
  const other = otherBrowserContexts(resultId)[0] as BrowserContext;
  return LOCALES.flatMap((locale) => [
    { label: `${locale} 창작자`, locale, context: creatorContext(resultId), isCreator: true },
    { label: `${locale} 다른 브라우저(가)`, locale, context: other, isCreator: false },
  ]);
}

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

/** 구매 상태(기본은 사지 않음)로 결과 페이지를 렌더해 읽는다. 렌더가 던지면 assertion 실패다. */
async function renderDoc(locale: AppLocale, resultId: string, context: BrowserContext, state: PurchaseState = "none") {
  useStore(purchaseStoreFor(state, resultId));
  useReactionStore(createMemoryReactionStore());
  useReadingSource(createReadingSource({}));
  useRenderContext(context, resultId);
  const rendered = await settle(() => renderResultHtml(locale, resultId));
  expect(rendered.ok, rendered.ok ? "" : `${locale} 렌더: ${describeError(rendered.error)}`).toBe(true);
  return parseHtml(rendered.ok ? rendered.value : "");
}

/** 원소·개수로 견주려고 사본을 정렬한다. */
function sorted(values: readonly string[]): string[] {
  return [...values].sort();
}

function firstByKey(root: ParentNode, shortKey: string): Element {
  const all = findAllByKey(root, uxKey(shortKey));
  expect(all.length, `${shortKey} 요소 수`).toBeGreaterThanOrEqual(1);
  return found(all[0], shortKey);
}

describe("결과 본문 배치", () => {
  it("TC-result-expectation-gap-001 결과 본문 첫 덩어리가 운세 요약이고 유형 이름·성격 설명은 유료 안내 자리 뒤에 온다", async () => {
    await headChecks();
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } = await import("@/server/results/selection-snapshot");
    const fixtureInput = found(
      SELECTION_FIXTURE_INPUTS.find((entry) => `r-reg-${entry.id}` === resultId),
      "R_MAIN 입력",
    );
    // 뒤 에픽(e2-e3-54-23)이 덩어리 상수에 시기 특징 덩어리를 더했으면 다른 브라우저 문맥에서 접힌 구획 목록 바로 다음에 온다(ADR-0029 2.1 의 5).
    // 결과를 만든 브라우저에는 없다. 상수를 읽어 정하므로 더하기 전과 뒤 모두 선다.
    const { RESULT_BODY_CHUNK_ELEMENTS } = await import("@/components/result-layout/ux-key");
    const timingBlockAdded = (RESULT_BODY_CHUNK_ELEMENTS as readonly string[]).includes(TIMING_BLOCK);

    for (const { label, locale, context, isCreator } of casesFor(resultId)) {
      const reading = await buildResultReading(fixtureInput.input, locale, SELECTION_REFERENCE_TIME);
      const messages = locale === "ko" ? LAYOUT_KO : LAYOUT_EN;
      const { document, close } = await renderDoc(locale, resultId, context);

      const bodies = findAllByKey(document, uxKey("01.result_body"));
      expect(bodies.length, `${label} 의 01.result_body 요소 수`).toBe(1);
      const resultBody = found(bodies[0], "result_body");
      const keys = childKeys(resultBody);
      // 직계 자식은 허용 목록 가운데 것뿐이고 같은 Key 가 둘 이상 없다.
      expect(keys.filter((key) => !RESULT_BODY_ALLOWED_CHILD_KEYS.includes(key)), `${label} 허용 목록 밖 직계 자식 Key`).toEqual([]);
      expect(keys.filter((key, index) => keys.indexOf(key) !== index), `${label} 두 번 이상 나온 직계 자식 Key`).toEqual([]);
      if (isCreator) {
        expect(keys.includes(uxKey("03.reaction_list")), `${label} 03.reaction_list 있음`).toBe(true);
        expect(keys.includes(TIMING_BLOCK), `${label} 시기 특징 덩어리 없음`).toBe(false);
      } else {
        expect(keys.includes(uxKey("03.reaction_list")), `${label} 03.reaction_list 없음`).toBe(false);
      }
      // 순서 몫은 기대 순서를 다시 적지 않고 `RESULT_BODY_CHILD_ORDER` 에서 읽는다(AC-result-expectation-gap-2-001, ADR-0054 2.6).
      // 그 렌더에 없는 요소는 상수 목록에서 걸러 낸다. 판매가 닫힌 영어 화면의 사지 않은 결과는 유료 안내 자리가 요소째 없고
      // 상수의 다섯째 칸(반응 묶음 자리)은 창작자면 반응 묶음, 다른 브라우저면 시기 특징 덩어리(상수에 더해졌을 때만)다.
      const hasSlot = locale === "ko";
      const afterSectionsKey = isCreator ? uxKey("03.reaction_list") : timingBlockAdded ? TIMING_BLOCK : null;
      const expectedFullKeys = (RESULT_BODY_CHILD_ORDER as readonly string[]).flatMap((key) => {
        if (key === uxKey("01.paid_slot")) return hasSlot ? [key] : [];
        if (key === uxKey("03.reaction_list") || key === TIMING_BLOCK) return afterSectionsKey === null ? [] : [afterSectionsKey];
        return [key];
      });
      expect(resultBody.firstElementChild?.getAttribute("data-ux-key"), `${label} 결과 본문 첫 자식`).toBe(expectedFullKeys[0]);
      expect(keys, `${label} 의 직계 자식 덩어리`).toEqual(expectedFullKeys);

      const summary = firstByKey(document, "01.fortune_summary");
      const summaryAt = expectedFullKeys.indexOf(uxKey("01.fortune_summary"));
      expect(summaryAt, `${label} 상수 안 운세 요약 자리`).toBeGreaterThanOrEqual(0);
      if (!hasSlot) {
        // 판매가 닫힌 영어 화면에서 사지 않은 결과는 유료 안내 자리가 요소째 없다
        expect(findAllByKey(document, uxKey("01.paid_slot")).length, `${label} 의 01.paid_slot 요소 수`).toBe(0);
        expect(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
      }
      // 운세 요약의 다음 형제는 상수 목록(그 렌더에 없는 요소를 뺀 것)에서 운세 요약 다음 칸이다
      expect(summary.nextElementSibling?.getAttribute("data-ux-key") ?? null, `${label} 운세 요약의 다음 형제 Key`).toBe(
        expectedFullKeys[summaryAt + 1] ?? null,
      );
      const slot = hasSlot ? firstByKey(document, "01.paid_slot") : null;
      // 유형 블록·이름·그림이 운세 요약·유료 안내 자리의 앞인지 뒤인지는 상수에서 유형 덩어리와 두 요소의 자리로 정한다.
      const order: readonly string[] = RESULT_BODY_CHILD_ORDER;
      const typeAt = order.indexOf(uxKey("01.type_block"));
      const constSummaryAt = order.indexOf(uxKey("01.fortune_summary"));
      const constSlotAt = order.indexOf(uxKey("01.paid_slot"));
      expect(typeAt, `${label} 상수 안 유형 덩어리 자리`).toBeGreaterThanOrEqual(0);
      for (const element of [firstByKey(document, "01.type_block"), firstByKey(document, "01.type_name"), firstByKey(document, "01.type_image")]) {
        expect(isBefore(element, summary), `${label} ${element.getAttribute("data-ux-key")} 가 운세 요약보다 앞인지`).toBe(typeAt < constSummaryAt);
        if (slot !== null) {
          expect(isBefore(element, slot), `${label} ${element.getAttribute("data-ux-key")} 가 유료 안내 자리보다 앞인지`).toBe(typeAt < constSlotAt);
        }
      }
      // 성격 설명(첫 구획 제목과 본문)은 그대로 운세 요약과 유료 안내 자리 뒤다.
      const later = [
        firstByKey(document, "02.section_toggle"),
        firstByKey(document, "02.section_body"),
      ];
      for (const element of later) {
        expect(isBefore(summary, element), `${label} 운세 요약이 ${element.getAttribute("data-ux-key")} 보다 앞`).toBe(true);
        if (slot !== null) {
          expect(isBefore(slot, element), `${label} 유료 안내 자리가 ${element.getAttribute("data-ux-key")} 보다 앞`).toBe(true);
        }
      }
      expect(textsByKey(document, uxKey("02.section_toggle"))[0], `${label} 첫 구획 제목`).toBe(messages.personalityTitle);
      expect(textsByKey(document, uxKey("01.fortune_summary_title"))[0], `${label} 운세 요약 제목`).toBe(messages.fortuneSummaryTitle);
      expect(textsByKey(document, uxKey("01.type_name"))[0], `${label} 유형 이름`).toBe(reading.typeBlock.name);
      close();
    }
  });
});

describe("접힘 처음 상태", () => {
  it("TC-result-expectation-gap-003 처음 렌더에서 성격 설명 한 구획만 본문이 보이고 그 밖의 구획은 제목만 보인다", async () => {
    await headChecks();
    const { R_MAIN } = await loadRepresentatives();
    const mainId = found(R_MAIN, "R_MAIN");
    const { PERSONALITY_SECTION_ID } = await import("@/server/result-view/assemble");
    const { initiallyOpenSectionKeys } = await import("@/server/result-view/section-groups");
    const { personalityBodySentences, pickReactionItems, selectReactionItemsFor } = await import("@/server/result-view/reaction-items");
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");

    type Section = ResultReading["sections"][number];
    const personalityTitleOf = (locale: AppLocale) => getResultLayoutMessages(locale).personalityTitle;
    /** 성격 설명을 뺀 구획 목록에 드는 구획이다. 문장이 1개 이상인 문장 구획과 custom 구획(Q-result-expectation-gap-35). */
    const isListed = (section: Section) => section.id !== PERSONALITY_SECTION_ID && (section.kind === "custom" || section.sentences.length >= 1);
    const listedSections = (reading: ResultReading) => reading.sections.filter(isListed);
    const sentenceSections = (reading: ResultReading) =>
      reading.sections.filter((section) => section.kind === "sentences" && section.id !== PERSONALITY_SECTION_ID && section.sentences.length >= 1);
    // 화면이 내는 반응 항목은 selectReactionItemsFor 가 고른다(epic-20261116-i2).
    const reactionCount = (reading: ResultReading) => selectReactionItemsFor(reading.personality).length;
    /** 그 문맥의 성격 설명 본문 문장이다. 창작자면 반응 항목이 된 문장을 빼고 다른 브라우저면 전부다. */
    const personalitySentences = (reading: ResultReading, isCreator: boolean) =>
      personalityBodySentences(reading.personality, isCreator ? selectReactionItemsFor(reading.personality) : null);
    /** 기대 구획 제목 목록. 성격 설명 제목은 그 문맥의 본문 문장이 1개 이상일 때만 맨 앞에 든다. */
    const expectedTitles = (reading: ResultReading, isCreator: boolean, locale: AppLocale): string[] => [
      ...(personalitySentences(reading, isCreator).length >= 1 ? [personalityTitleOf(locale)] : []),
      // 행운 구획은 태어난 해와 요일을 알려 주므로 만든 브라우저에만 그린다(2026-12-25).
      ...listedSections(reading)
        .filter((section) => isCreator || section.id !== "lucky_items")
        .map((section) => section.title),
    ];

    // 판정 함수: 구획 수 0·1·2 는 모두 접힘, 3 이상은 성격 설명 하나만 펼침이다.
    for (const total of [0, 1, 2]) expect.soft(initiallyOpenSectionKeys(total), `initiallyOpenSectionKeys(${total})`).toEqual([]);
    for (const total of [3, 4, 15]) expect.soft(initiallyOpenSectionKeys(total), `initiallyOpenSectionKeys(${total})`).toEqual(["personality"]);

    // R_OPEN: READINGS 를 R_MAIN 부터 목록 순서로 훑어 (ㄱ)(ㄴ)(ㄷ)을 모두 채우는 첫 결과(테스트 계획 1절 「처음 펼침 픽스처」).
    const entries = await loadReadings(["ko"]);
    const mainIndex = entries.findIndex((entry) => entry.id === mainId);
    expect(mainIndex, "READINGS 안 R_MAIN 위치").toBeGreaterThanOrEqual(0);
    const meetsOpen = (reading: ResultReading) =>
      pickReactionItems(reading.personality.features).length >= 3 && // (ㄱ)
      personalitySentences(reading, true).length >= 1 && // (ㄴ) 창작자 문맥에서도 성격 설명 구획이 남는다
      listedSections(reading).length >= 3; // (ㄷ)
    const openEntry = entries.slice(mainIndex).find((entry) => entry.readings.ko !== undefined && meetsOpen(entry.readings.ko));
    // 채우는 결과가 없으면 조건을 풀지 않고 red 로 둔다
    expect(openEntry?.id, "R_OPEN 조건(ㄱ)(ㄴ)(ㄷ)을 채우는 결과").toBeDefined();
    const openId = found(openEntry?.id, "R_OPEN");
    const openKo = found(openEntry?.readings.ko, "R_OPEN ko 읽기");
    const n = reactionCount(openKo);
    console.log(`R_OPEN: ${openId} (R_MAIN ${mainId} 과 같음: ${openId === mainId}) 반응 항목 수 n=${n}`);

    type Branch = "open" | "closed";
    type Fixture = { name: string; id: string; creator: Branch; other: Branch; t?: number };
    const fixtures: Fixture[] = [];
    try {
      fixtures.push(
        { name: "R_OPEN", id: openId, creator: "open", other: "open" },
        // 구획 목록이 성격 설명과 문장 구획 앞 둘, 3개(펼침 조건의 경계)
        {
          name: "R_THREE",
          id: withReading(openId, (base) => ({ sections: sentenceSections(base).slice(0, 2) })),
          creator: "open",
          other: "open",
          t: 3,
        },
        // 구획 목록이 성격 설명과 문장 구획 하나, 2개
        {
          name: "R_TWO_SECTIONS",
          id: withReading(openId, (base) => ({ sections: sentenceSections(base).slice(0, 1) })),
          creator: "closed",
          other: "closed",
          t: 2,
        },
        // 성격 설명 구획 없음, 구획 목록 3개 이상
        { name: "R_NO_PERSONALITY", id: withReading(openId, () => ({ personality: { features: [], others: [] } })), creator: "closed", other: "closed" },
        // 창작자 문맥은 특징 문장이 모두 반응 항목이라 성격 설명 구획이 없고 다른 브라우저 문맥은 있다
        {
          name: "R_ALL_REACTED",
          id: withReading(openId, (base) => ({ personality: { features: base.personality.features.slice(0, n), others: [] } })),
          creator: "closed",
          other: "open",
        },
      );

      const readingOf = async (id: string, locale: AppLocale) => found(await createReadingSource({}).reading(id, locale, new Date(0)), `${id} ${locale} 읽기`);

      /** 렌더 하나의 t·o 를 세고 모든 렌더에 걸리는 단언을 건다. */
      const inspect = (document: Document, label: string, reading: ResultReading, isCreator: boolean, locale: AppLocale) => {
        const lists = findAllByKey(document, uxKey("02.section_list"));
        expect.soft(lists.length, `${label} 의 02.section_list 수`).toBe(1);
        const list = found(lists[0], `${label} 02.section_list`);
        const toggles = findAllByKey(list, uxKey("02.section_toggle"));
        const bodies = findAllByKey(list, uxKey("02.section_body"));
        const t = toggles.length;
        const o = bodies.filter((body) => !isHidden(body)).length;
        const titles = toggles.map((toggle) => toggle.textContent ?? "");
        const bodyOf = (toggle: Element) => document.getElementById(toggle.getAttribute("aria-controls") ?? "");

        expect.soft(bodies.length, `${label} 의 02.section_body 수`).toBe(t);
        expect.soft(toggles.filter((toggle) => toggle.getAttribute("aria-expanded") === "true").length, `${label} aria-expanded="true" 수`).toBe(o);
        let mismatched = 0;
        for (const toggle of toggles) {
          const body = bodyOf(toggle);
          expect.soft(toggle.tagName, `${label} ${toggle.textContent} 토글 요소`).toBe("BUTTON");
          expect.soft(isHidden(toggle), `${label} ${toggle.textContent} 제목 숨김`).toBe(false);
          expect.soft(body?.getAttribute("data-ux-key"), `${label} ${toggle.textContent} aria-controls 대상`).toBe(uxKey("02.section_body"));
          if ((toggle.getAttribute("aria-expanded") === "true") !== (body !== null && !isHidden(body))) mismatched += 1;
        }
        expect.soft(mismatched, `${label} aria-expanded 와 본문 hidden 이 어긋난 구획 수`).toBe(0);
        // 원소·개수로 견준다(성격 설명 밖 구획끼리의 차례는 AC 가 정하지 않는다). 제목 버튼 글은 제목 글뿐이다.
        expect.soft(sorted(titles), `${label} 구획 제목 원소`).toEqual(sorted(expectedTitles(reading, isCreator, locale)));
        for (const sentence of findAllByKey(document, uxKey("02.section_sentence"))) {
          expect.soft(sentence.closest(`[data-ux-key="${uxKey("02.section_body")}"]`), `${label} 문장이 본문 안`).not.toBeNull();
        }
        // 접힌 구획의 본문도 처음 HTML 에 담긴다
        for (const section of sentenceSections(reading)) {
          const toggle = toggles.find((candidate) => candidate.textContent === section.title);
          const bodyText = (toggle === undefined ? null : bodyOf(toggle))?.textContent ?? "";
          for (const sentence of section.sentences) expect.soft(bodyText.includes(sentence.text), `${label} ${section.id} 문장 ${sentence.text}`).toBe(true);
        }
        const personalityToggle = toggles.find((toggle) => toggle.textContent === personalityTitleOf(locale));
        if (personalityToggle !== undefined) {
          const personalityBody = found(bodyOf(personalityToggle), `${label} 성격 설명 본문`);
          expect
            .soft(textsByKey(personalityBody, uxKey("02.section_sentence")), `${label} 성격 설명 본문 문장`)
            .toEqual(personalitySentences(reading, isCreator).map((sentence) => sentence.text));
        }
        for (const shortKey of ["01.fortune_summary", "01.type_block"]) {
          expect.soft(isHidden(firstByKey(document, shortKey)), `${label} ${shortKey} 숨김 여부`).toBe(false);
        }
        // 판매가 닫힌 en 의 사지 않은 결과에는 유료 안내 자리가 없다. 있는 것만 숨김을 본다.
        for (const shortKey of ["01.paid_slot", "03.reaction_list"]) {
          for (const element of findAllByKey(document, uxKey(shortKey))) expect.soft(isHidden(element), `${label} ${shortKey} 숨김 여부`).toBe(false);
        }
        const bodyHidden = (toggle: Element) => {
          const body = bodyOf(toggle);
          return body !== null && isHidden(body);
        };
        return { t, o, toggles, titles, bodyHidden };
      };

      /** 펼침 갈래: 성격 설명 한 구획만 펼쳐져 있고 그 구획이 목록 첫 구획이다. */
      const expectOpenBranch = (label: string, locale: AppLocale, view: ReturnType<typeof inspect>) => {
        expect.soft(view.t, `${label} 구획 수 t`).toBeGreaterThanOrEqual(3);
        expect.soft(view.titles.filter((title) => title === personalityTitleOf(locale)).length, `${label} 성격 설명 제목 수`).toBe(1);
        expect.soft(view.o, `${label} 펼친 구획 수 o`).toBe(1);
        const opened = view.toggles.filter((toggle) => toggle.getAttribute("aria-expanded") === "true");
        expect.soft(opened[0]?.textContent, `${label} 펼친 구획 제목`).toBe(personalityTitleOf(locale));
        expect.soft(view.toggles[0] === opened[0], `${label} 펼친 구획이 목록 첫 구획`).toBe(true);
        // 그 밖의 모든 구획은 aria-expanded="false" 이고 본문에 hidden 이 있다
        const rest = view.toggles.slice(1);
        expect.soft(rest.filter((toggle) => toggle.getAttribute("aria-expanded") !== "false").length, `${label} 나머지 구획 중 aria-expanded 가 false 아닌 수`).toBe(0);
        expect.soft(rest.filter((toggle) => !view.bodyHidden(toggle)).length, `${label} 나머지 구획 중 본문에 hidden 없는 수`).toBe(0);
      };
      /** 모두 접힘 갈래: 펼친 구획 0개, 모든 제목 aria-expanded="false" 다. */
      const expectClosedBranch = (label: string, view: ReturnType<typeof inspect>) => {
        expect.soft(view.o, `${label} 펼친 구획 수 o`).toBe(0);
        expect.soft(view.toggles.filter((toggle) => toggle.getAttribute("aria-expanded") !== "false").length, `${label} aria-expanded 가 false 아닌 제목 수`).toBe(0);
        expect.soft(view.toggles.filter((toggle) => !view.bodyHidden(toggle)).length, `${label} 본문에 hidden 없는 구획 수`).toBe(0);
      };

      const counts = new Map<string, { t: number; o: number }>();
      const openTitles = new Map<string, string[]>();
      for (const fixture of fixtures) {
        for (const { label: caseLabel, locale, context, isCreator } of casesFor(fixture.id)) {
          const label = `${fixture.name} ${caseLabel}`;
          const reading = await readingOf(fixture.id, locale);
          const { document, close } = await renderDoc(locale, fixture.id, context);
          const view = inspect(document, label, reading, isCreator, locale);
          console.log(`처음 펼침: t=${view.t} o=${view.o} (${fixture.name} ${locale} ${isCreator ? "창작자" : "다른 브라우저(가)"})`);
          counts.set(`${fixture.name} ${locale} ${isCreator}`, { t: view.t, o: view.o });
          if (fixture.name === "R_OPEN" && locale === "ko") openTitles.set(String(isCreator), view.titles);

          if (fixture.t !== undefined) expect.soft(view.t, `${label} 구획 수 t`).toBe(fixture.t);
          const branch = isCreator ? fixture.creator : fixture.other;
          if (branch === "open") expectOpenBranch(label, locale, view);
          else expectClosedBranch(label, view);
          if (fixture.name === "R_TWO_SECTIONS") expect.soft(view.titles[0], `${label} 첫 구획 제목`).toBe(personalityTitleOf(locale));
          if (fixture.name === "R_NO_PERSONALITY" || (fixture.name === "R_ALL_REACTED" && isCreator)) {
            expect.soft(view.t, `${label} 구획 수 t`).toBeGreaterThanOrEqual(3);
            expect.soft(view.titles.filter((title) => title === personalityTitleOf(locale)).length, `${label} 성격 설명 제목 수`).toBe(0);
          }
          if (fixture.name === "R_ALL_REACTED" && isCreator) {
            expect.soft(findAllByKey(document, uxKey("03.reaction_item")).length, `${label} 03.reaction_item 수`).toBe(n);
          }
          if (fixture.name === "R_OPEN" && isCreator) {
            expect.soft(findAllByKey(document, uxKey("03.reaction_list")).length, `${label} 03.reaction_list 수`).toBe(1);
          }
          close();
        }
        // 언어 판은 판정에 들지 않는다(AC-result-expectation-gap-023)
        for (const isCreator of [true, false]) {
          expect
            .soft(counts.get(`${fixture.name} en ${isCreator}`), `${fixture.name} ${isCreator ? "창작자" : "다른 브라우저"} en 과 ko 의 t·o`)
            .toEqual(counts.get(`${fixture.name} ko ${isCreator}`));
        }
      }

      // 구매 상태는 판정에 들지 않는다: R_OPEN ko 창작자 문맥을 열기 전·연 구매로 렌더한다.
      for (const [state, stateLabel] of [
        ["before-open", "열기 전 구매"],
        ["opened", "연 구매"],
      ] as const) {
        const label = `R_OPEN ko 창작자 ${stateLabel}`;
        const { document, close } = await renderDoc("ko", openId, creatorContext(openId), state);
        const list = found(findAllByKey(document, uxKey("02.section_list"))[0], `${label} 02.section_list`);
        const toggles = findAllByKey(list, uxKey("02.section_toggle"));
        const bodies = findAllByKey(list, uxKey("02.section_body"));
        const o = bodies.filter((body) => !isHidden(body)).length;
        console.log(`처음 펼침: t=${toggles.length} o=${o} (R_OPEN ko 창작자 ${stateLabel})`);
        expect.soft(o, `${label} 펼친 구획 수 o`).toBe(1);
        const opened = toggles.filter((toggle) => toggle.getAttribute("aria-expanded") === "true");
        expect.soft(opened.map((toggle) => toggle.textContent), `${label} 펼친 구획 제목`).toEqual([personalityTitleOf("ko")]);
        close();
      }

      // 빈 구획(Q-result-expectation-gap-31): R_OPEN 의 문장 구획 하나를 비운 변형은 그 구획만 빠지고 남은 구획이 3개 이상이라 성격 설명이 펼쳐져 있다.
      const emptied = found(sentenceSections(openKo)[0], "비울 문장 구획");
      console.log(`R_EMPTY_SECTION: ${emptied.id} (${emptied.title})`);
      const emptyId = withReading(openId, (base) => ({
        sections: base.sections.map((section) => (section.id === emptied.id && section.kind === "sentences" ? { ...section, sentences: [] } : section)),
      }));
      for (const [context, isCreator] of [
        [creatorContext(emptyId), true],
        [otherBrowserContexts(emptyId)[0] as BrowserContext, false],
      ] as const) {
        const label = `R_EMPTY_SECTION ko ${isCreator ? "창작자" : "다른 브라우저(가)"}`;
        const reading = await readingOf(emptyId, "ko");
        const { document, close } = await renderDoc("ko", emptyId, context);
        const view = inspect(document, label, reading, isCreator, "ko");
        expectOpenBranch(label, "ko", view);
        expect.soft(view.titles.filter((title) => title === emptied.title).length, `${label} 비운 구획 제목의 02.section_toggle 수`).toBe(0);
        const emptyBodies = findAllByKey(document, uxKey("02.section_body")).filter(
          (body) => findAllByKey(body, uxKey("02.section_sentence")).length === 0 && body.children.length === 0,
        );
        expect.soft(emptyBodies.length, `${label} 빈 02.section_body 수`).toBe(0);
        const original = openTitles.get(String(isCreator)) ?? [];
        expect.soft(sorted(view.titles), `${label} 나머지 구획 제목 원소·개수`).toEqual(sorted(original.filter((title) => title !== emptied.title)));
        for (const section of openKo.sections.filter((entry) => entry.kind === "custom")) {
          // 행운 구획은 만든 브라우저에만 있다.
          expect.soft(view.titles.includes(section.title), `${label} custom 구획 ${section.id} 유지`).toBe(isCreator || section.id !== "lucky_items");
        }
        close();
      }
    } finally {
      resetReadingVariants();
    }

    // 모든 결과의 렌더에서 문장 구획 본문에는 문장이 하나 이상 있고 구획 제목은 그 읽기의 기대 목록과 같다.
    // 대운 구획처럼 문장이 0개인 구획(성별 없는 입력)은 기대 목록에 들지 않아 그 제목을 요구하지 않는다.
    // 대운 구획 코드 id 는 `luck_flow` 다(키 `decade`). 성별 없는 입력의 렌더에는 그 제목이 0건이어야 한다.
    const { SELECTION_FIXTURE_INPUTS } = await import("@/server/results/selection-snapshot");
    const genderless = new Set(SELECTION_FIXTURE_INPUTS.filter((entry) => entry.input.gender === undefined).map((entry) => `r-reg-${entry.id}`));
    const luckTitle = entries
      .flatMap((entry) => entry.readings.ko?.sections ?? [])
      .find((section) => section.id === "luck_flow")?.title;
    expect(luckTitle, "대운 구획 ko 제목").toBeDefined();
    const genderlessChecked: string[] = [];
    const problems: string[] = [];
    for (const entry of entries) {
      const reading = found(entry.readings.ko, `${entry.id} ko 읽기`);
      const { document, close } = await renderDoc("ko", entry.id, creatorContext(entry.id));
      const toggles = findAllByKey(document, uxKey("02.section_toggle"));
      expect
        .soft(sorted(toggles.map((toggle) => toggle.textContent ?? "")), `${entry.id} 구획 제목 원소`)
        .toEqual(sorted(expectedTitles(reading, true, "ko")));
      if (genderless.has(entry.id)) {
        genderlessChecked.push(entry.id);
        expect.soft(toggles.filter((toggle) => toggle.textContent === luckTitle).length, `${entry.id}(성별 없음) 대운 구획 제목 수`).toBe(0);
      }
      for (const toggle of toggles) {
        const body = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
        const sentenceCount = body === null ? 0 : findAllByKey(body, uxKey("02.section_sentence")).length;
        const isSentenceSection = reading.sections.some((section) => section.kind === "sentences" && section.title === toggle.textContent);
        if (isSentenceSection && sentenceCount === 0) problems.push(`${entry.id}: 문장 없는 문장 구획 본문 ${toggle.textContent}`);
      }
      close();
    }
    expect.soft(problems, "문장 없는 문장 구획 본문").toEqual([]);
    console.log(`성별 없는 입력 렌더: ${genderlessChecked.length}건 (${genderlessChecked.join(", ")})`);

    // READINGS 에 성별 없는 입력이 없으면 R_MAIN 의 대운 구획을 비운 변형이 그 경우를 대신한다.
    if (genderlessChecked.length === 0) {
      const noLuckId = withReading(mainId, (base) => ({
        sections: base.sections.map((section) => (section.id === "luck_flow" && section.kind === "sentences" ? { ...section, sentences: [] } : section)),
      }));
      try {
        const { document, close } = await renderDoc("ko", noLuckId, creatorContext(noLuckId));
        expect.soft(textsByKey(document, uxKey("02.section_toggle")).filter((title) => title === luckTitle).length, "대운 구획을 비운 변형의 대운 제목 수").toBe(0);
        close();
      } finally {
        resetReadingVariants();
      }
    }
  }, LONG_TIMEOUT);
});
