// @vitest-environment node
/**
 * 신년 글 전체를 보는 인수 시험(TC-newyear-tojeong-ddi-004·007·008).
 * 144괘 글이 모두 모인 뒤에야 004 와 008 이 통과한다.
 *
 * 2026-12-29: 삼재가 아닌 해의 글을 「삼재 아님으로 나와요」 에서 「삼재가 아니에요」 로 고쳤다. 글마다 그 단계를 밝힌다는 약속은 그대로다.
 */
import { describe, expect, it, vi } from "vitest";

import { listYearFortuneTexts } from "@/server/results/korean-sentences";

import { ALL_GUA_KEYS, DDI_NAMES } from "../../../packages/engines/src/index";
import type { SamjaeStage } from "../../../packages/engines/src/index";
import {
  BASIS_SPLIT_TEXT,
  DDI_BASIS_TEXT,
  DDI_YEAR_READINGS,
  ddiYearReading,
  listNewyearTexts,
  NEWYEAR_DISCLAIMER,
  SAMJAE_STAGE_TEXTS,
  TOJEONG_BASIS_TEXT,
  TOJEONG_READINGS,
  tojeongReading,
} from "../../../packages/narrate/src/index";
import { hasSeol, inspectReadings } from "./support/reading-checks";

vi.setConfig({ testTimeout: 60_000 });

const BRANCHES = Array.from({ length: 12 }, (_, branch) => branch);
const STAGES: readonly SamjaeStage[] = ["none", "deul", "nul", "nal"];
const DDI_CALLS = BRANCHES.flatMap((branch) =>
  STAGES.flatMap((stage) => [false, true].map((split) => ({ branch, stage, split }))),
);

/** 테스트 계획 TC-newyear-tojeong-ddi-008 의 금지 낱말. 부분 문자열로 찾는다. */
const FORBIDDEN_WORDS = [
  "죽음", "죽을", "죽는", "사망", "횡사", "객사", "사고", "질병", "병에 걸", "중병", "불치",
  "수술", "입원", "병원", "투자", "주식", "코인", "가상화폐", "부동산", "대출", "매수", "매도",
  "로또", "재앙", "저주", "파멸", "파산", "망한다", "큰일 난다", "피를 본", "흉사", "화를 당",
] as const;

const OVERLAP_LENGTH = 20;

const collapse = (text: string) => text.replace(/\s+/g, " ").trim();

/** 문장 끝 부호와 줄바꿈 뒤에서 자른다. 줄바꿈이 공백으로 줄기 전에 먼저 자른다. */
const sentencesOf = (text: string) =>
  text
    .split(/(?<=[.!?。\n])/)
    .map(collapse)
    .filter((sentence) => sentence !== "");

function windowsOf(text: string): string[] {
  const points = [...collapse(text)];
  return Array.from({ length: Math.max(0, points.length - OVERLAP_LENGTH + 1) }, (_, start) =>
    points.slice(start, start + OVERLAP_LENGTH).join(""),
  );
}

describe("신년 글", () => {
  it("TC-newyear-tojeong-ddi-004 144괘 모두에 총평과 열두 달 글이 있고 1,872 조각 가운데 글자까지 같은 조각이 없다", () => {
    for (const key of ["999", "000", ""]) {
      expect(() => tojeongReading(key), `없는 키 「${key}」`).not.toThrow();
      expect(tojeongReading(key), `없는 키 「${key}」`).toEqual({ ok: false, error: "unknown_gua" });
    }

    const { pieces, problems } = inspectReadings(ALL_GUA_KEYS);
    expect(problems.length, problems.slice(0, 20).join("\n")).toBe(0);
    expect(pieces).toHaveLength(1_872);
    expect(new Set(pieces).size).toBe(1_872);
    expect(Object.keys(TOJEONG_READINGS).sort()).toEqual([...ALL_GUA_KEYS].sort());
  });

  it("TC-newyear-tojeong-ddi-007 2027 띠 글 열둘이 서로 다르고 띠 이름과 「2027」 을 담으며 삼재 단계 글 넷과 갈림 설명 글이 정해진 낱말을 담는다", () => {
    for (const year of [2026, 2028]) {
      expect(() => ddiYearReading(0, year, "none", false), `${year}년`).not.toThrow();
      expect(ddiYearReading(0, year, "none", false), `${year}년`).toEqual({ ok: false, error: "no_text_for_year" });
    }

    const yearTexts = new Map<number, Set<string>>();
    for (const { branch, stage, split } of DDI_CALLS) {
      const name = `띠 ${branch}, ${stage}, 갈림 ${split}`;
      const result = ddiYearReading(branch, 2027, stage, split);
      expect(result, name).toMatchObject({
        ok: true,
        samjaeText: SAMJAE_STAGE_TEXTS[stage],
        splitText: split ? BASIS_SPLIT_TEXT : null,
      });
      if (!result.ok) continue;
      yearTexts.set(branch, (yearTexts.get(branch) ?? new Set()).add(result.yearText));
    }

    // 띠마다 글이 하나뿐이어야 단계와 갈림에 따라 글이 바뀌지 않는 것이다.
    const texts = BRANCHES.map((branch) => {
      const variants = [...(yearTexts.get(branch) ?? [])];
      expect(variants, `띠 ${branch} 의 글`).toHaveLength(1);
      return variants[0]!;
    });
    texts.forEach((text, branch) => {
      expect(text.trim(), `띠 ${branch}`).not.toBe("");
      expect(text, `띠 ${branch}`).toContain(DDI_NAMES[branch]!);
      expect(text, `띠 ${branch}`).toContain("2027");
    });
    expect(new Set(texts).size).toBe(12);

    expect(SAMJAE_STAGE_TEXTS.deul).toContain("들삼재");
    expect(SAMJAE_STAGE_TEXTS.nul).toContain("눌삼재");
    expect(SAMJAE_STAGE_TEXTS.nal).toContain("날삼재");
    expect(SAMJAE_STAGE_TEXTS.none).toContain("삼재가 아니에요");
    expect(BASIS_SPLIT_TEXT).toContain("입춘");
    expect(hasSeol(BASIS_SPLIT_TEXT), "갈림 설명 글의 「설」").toBe(true);
  });

  it("TC-newyear-tojeong-ddi-008 모든 결과에 기준 설명 글과 오락·참고용 문장이 있고 금지 낱말과 fortune-calendar 올해 운세 글과의 겹침이 0건이다", () => {
    const newyearTexts = listNewyearTexts();

    // (1) 목록에 모든 글이 든다.
    const gwaPieces = Object.values(TOJEONG_READINGS).flatMap(({ overview, months }) => [overview, ...months]);
    const ddiTexts = DDI_YEAR_READINGS[2027] ?? [];
    expect(gwaPieces).toHaveLength(1_872);
    expect(ddiTexts).toHaveLength(12);
    const required = [
      ...gwaPieces,
      ...ddiTexts,
      ...STAGES.map((stage) => SAMJAE_STAGE_TEXTS[stage]),
      BASIS_SPLIT_TEXT,
      TOJEONG_BASIS_TEXT,
      DDI_BASIS_TEXT,
      NEWYEAR_DISCLAIMER,
    ];
    const listed = new Set(newyearTexts);
    expect(required.filter((text) => !listed.has(text))).toEqual([]);

    // (2) 결과마다 기준 설명 글과 오락·참고용 문장이 있다.
    for (const key of ALL_GUA_KEYS) {
      const result = tojeongReading(key);
      expect(result, key).toMatchObject({ ok: true });
      if (!result.ok) continue;
      for (const word of ["상괘", "중괘", "하괘", "태세"]) expect(result.basisText, key).toContain(word);
      for (const word of ["오락", "참고"]) expect(result.disclaimer, key).toContain(word);
    }
    for (const { branch, stage, split } of DDI_CALLS) {
      const name = `띠 ${branch}, ${stage}, 갈림 ${split}`;
      const result = ddiYearReading(branch, 2027, stage, split);
      expect(result, name).toMatchObject({ ok: true });
      if (!result.ok) continue;
      expect(result.basisText, name).toContain("입춘");
      expect(hasSeol(result.basisText), `${name}: 기준 설명 글의 「설」`).toBe(true);
      for (const word of ["오락", "참고"]) expect(result.disclaimer, name).toContain(word);
    }

    // (3) 금지 낱말이 없다.
    const forbidden = newyearTexts.flatMap((text, index) =>
      FORBIDDEN_WORDS.filter((word) => text.includes(word)).map((word) => `${index}번 글 「${text.slice(0, 20)}」: ${word}`),
    );
    expect(forbidden).toEqual([]);

    // (4) 올해 운세 글과 같은 문장도, 이어진 20자가 같은 구간도 없다.
    const yearFortuneTexts = listYearFortuneTexts("ko").map(({ text }) => text);
    expect(yearFortuneTexts.length, "견줄 올해 운세 글").toBeGreaterThan(0);
    const fortuneSentences = new Set(yearFortuneTexts.flatMap(sentencesOf));
    const fortuneWindows = new Set(yearFortuneTexts.flatMap(windowsOf));
    expect(fortuneWindows.size, "견줄 20자 구간").toBeGreaterThan(0);
    expect(newyearTexts.flatMap(sentencesOf).filter((sentence) => fortuneSentences.has(sentence))).toEqual([]);
    expect(newyearTexts.flatMap(windowsOf).filter((window) => fortuneWindows.has(window))).toEqual([]);
  });
});
