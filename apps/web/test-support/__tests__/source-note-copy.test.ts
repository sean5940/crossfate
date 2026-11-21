/**
 * 근거 보기 출처 줄의 한국어 문구가 ADR-0019 해요체와 금지 표현 검사를 지나는지 본다(ADR-0040 6절, V 한국어 문구).
 * 검사 대상은 대조표 `literature` 행의 한국어 요지와 i18n 고정 문구의 자체 해석 문장이다.
 * 지금은 대조표에 `literature` 행이 없어 요지는 비어 있고 자체 해석 문장만 돈다.
 */
import { JUDGMENT_AUDIT } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import resultDictionary from "@/i18n/epic-20261104-result.json";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { ADVICE_BANNED_PHRASES_KO, countBannedMatches } from "@/server/fortune-calendar/lotto-copy";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

interface Surface {
  name: string;
  text: string;
}

/** docs/conventions.md 7번 섹션이 결과 겉면에 막는 AI 투 표현이다. 영역 풀이 검사(`narrate.test.ts`)가 같은 목록을 따로 들고 있다. */
const AI_TONE_PHRASES_KO = [
  "뜻입니다",
  "로 봅니다",
  "형태예요",
  "형태입니다",
  "타고났습니다",
  "유일한",
  "드문 유형",
  "이 유형",
  "최대의 적",
  "관건",
  "커리어",
  "번아웃",
  "능력치",
  "협상력",
  "다만",
];

/** 합쇼체 끝맺음과 금지 표현을 문장마다 한 줄씩 낸다. */
function copyErrors(surfaces: readonly Surface[]): string[] {
  const formal = surfaces.flatMap(({ name, text }) =>
    findFormalEndings(text).map(({ matched }) => `합쇼체 ${matched}: ${name}`),
  );
  const banned = countBannedMatches(surfaces, [...AI_TONE_PHRASES_KO, ...ADVICE_BANNED_PHRASES_KO]).hits.map(
    ({ name, phrase }) => `금지 표현 ${phrase}: ${name}`,
  );
  return [...formal, ...banned];
}

function koreanSurfaces(): Surface[] {
  const gists = JUDGMENT_AUDIT.flatMap((row) =>
    row.source?.kind === "literature" ? [{ name: `${row.system} gist`, text: row.source.gist.ko }] : [],
  );
  return [...gists, { name: "sourceNote.selfInterpretation", text: resultDictionary.ko.sourceNote.selfInterpretation }];
}

describe("출처 줄 한국어 문구 검사", () => {
  it("source note copy passes korean sentence guard", () => {
    expect(copyErrors(koreanSurfaces())).toEqual([]);
  });

  it("합쇼체로 끝나거나 금지 표현이 든 문장이면 검사가 위반을 문장마다 낸다", () => {
    const errors = copyErrors([
      { name: "합쇼체 문장", text: "이 책은 재성을 먼저 본다고 풀이합니다." },
      { name: "투자 권유 문장", text: "이 책은 주식을 먼저 보라고 해요." },
      { name: "깨끗한 문장", text: "이 책은 재성을 먼저 본다고 말해요." },
    ]);

    expect(errors).toEqual(["합쇼체 합니다: 합쇼체 문장", "금지 표현 주식: 투자 권유 문장"]);
  });

  it("자체 해석 문장이 시험이 자체 해석 표기를 찾는 낱말을 담고 라벨이 고정 문구와 같다", () => {
    expect(resultDictionary.ko.sourceNote.selfInterpretation).toContain("교차운세 자체 해석");
    expect(resultDictionary.en.sourceNote.selfInterpretation).toContain("Crossfate's own interpretation");
    expect([resultDictionary.ko.sourceNote.label, resultDictionary.en.sourceNote.label]).toEqual(["따른 문헌", "Source"]);
  });
});
