// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 결과 화면을 렌더해 성격 설명·재물 구획 글과 세부형 묶음 안의 글, 반응 항목을 읽는다(ADR-0039 2.8·6절).
// 부르는 시험이 `server-only`·`next/headers`·`next/navigation`·`@/lib/db`(epic-20261104/fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import { createRequire } from "node:module";

import type { Locale as AppLocale } from "@crossfate/narrate";
import { renderToReadableStream } from "react-dom/server";

import { resultPageElement } from "@/components/result-layout/result-page-element";
import { resultUxKey, subtypeUxKey, timingUxKey } from "@/components/result-layout/ux-key";
import { PERSONALITY_SECTION_ID } from "@/server/result-view/assemble";
import { creatorCookieHeader } from "@/server/result-view/creator-check";
import { selectReactionItems } from "@/server/result-view/reaction-items";
import { getResultReadingSource } from "@/server/result-view/result-reading-source";
import { subtypeResultKindOf, type SubtypeResultKind } from "@/server/result-view/subtype-reading";
import { WEALTH_SECTION_ID, variantOfSource, type SubtypeCode } from "@/server/result-view/subtypes";
import { timingItemKey, traitAxisOfSource } from "@/server/result-view/timing-item";
import type { TraitAxis } from "@/server/result-view/timing-item";

import { setFixtureCookieHeader } from "./epic-20261104/fixtures";
import { REGRESSION_REFERENCE_TIME } from "./judgment-regression";

export interface SubtypeScreenObservation {
  /** 그 결과 읽기의 `subtype.code`. */
  subtypeCode: SubtypeCode;
  /** 그 결과 읽기의 `subtypeResultKindOf`. */
  kind: SubtypeResultKind;
  /** 성격 설명 구획에 그려진 성격 절 문장(제목줄·설명·특징) 전부의 글. 문서 순서이고 접힌 본문도 담는다. */
  personalityTexts: readonly string[];
  /** 재물 구획의 모든 `section_sentence` 글. */
  wealthTexts: readonly string[];
  /** 성격 세부형 묶음 전부 안의 글. */
  subtypePersonality: readonly string[];
  /** 재물 세부형 묶음 전부 안의 글. */
  subtypeWealth: readonly string[];
  /** 반응 항목(특징과 시기 항목). 다른 브라우저면 빈 목록이다. */
  reactionItems: readonly { itemKey: string; text: string; axis: TraitAxis; variant: SubtypeCode | null }[];
}

// jsdom 은 타입 패키지가 없어 쓰는 모양만 적는다(epic-20261104/screens.ts 와 같은 방식).
interface HtmlDom {
  window: { document: Document; close(): void };
}

const SENTENCE_KEY = resultUxKey("02", "section_sentence");
const SECTION_BODY_KEY = resultUxKey("02", "section_body");
const REACTION_TEXT_KEYS = [resultUxKey("03", "reaction_text"), timingUxKey("02", "timing_item_text")];

interface SubtypeHtmlObservation {
  personalityTexts: string[];
  wealthTexts: string[];
  subtypePersonality: string[];
  subtypeWealth: string[];
  reactionTexts: string[];
}

/** 렌더 HTML 을 읽는다. 구획 본문 id 는 `<useId 접두>-<구획 id>` 꼴이라 끝 글자로 구획을 찾는다. */
function observeSubtypeHtml(html: string): SubtypeHtmlObservation {
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => HtmlDom };
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    const textOf = (element: Element): string => (element.textContent ?? "").trim();
    const sentencesIn = (selector: string): string[] =>
      Array.from(document.querySelectorAll(selector)).flatMap((container) =>
        Array.from(container.querySelectorAll(`[data-ux-key="${SENTENCE_KEY}"]`)).map(textOf),
      );
    const sectionBody = (sectionId: string) => `[data-ux-key="${SECTION_BODY_KEY}"][id$="-${sectionId}"]`;
    return {
      personalityTexts: sentencesIn(sectionBody(PERSONALITY_SECTION_ID)),
      wealthTexts: sentencesIn(sectionBody(WEALTH_SECTION_ID)),
      subtypePersonality: sentencesIn(`[data-ux-key="${subtypeUxKey("subtype_personality")}"]`),
      subtypeWealth: sentencesIn(`[data-ux-key="${subtypeUxKey("subtype_wealth")}"]`),
      reactionTexts: Array.from(
        document.querySelectorAll(REACTION_TEXT_KEYS.map((key) => `[data-ux-key="${key}"]`).join(", ")),
      ).map(textOf),
    };
  } finally {
    window.close();
  }
}

/**
 * 결과 페이지를 렌더해 성격·재물 구획 글과 세부형 묶음 글과 반응 항목을 읽는다.
 * 반응 항목의 항목 키·축·세부형 코드는 DOM 에 실리지 않아 같은 결과 읽기에서 낸 반응 후보의 글과 맞춰 찾는다.
 * 맞는 후보가 없으면 던진다. `creator` 는 만든 브라우저(소유 쿠키 있음)와 다른 브라우저(쿠키 없음)를 가른다.
 */
export async function observeSubtypeScreen(input: {
  resultId: string;
  locale: AppLocale;
  creator: boolean;
}): Promise<SubtypeScreenObservation> {
  setFixtureCookieHeader(input.creator ? await creatorCookieHeader([input.resultId]) : "");
  const stream = await renderToReadableStream(await resultPageElement(input.locale, input.resultId));
  await stream.allReady;
  const observed = observeSubtypeHtml(await new Response(stream).text());

  const reading = await getResultReadingSource().reading(input.resultId, input.locale, REGRESSION_REFERENCE_TIME);
  if (reading === null) throw new Error(`결과를 읽지 못했습니다: ${input.resultId}`);
  const candidates = [
    ...selectReactionItems(reading.personality.features).map((item) => ({
      itemKey: item.itemKey,
      text: item.text,
      axis: traitAxisOfSource(item.source),
      variant: variantOfSource(item.source) ?? null,
    })),
    {
      itemKey: timingItemKey(reading.timing.band),
      text: reading.timing.text,
      axis: traitAxisOfSource(reading.timing.source),
      variant: null,
    },
  ];
  const unused = [...candidates];
  const reactionItems = observed.reactionTexts.map((text) => {
    const at = unused.findIndex((candidate) => candidate.text === text);
    const found = unused[at];
    if (found === undefined) {
      throw new Error(`반응 항목 글에 맞는 문장이 읽기에 없습니다(후보 ${candidates.length}개): ${text}`);
    }
    unused.splice(at, 1);
    return found;
  });

  return {
    subtypeCode: reading.subtype.code,
    kind: subtypeResultKindOf(reading),
    personalityTexts: observed.personalityTexts,
    wealthTexts: observed.wealthTexts,
    subtypePersonality: observed.subtypePersonality,
    subtypeWealth: observed.subtypeWealth,
    reactionItems,
  };
}
