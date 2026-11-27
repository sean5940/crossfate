import type { TypeKey } from "@crossfate/axes";
import { typePageSentences, type TypePageSection } from "@crossfate/narrate";

import { isDividedType } from "../../../../packages/axes/src/subtypes";
import type { ReadingSentence, ResultReading } from "./result-reading-source";
import { typeSentenceIndexOf } from "./subtypes";

export type ResultSectionId = string;

/**
 * 결과 구획 id 가 같은 자료를 읽는 유형 페이지 절이다. 여기에 없는 구획은 유형 페이지와 문장을 나누지 않는다.
 * 성격 구획 id 는 `assemble.ts` 의 `PERSONALITY_SECTION_ID` 이고 나머지는 `result-reading.ts` 의 영역 구획 id 다.
 */
export const RESULT_SECTION_TYPE_PAGE_SECTION: Readonly<Partial<Record<ResultSectionId, TypePageSection>>> = {
  personality_features: "personality",
  domain_c: "love",
  domain_d: "career",
  domain_b: "wealth",
  domain_e: "flow",
};

/** 유형 페이지 문장 자료가 있는 로캘이다. 그 밖 로캘은 문장을 바꾸지 않는다. */
function isTypePageLocale(locale: string): locale is "ko" | "en" {
  return locale === "ko" || locale === "en";
}

/**
 * 나눌 수 없는 대유형 결과의 공용 문장을 유형 페이지 문장으로 바꾼다(ADR-0053 2.2).
 * 대응표에 든 구획에서 유형 단위 문장(`typeSentenceIndexOf` 가 순번을 내는 문장)의 글만
 * `typePageSentences(typeKey, 대응 절, 로캘)` 의 같은 순번 글로 바꾼다. 출처·순서·문장 수는 그대로다.
 * 나눌 수 있는 대유형이거나 ko·en 밖 로캘이면 받은 읽기를 그대로 돌려준다. 이미 따른 읽기에 다시 불러도 같은 값이다.
 */
export function followTypePageSentences(reading: ResultReading, typeKey: TypeKey): ResultReading {
  if (isDividedType(typeKey) || !isTypePageLocale(reading.locale)) return reading;
  const locale = reading.locale;

  const follow = (sentences: readonly ReadingSentence[], section: TypePageSection): ReadingSentence[] => {
    const page = typePageSentences(typeKey, section, locale);
    return sentences.map((sentence) => {
      const index = typeSentenceIndexOf(sentence.source, section);
      const text = index === null ? undefined : page[index];
      return text === undefined || text === sentence.text ? sentence : { ...sentence, text };
    });
  };

  return {
    ...reading,
    personality: {
      features: follow(reading.personality.features, "personality"),
      others: follow(reading.personality.others, "personality"),
    },
    sections: reading.sections.map((section) => {
      const pageSection = section.kind === "sentences" ? RESULT_SECTION_TYPE_PAGE_SECTION[section.id] : undefined;
      return section.kind === "sentences" && pageSection !== undefined
        ? { ...section, sentences: follow(section.sentences, pageSection) }
        : section;
    }),
  };
}
