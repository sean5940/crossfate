import { TYPE_KEYS, kstYear } from "@crossfate/axes";
import { SUBTYPE_SENTENCES, TIMING_NEUTRAL_SENTENCES, TYPE_PAGE_FIXES, fmt, pack, type Locale } from "@crossfate/narrate";

import { buildReadingBundle } from "../result-view/result-reading";
import { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } from "./selection-snapshot";

export interface KoreanSentence {
  key: string;
  text: string;
}

interface YearMeaning {
  headline: string;
  year: string;
}

/**
 * 올해 운세 글로 고를 수 있는 모든 완성 글. 십신별 값 열 개와 대체 값 하나다.
 * thisYearLine 과 같은 식으로 만들고 연도는 선택 기준 시각의 해를 쓴다.
 */
export function listYearFortuneTexts(locale: Locale): readonly KoreanSentence[] {
  const f = pack(locale).fortune;
  const year = kstYear(SELECTION_REFERENCE_TIME);
  const meanings: [string, YearMeaning][] = [
    ...Object.entries(f.stages as Record<string, YearMeaning>).map(
      ([tenGod, meaning]): [string, YearMeaning] => [`fortune.stages.${tenGod}`, meaning],
    ),
    ["fortune.plain", f.plain],
  ];
  return meanings.map(([key, meaning]) => ({
    key,
    text: fmt(f.thisYear, { year, headline: meaning.headline, body: meaning.year }),
  }));
}

let cached: readonly KoreanSentence[] | undefined;

/** 사전 파일 안에서 문장 목록에 넣지 않는 경로. 접힘 안 설명과 교차 비교 문장이다. */
function isExcluded(file: string, path: readonly string[]): boolean {
  if (file === "axes") return path[1] === "about";
  if (file === "profile") return path[0] === "systemLine" || path[0] === "strong" || path[0] === "weak";
  return false;
}

function collect(file: string, value: unknown, path: string[], out: KoreanSentence[]): void {
  if (isExcluded(file, path)) return;
  if (typeof value === "string") {
    out.push({ key: `${file}.${path.join(".")}`, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => collect(file, item, [...path.slice(0, -1), `${path[path.length - 1] ?? ""}[${i}]`], out));
  } else if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) collect(file, v, [...path, k], out);
  }
}

/**
 * 무료 개인 결과 한국어 문장 전체. 범위 안 사전 값과 픽스처 입력별로 고른 문장의 완성 글을 낸다.
 * 같은 글은 먼저 나온 key 로 한 번만 낸다.
 */
export function listKoreanResultSentences(): readonly KoreanSentence[] {
  if (cached !== undefined) return cached;

  const ko = pack("ko");
  const raw: KoreanSentence[] = [];
  const files = { types: ko.types, domains: ko.domains, axes: ko.axes, fortune: ko.fortune, profile: ko.profile };
  for (const [file, dict] of Object.entries(files)) {
    for (const [k, v] of Object.entries(dict)) collect(file, v, [k], raw);
  }

  // 세부형 문장은 개인 결과의 성격·재물 문장을 바꿔 들어가므로 같은 문체 검사를 받는다(ADR-0039 2.3).
  for (const typeKey of TYPE_KEYS) {
    SUBTYPE_SENTENCES.ko[typeKey]?.forEach((set, index) => {
      for (const section of ["personality", "wealth"] as const) {
        set[section].forEach((text, i) => raw.push({ key: `subtype.${typeKey}.${index + 1}.${section}[${i}]`, text }));
      }
    });
  }

  // 유형 페이지 새 문장은 나눌 수 없는 대유형 결과의 공용 문장을 바꿔 들어가므로 같은 문체 검사를 받는다(ADR-0053 2.1).
  for (const [typeKey, sections] of Object.entries(TYPE_PAGE_FIXES.ko)) {
    for (const [section, slots] of Object.entries(sections ?? {})) {
      for (const [index, text] of Object.entries(slots ?? {})) raw.push({ key: `typePageFix.${typeKey}.${section}[${index}]`, text });
    }
  }

  // 시기 중립 문장은 제목과 반대인 문장 자리에 들어가므로 같은 문체 검사를 받는다(ADR-0073 2.2).
  for (const { code, text } of Object.values(TIMING_NEUTRAL_SENTENCES.ko)) raw.push({ key: `timing.${code}`, text });

  for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
    const { reading } = buildReadingBundle(input, "ko", SELECTION_REFERENCE_TIME);
    const sections: [string, readonly { text: string }[]][] = [
      ["year_fortune", reading.yearFortune],
      ["personality_features", reading.personality.features],
      ["personality_others", reading.personality.others],
      ...reading.sections.flatMap((s): [string, readonly { text: string }[]][] =>
        s.kind === "sentences" ? [[s.id, s.sentences]] : [],
      ),
    ];
    for (const [sectionId, sentences] of sections) {
      sentences.forEach((s, i) => raw.push({ key: `rendered:${id}:${sectionId}:${i}`, text: s.text }));
    }
  }

  const seen = new Set<string>();
  cached = raw.filter((s) => {
    if (seen.has(s.text)) return false;
    seen.add(s.text);
    return true;
  });
  return cached;
}
