// @vitest-environment node
/**
 * 결과 본문의 덩어리 순서(TC-001)와 처음 렌더에서 구획이 접힌 상태(TC-003)를 서버 렌더 HTML 로 본다.
 *
 * 로캘 `ko`·`en`, 창작자 문맥과 다른 브라우저 문맥 (가) 를 모두 돈다.
 * 던질 수 있는 호출은 settle 로 감싸 assertion 실패로 끝나게 한다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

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

/** 사지 않음 상태로 결과 페이지를 렌더해 읽는다. 렌더가 던지면 assertion 실패다. */
async function renderDoc(locale: AppLocale, resultId: string, context: BrowserContext) {
  useStore(purchaseStoreFor("none", resultId));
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
    for (const { label, locale, context, isCreator } of casesFor(resultId)) {
      const reading = await buildResultReading(fixtureInput.input, locale, SELECTION_REFERENCE_TIME);
      const messages = locale === "ko" ? LAYOUT_KO : LAYOUT_EN;
      const { document, close } = await renderDoc(locale, resultId, context);

      const bodies = findAllByKey(document, uxKey("01.result_body"));
      expect(bodies.length, `${label} 의 01.result_body 요소 수`).toBe(1);
      const resultBody = found(bodies[0], "result_body");
      const keys = childKeys(resultBody);
      // 직계 자식은 허용 목록 가운데 것뿐이고 같은 Key 가 둘 이상 없다. 목록 안 상대 순서는 AC 가 정하지 않아 보지 않는다.
      expect(keys.filter((key) => !RESULT_BODY_ALLOWED_CHILD_KEYS.includes(key)), `${label} 허용 목록 밖 직계 자식 Key`).toEqual([]);
      expect(keys.filter((key, index) => keys.indexOf(key) !== index), `${label} 두 번 이상 나온 직계 자식 Key`).toEqual([]);
      expect(resultBody.firstElementChild?.getAttribute("data-ux-key"), `${label} 결과 본문 첫 자식`).toBe(uxKey("01.fortune_summary"));
      if (isCreator) {
        expect(keys.includes(uxKey("03.reaction_list")), `${label} 03.reaction_list 있음`).toBe(true);
        expect(keys.includes(TIMING_BLOCK), `${label} 시기 특징 덩어리 없음`).toBe(false);
      } else {
        expect(keys.includes(uxKey("03.reaction_list")), `${label} 03.reaction_list 없음`).toBe(false);
      }

      const summary = firstByKey(document, "01.fortune_summary");
      if (locale === "ko") {
        expect(summary.nextElementSibling?.getAttribute("data-ux-key"), `${label} 운세 요약의 다음 형제 Key`).toBe(uxKey("01.paid_slot"));
      } else {
        // 판매가 닫힌 영어 화면에서 사지 않은 결과는 유료 안내 자리가 요소째 없다
        expect(findAllByKey(document, uxKey("01.paid_slot")).length, `${label} 의 01.paid_slot 요소 수`).toBe(0);
        expect(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
      }
      const slot = locale === "ko" ? firstByKey(document, "01.paid_slot") : null;
      const later = [
        firstByKey(document, "01.type_block"),
        firstByKey(document, "01.type_name"),
        firstByKey(document, "01.type_image"),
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
  it("TC-result-expectation-gap-003 처음 렌더에서 나머지 구획은 제목만 보이고 본문은 숨어 있다", async () => {
    await headChecks();
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } = await import("@/server/results/selection-snapshot");
    const { assembleResultBody, PERSONALITY_SECTION_ID } = await import("@/server/result-view/assemble");
    const { pickReactionItems } = await import("@/server/result-view/reaction-items");
    const { getResultLayoutMessages } = await import("@/components/result-layout/messages");
    const fixtureInput = found(
      SELECTION_FIXTURE_INPUTS.find((entry) => `r-reg-${entry.id}` === resultId),
      "R_MAIN 입력",
    );

    for (const { label, locale, context, isCreator } of casesFor(resultId)) {
      const reading = await buildResultReading(fixtureInput.input, locale, SELECTION_REFERENCE_TIME);
      const model = assembleResultBody({
        reading,
        isCreator,
        saved: {},
        messages: getResultLayoutMessages(locale),
        // 사지 않은 결과라 유료 안내 자리는 ko 에만 있다
        paidSlotShown: locale === "ko",
        // 사지 않았고 판매가 열린 결과(ko)에만 luck-deep 진입을 보인다(ADR-0027 2.7). 판매가 닫힌 en 은 보이지 않는다.
        luckDeepEntryShown: locale === "ko",
      });
      const { document, close } = await renderDoc(locale, resultId, context);

      const toggles = findAllByKey(document, uxKey("02.section_toggle"));
      const bodies = findAllByKey(document, uxKey("02.section_body"));
      expect(model.sections.length, `${label} 의 구획 수`).toBeGreaterThanOrEqual(1);
      expect(toggles.length, `${label} 의 02.section_toggle 수`).toBe(model.sections.length);
      // 둘째부터의 차례는 AC 가 정하지 않아 원소·개수로 견준다
      expect(sorted(toggles.map((toggle) => toggle.textContent ?? "")), `${label} 의 구획 제목 원소`).toEqual(sorted(model.sections.map((section) => section.title)));
      expect(toggles[0]?.textContent, `${label} 첫 구획 제목`).toBe(getResultLayoutMessages(locale).personalityTitle);
      /** 제목으로 그 구획의 본문(`aria-controls` 가 가리키는 요소)을 찾는다. */
      const bodyOfTitle = (title: string): Element | undefined => {
        const toggle = toggles.find((candidate) => candidate.textContent === title);
        return toggle === undefined ? undefined : (document.getElementById(toggle.getAttribute("aria-controls") ?? "") ?? undefined);
      };

      for (const toggle of toggles) {
        expect(toggle.tagName, `${label} 토글 요소`).toBe("BUTTON");
        expect(toggle.getAttribute("aria-expanded"), `${label} 토글 aria-expanded`).toBe("false");
        const controlled = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
        expect(controlled?.getAttribute("data-ux-key"), `${label} aria-controls 대상`).toBe(uxKey("02.section_body"));
      }
      expect(bodies.length, `${label} 의 02.section_body 수`).toBe(toggles.length);
      for (const body of bodies) expect(body.hasAttribute("hidden"), `${label} 본문 hidden`).toBe(true);
      for (const sentence of findAllByKey(document, uxKey("02.section_sentence"))) {
        expect(isHidden(sentence) && sentence.closest(`[data-ux-key="${uxKey("02.section_body")}"]`) !== null, `${label} 문장이 숨은 본문 안`).toBe(true);
      }

      // 기대 구획 목록: 문장이 1개 이상인 문장 구획과 custom 구획, 그리고 맨 앞 성격 설명 구획
      const expectedSectionIds = [
        PERSONALITY_SECTION_ID,
        ...reading.sections.filter((section) => section.kind === "custom" || section.sentences.length >= 1).map((section) => section.id),
      ];
      expect(new Set(model.sections.map((entry) => entry.id)), `${label} 의 모델 구획 목록`).toEqual(new Set(expectedSectionIds));
      for (const section of reading.sections) {
        if (section.kind !== "sentences") continue;
        const index = model.sections.findIndex((entry) => entry.id === section.id);
        if (section.sentences.length === 0) {
          expect(index, `${label} 문장 없는 구획 ${section.id} 의 모델 위치`).toBeLessThan(0);
          continue;
        }
        expect(index, `${label} 구획 ${section.id} 의 모델 위치`).toBeGreaterThanOrEqual(0);
        const bodyText = bodyOfTitle(model.sections[index]?.title ?? "")?.textContent ?? "";
        for (const sentence of section.sentences) expect(bodyText.includes(sentence.text), `${label} ${section.id} 문장 ${sentence.text}`).toBe(true);
      }

      const personalityIndex = model.sections.findIndex((entry) => entry.id === PERSONALITY_SECTION_ID);
      expect(personalityIndex, `${label} 성격 설명 구획 위치`).toBeGreaterThanOrEqual(0);
      const personalityBody = found(bodyOfTitle(getResultLayoutMessages(locale).personalityTitle), "성격 설명 본문");
      const reactionCount = pickReactionItems(reading.personality.features).length;
      const features = isCreator ? reading.personality.features.slice(reactionCount) : reading.personality.features;
      const expectedSentences = [...features, ...reading.personality.others].map((sentence) => sentence.text);
      expect(
        textsByKey(personalityBody, uxKey("02.section_sentence")),
        `${label} 성격 설명 본문 문장`,
      ).toEqual(expectedSentences);

      // 판매가 닫힌 en 의 사지 않은 결과에는 유료 안내 자리가 없다
      for (const shortKey of locale === "ko" ? ["01.fortune_summary", "01.paid_slot", "01.type_block"] : ["01.fortune_summary", "01.type_block"]) {
        expect(isHidden(firstByKey(document, shortKey)), `${label} ${shortKey} 숨김 여부`).toBe(false);
      }
      const reactionLists = findAllByKey(document, uxKey("03.reaction_list"));
      expect(reactionLists.length, `${label} 의 03.reaction_list 수`).toBe(isCreator ? 1 : 0);
      for (const list of reactionLists) expect(isHidden(list), `${label} 반응 목록 숨김 여부`).toBe(false);
      close();
    }

    // 문장이 0개인 문장 구획 하나를 빈 목록으로 바꾼 변형은 그 구획만 빠진다(Q-result-expectation-gap-31·35).
    // R_MAIN 은 성별 없는 입력이라 대운(luck_flow) 구획이 처음부터 비어 있을 수 있다. 그래서 고정 id 대신
    // 문장이 1개 이상인 비성격 문장 구획 앞쪽 둘을 차례로 비운다.
    const baseReading = await buildResultReading(fixtureInput.input, "ko", SELECTION_REFERENCE_TIME);
    const emptiable = baseReading.sections.filter(
      (section) => section.kind === "sentences" && section.id !== PERSONALITY_SECTION_ID && section.sentences.length >= 1,
    );
    expect(emptiable.length, "문장이 있는 비성격 문장 구획이 둘 이상").toBeGreaterThanOrEqual(2);
    // 아래 조립은 모두 사지 않았고 판매가 열린 ko 결과라 luck-deep 진입을 보인다(ADR-0027 2.7).
    const baseModel = assembleResultBody({
      reading: baseReading,
      isCreator: true,
      saved: {},
      messages: getResultLayoutMessages("ko"),
      paidSlotShown: true,
      luckDeepEntryShown: true,
    });
    for (const emptiedId of emptiable.slice(0, 2).map((section) => section.id)) {
      const emptiedTitle = found(
        baseModel.sections.find((section) => section.id === emptiedId),
        `${emptiedId} 제목`,
      ).title;
      const variantId = withReading(resultId, (base) => ({
        sections: base.sections.map((section) => (section.id === emptiedId && section.kind === "sentences" ? { ...section, sentences: [] } : section)),
      }));
      try {
        const variantReading = found(await createReadingSource({}).reading(variantId, "ko"), "변형 읽기");
        const variantModel = assembleResultBody({
          reading: variantReading,
          isCreator: true,
          saved: {},
          messages: getResultLayoutMessages("ko"),
          paidSlotShown: true,
          luckDeepEntryShown: true,
        });
        const { document, close } = await renderDoc("ko", variantId, creatorContext(variantId));
        const variantTitles = textsByKey(document, uxKey("02.section_toggle"));
        const variantBodies = findAllByKey(document, uxKey("02.section_body"));
        close();

        const expectedIds = baseModel.sections.map((section) => section.id).filter((id) => id !== emptiedId);
        expect.soft(
          sorted(variantModel.sections.map((section) => section.id)),
          `${emptiedId} 를 뺀 구획 원소(모델)`,
        ).toEqual(sorted(expectedIds));
        expect.soft(variantTitles.filter((title) => title === emptiedTitle).length, `${emptiedId} 제목의 02.section_toggle 수`).toBe(0);
        expect.soft(
          sorted(variantTitles),
          `${emptiedId} 변형의 나머지 구획 토글 제목 원소·개수`,
        ).toEqual(sorted(baseModel.sections.filter((section) => section.id !== emptiedId).map((section) => section.title)));
        expect.soft(variantBodies.filter((body) => (body.textContent ?? "").trim() === "").length, `${emptiedId} 변형의 빈 02.section_body 수`).toBe(0);
        const customIds = baseReading.sections.filter((section) => section.kind === "custom").map((section) => section.id);
        for (const id of customIds) expect.soft(variantModel.sections.some((section) => section.id === id), `custom 구획 ${id} 유지`).toBe(true);
      } finally {
        resetReadingVariants();
      }
    }

    // 모든 결과의 렌더에서 문장 구획 본문에는 문장이 하나 이상 있다.
    const problems: string[] = [];
    for (const entry of await loadReadings(["ko"])) {
      const reading = found(entry.readings.ko, `${entry.id} ko 읽기`);
      const entryModel = assembleResultBody({
        reading,
        isCreator: true,
        saved: {},
        messages: getResultLayoutMessages("ko"),
        paidSlotShown: true,
        luckDeepEntryShown: true,
      });
      const { document, close } = await renderDoc("ko", entry.id, creatorContext(entry.id));
      const entryToggles = findAllByKey(document, uxKey("02.section_toggle"));
      for (const section of reading.sections) {
        if (section.kind !== "sentences") continue;
        const index = entryModel.sections.findIndex((candidate) => candidate.id === section.id);
        if (index < 0) continue;
        // 구획 차례는 보지 않으므로 제목의 aria-controls 로 본문을 찾는다
        const toggle = entryToggles.find((candidate) => candidate.textContent === entryModel.sections[index]?.title);
        const entryBody = toggle === undefined ? null : document.getElementById(toggle.getAttribute("aria-controls") ?? "");
        const sentenceCount = entryBody === null ? 0 : findAllByKey(entryBody, uxKey("02.section_sentence")).length;
        if (sentenceCount === 0) problems.push(`${entry.id}: 문장 없는 문장 구획 본문 ${section.id}`);
      }
      close();
    }
    expect.soft(problems, "문장 없는 문장 구획 본문").toEqual([]);
  }, LONG_TIMEOUT);
});
