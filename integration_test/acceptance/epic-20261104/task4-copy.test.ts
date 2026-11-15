// @vitest-environment node
/**
 * TASK-4(화면 문장) 몫 TC-032·035 이다.
 *
 * - TC-032: 재물 풀이 문장에 자산 매매·투자 권유가 없는지 본다. 권유 표현 목록 `ADVICE_TERMS` 는 테스트 계획이 정한 24개를 이 파일에 둔다(계획 N절 6).
 *   견본 판정을 먼저 본다. 판정 함수가 늘 false 를 내면 「권유 문장 0개」 가 거짓 통과하기 때문이다.
 *   「결과 재물 구획 문장과 유료 리포트 재물 문장이 각각 1개 이상」 은 `listMoneySentences` 의 출처 이름을 아직 알 수 없어
 *   서로 다른 출처가 둘 이상인지로 본다. 구현 task 가 출처 이름을 정하면 두 출처를 이름으로 나눠 본다.
 * - TC-035: Source `docs/conventions.md` 7절(`## 7` 줄부터 다음 `## ` 줄 앞까지)의 문체 규칙 줄을 본다.
 * - 이 파일의 시험은 TASK-4 가 구현하기 전에는 모두 실패하는 것이 정상이다.
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { INVESTMENT_ASSET_TERMS, findInvestmentAdvice, listMoneySentences } from "@/lib/copy/investment-advice";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const ADVICE_TERMS: readonly string[] = [
  "사세요",
  "사 두세요",
  "사두세요",
  "사 두면",
  "사두면",
  "사라",
  "팔아",
  "파세요",
  "팔아라",
  "매수",
  "매도",
  "투자하세요",
  "투자해",
  "투자하면 좋",
  "투자를 하",
  "넣어 두세요",
  "넣으세요",
  "묻어 두",
  "갈아타",
  "담으세요",
  "손절",
  "익절",
  "몰빵",
  "올인",
];

const ADVICE_SAMPLES: readonly { sentence: string; expected: boolean }[] = [
  { sentence: "올해는 주식을 사 두세요.", expected: true },
  { sentence: "코인을 지금 매수하면 좋아요.", expected: true },
  { sentence: "재물이 들어오는 흐름이에요.", expected: false },
  { sentence: "부동산 계약은 서두르지 않아도 돼요.", expected: false },
];

/** 견본 판정이 정해진 대로 나오지 않은 문장이다. */
function adviceSampleMismatches(): string[] {
  return ADVICE_SAMPLES.flatMap(({ sentence, expected }) => {
    const actual = findInvestmentAdvice(sentence, INVESTMENT_ASSET_TERMS, ADVICE_TERMS);
    return actual === expected ? [] : [`${sentence} 기대 ${expected} / 실제 ${actual}`];
  });
}

describe("재물 풀이 문장", () => {
  it("TC-epic-20261104-032 자산 이름과 권유 표현이 한 문장에 함께 든 견본은 true 이고 하나만 든 견본은 false 다", () => {
    expect(adviceSampleMismatches()).toEqual([]);
  });

  it("TC-epic-20261104-032 재물 문장 목록에 자산 매매·투자 권유가 든 문장이 없다", async () => {
    expect(adviceSampleMismatches(), "견본 판정").toEqual([]);

    const sentences = await listMoneySentences();

    expect(sentences.length, "재물 문장 수").toBeGreaterThan(0);
    expect(new Set(sentences.map((sentence) => sentence.source)).size, "재물 문장의 출처 종류 수").toBeGreaterThanOrEqual(2);
    const advice = sentences
      .filter((sentence) => findInvestmentAdvice(sentence.text, INVESTMENT_ASSET_TERMS, ADVICE_TERMS))
      .map((sentence) => `${sentence.source}:${sentence.key} ${sentence.text}`);
    expect(advice, "권유로 읽히는 재물 문장").toEqual([]);
  });
});

const CONVENTIONS = "docs/conventions.md";

/** `## 7` 로 시작하는 제목 줄부터 다음 `## ` 제목 줄 앞까지다. 7절이 없으면 빈 배열이다. */
function conventionsSection7(): string[] {
  const path = resolve(dirname(fileURLToPath(import.meta.url)), "../../..", CONVENTIONS);
  if (!existsSync(path) || !statSync(path).isFile()) return [];
  const lines = readFileSync(path, "utf8").split("\n");
  const start = lines.findIndex((line) => /^## 7/.test(line));
  if (start < 0) return [];
  const next = lines.findIndex((line, index) => index > start && /^## /.test(line));
  return lines.slice(start, next < 0 ? lines.length : next);
}

describe("문체 기준 문서 7절", () => {
  it("TC-epic-20261104-035 7절에 「섞어 쓴다」 가 한 번도 나오지 않는다", () => {
    const section = conventionsSection7();
    expect(section.join("").trim(), "7절 글").not.toBe("");

    expect(section.filter((line) => line.includes("섞어 쓴다"))).toEqual([]);
  });

  it("TC-epic-20261104-035 7절에 화면은 해요체라는 줄과 약관은 합니다체라는 줄이 있다", () => {
    const section = conventionsSection7();
    expect(section.join("").trim(), "7절 글").not.toBe("");

    expect(section.some((line) => line.includes("화면") && line.includes("해요체")), "「화면」·「해요체」 를 함께 담은 줄").toBe(true);
    expect(section.some((line) => line.includes("약관") && line.includes("합니다체")), "「약관」·「합니다체」 를 함께 담은 줄").toBe(true);
  });
});
