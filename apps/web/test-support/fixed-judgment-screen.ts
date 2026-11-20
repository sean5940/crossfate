// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 결과 화면을 렌더해 고친 판정 묶음 안의 글과 반응 항목을 읽는다(ADR-0033 6절).
// 부르는 시험이 `server-only`·`next/headers`·`next/navigation`·`@/lib/db`(epic-20261104/fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
import { createRequire } from "node:module";

import type { Locale as AppLocale } from "@crossfate/narrate";
import { renderToReadableStream } from "react-dom/server";

import { resultPageElement } from "@/components/result-layout/result-page-element";
import { fixedJudgmentUxKey, resultUxKey, timingUxKey } from "@/components/result-layout/ux-key";
import { selectReactionItems } from "@/server/result-view/reaction-items";
import { getResultReadingSource } from "@/server/result-view/result-reading-source";
import { timingItemKey, traitAxisOfSource } from "@/server/result-view/timing-item";
import type { TraitAxis } from "@/server/result-view/timing-item";
import { creatorCookieHeader } from "@/server/result-view/creator-check";

import { setFixtureCookieHeader } from "./epic-20261104/fixtures";
import { REGRESSION_REFERENCE_TIME } from "./judgment-regression";

export interface FixedJudgmentScreenObservation {
  /** `ux.epic_20261115.01.personality_traits` 묶음 안 `section_sentence` 글. 묶음 전부를 문서 순서로 모은다. */
  personalityTraits: readonly string[];
  wealthTexts: readonly string[];
  businessTexts: readonly string[];
  /** 반응 항목(특징과 시기 항목)의 글과 그 항목 키·축. 다른 브라우저면 빈 목록이다. */
  reactionItems: readonly { itemKey: string; text: string; axis: TraitAxis }[];
}

/** 렌더 HTML 에서 읽은 글. 반응 글은 특징 반응 항목과 시기 항목을 문서 순서로 담는다. */
export interface FixedJudgmentHtmlObservation {
  personalityTraits: readonly string[];
  wealthTexts: readonly string[];
  businessTexts: readonly string[];
  reactionTexts: readonly string[];
}

// jsdom 은 타입 패키지가 없어 쓰는 모양만 적는다(epic-20261104/screens.ts 와 같은 방식).
interface HtmlDom {
  window: { document: Document; close(): void };
}

const SENTENCE_KEY = resultUxKey("02", "section_sentence");
const REACTION_TEXT_KEYS = [resultUxKey("03", "reaction_text"), timingUxKey("02", "timing_item_text")];

/**
 * 렌더 HTML 을 읽는 순수 파서다. 접힌 구획의 `hidden` 본문도 글로 읽는다. 묶음이 없으면 세 목록이 빈 배열이다.
 */
export function observeFixedJudgmentHtml(html: string): FixedJudgmentHtmlObservation {
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => HtmlDom };
  const { window } = new JSDOM(html);
  try {
    const { document } = window;
    const textsOf = (selector: string): string[] =>
      Array.from(document.querySelectorAll(selector)).map((element) => (element.textContent ?? "").trim());
    const groupTexts = (key: string): string[] =>
      Array.from(document.querySelectorAll(`[data-ux-key="${key}"]`)).flatMap((group) =>
        Array.from(group.querySelectorAll(`[data-ux-key="${SENTENCE_KEY}"]`)).map((p) => (p.textContent ?? "").trim()),
      );
    return {
      personalityTraits: groupTexts(fixedJudgmentUxKey("personality_traits")),
      wealthTexts: groupTexts(fixedJudgmentUxKey("wealth_text")),
      businessTexts: groupTexts(fixedJudgmentUxKey("business_text")),
      reactionTexts: textsOf(REACTION_TEXT_KEYS.map((key) => `[data-ux-key="${key}"]`).join(", ")),
    };
  } finally {
    window.close();
  }
}

/**
 * 결과 페이지를 렌더해 묶음 글과 반응 항목을 읽는다.
 * 반응 항목의 항목 키와 축은 DOM 에 실리지 않아, 같은 결과의 읽기에서 낸 반응 후보(특징 3~4개와 시기 항목)의 글과 맞춰 찾는다.
 * 맞는 후보가 없으면 던진다. `creator` 는 만든 브라우저(소유 쿠키 있음)와 다른 브라우저(쿠키 없음)를 가른다.
 */
export async function observeFixedJudgmentScreen(input: {
  resultId: string;
  locale: AppLocale;
  creator: boolean;
}): Promise<FixedJudgmentScreenObservation> {
  setFixtureCookieHeader(input.creator ? await creatorCookieHeader([input.resultId]) : "");
  const stream = await renderToReadableStream(await resultPageElement(input.locale, input.resultId));
  await stream.allReady;
  const observed = observeFixedJudgmentHtml(await new Response(stream).text());

  const reading = await getResultReadingSource().reading(input.resultId, input.locale, REGRESSION_REFERENCE_TIME);
  if (reading === null) throw new Error(`결과를 읽지 못했습니다: ${input.resultId}`);
  const candidates = [
    ...selectReactionItems(reading.personality.features).map((item) => ({
      itemKey: item.itemKey,
      text: item.text,
      axis: traitAxisOfSource(item.source),
    })),
    { itemKey: timingItemKey(reading.timing.band), text: reading.timing.text, axis: traitAxisOfSource(reading.timing.source) },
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
    personalityTraits: observed.personalityTraits,
    wealthTexts: observed.wealthTexts,
    businessTexts: observed.businessTexts,
    reactionItems,
  };
}
