import { pack } from "@crossfate/narrate";

import { buildReadingBundle } from "../result-view/result-reading";
import { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } from "./selection-snapshot";

export interface KoreanSentence {
  key: string;
  text: string;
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

  for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
    const { reading } = buildReadingBundle(input, "ko", SELECTION_REFERENCE_TIME);
    const sections: [string, readonly { text: string }[]][] = [
      ["year_fortune", reading.yearFortune],
      ["month_fortune", reading.monthFortune],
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
