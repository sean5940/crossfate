// @vitest-environment node
/**
 * 언어를 바꿔도 뽑기 결과가 같고 표현 자료가 확률에 손대지 않는지 보는 인수 테스트다. TC-local-expressions-006 을 본다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { OMIKUJI_EXPRESSION_FILES, featureExpressions, omikujiExpressions } from "@/content/expressions/index";
import { OMIKUJI_SLIP_GRADES, OMIKUJI_SLIP_GRADE_WEIGHTS } from "@/content/omikuji/slips.ko";
import { drawLocalizedSlip } from "@/server/omikuji/localized-draw";
import { seedOfRequestKey } from "@/test-support/request-key-seed";
import { createSeededRandom } from "@/test-support/seeded-random";

import { drawFieldPaths, drawFieldsInSource } from "./support/expression-tables";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const REPO_ROOT = resolve(import.meta.dirname, "../../..");
const LOCALES = ["ko", "en", "ja"] as const;
const REQUEST_KEYS = Array.from({ length: 1_000 }, (_, at) => `req-${String(at).padStart(4, "0")}`);
/** 자유도 9, 유의수준 0.0001 의 카이제곱 기각값이다. */
const CHI_SQUARE_LIMIT = 33.72;

describe("TC-local-expressions-006 언어와 뽑기 결과", () => {
  it("TC-local-expressions-006 같은 요청 키는 세 언어에서 같은 등급과 막대 번호를 내고 등급 빈도가 확률표를 따르며 표현 자료에 확률 칸이 없다", () => {
    const counts = new Map<string, number>(OMIKUJI_SLIP_GRADES.map((grade) => [grade, 0]));
    const mismatched: string[] = [];
    for (const requestKey of REQUEST_KEYS) {
      const picks = LOCALES.map((locale) => {
        const random = createSeededRandom(seedOfRequestKey(requestKey));
        const { outcome } = drawLocalizedSlip({ requestKey, locale, random });
        // 같은 키의 세 결과는 같은 뽑기다. 모아 세면 카이제곱 통계량이 세 배가 되므로 한국어 결과만 센다.
        if (locale === "ko") counts.set(outcome.grade, (counts.get(outcome.grade) ?? 0) + 1);
        return `${outcome.grade}:${outcome.stickNo}`;
      });
      if (new Set(picks).size !== 1) mismatched.push(`${requestKey} ${picks.join(" ")}`);
    }
    expect(mismatched, "언어마다 결과가 다른 요청 키").toEqual([]);
    expect([...counts.values()].filter((count) => count > 0).length, "나온 등급 수").toBeGreaterThanOrEqual(2);

    const drawn = REQUEST_KEYS.length;
    expect([...counts.values()].reduce((sum, count) => sum + count, 0), "빈도 합").toBe(1_000);
    const weightSum = OMIKUJI_SLIP_GRADES.reduce((sum, grade) => sum + OMIKUJI_SLIP_GRADE_WEIGHTS[grade], 0);
    const expected = OMIKUJI_SLIP_GRADES.map((grade) => (drawn * OMIKUJI_SLIP_GRADE_WEIGHTS[grade]) / weightSum);
    const sparse = expected.filter((value) => value < 5).length;
    if (sparse > 0) console.info(`기대값이 5 미만인 등급 ${sparse}개`);
    const chiSquare = OMIKUJI_SLIP_GRADES.reduce((sum, grade, at) => {
      const want = expected[at] ?? 0;
      return sum + ((counts.get(grade) ?? 0) - want) ** 2 / want;
    }, 0);
    expect(chiSquare, "카이제곱 적합도").toBeLessThanOrEqual(CHI_SQUARE_LIMIT);

    expect(drawFieldPaths({ grades: { daikichi: { weight: 1 } } }), "확률 칸 검사기 대조").toEqual(["grades.daikichi.weight"]);
    expect(drawFieldsInSource("{ grades: { daikichi: { weight: 1 } } }"), "원문 검사기 대조").toHaveLength(1);
    for (const locale of ["en", "ja"] as const) {
      expect(drawFieldPaths(omikujiExpressions(locale)), `${locale} 뽑기 자료의 확률 칸`).toEqual([]);
      expect(drawFieldPaths(featureExpressions(locale)), `${locale} 기능 자료의 확률 칸`).toEqual([]);
    }
    // 뽑기 조립 파일 다섯, 글 파일 넷(영어는 조립 파일에 글이 있다), 기능 소개 둘이다.
    expect(OMIKUJI_EXPRESSION_FILES, "자료 파일 수").toHaveLength(11);
    for (const file of OMIKUJI_EXPRESSION_FILES) {
      expect(drawFieldsInSource(readFileSync(resolve(REPO_ROOT, file), "utf8")), `${file} 원문의 확률 칸`).toEqual([]);
    }
  });
});
