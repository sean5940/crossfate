// @vitest-environment node
/**
 * 하위 경로 `@crossfate/engines/date-tools` 가 내보내는 이름과 설계가 정한 상수 값을 고정한다(Product ADR-0071 6절).
 * 인수 시험이 이 이름들로 컴파일되므로 이름이 빠지거나 상수가 바뀌면 여기서 먼저 걸린다.
 * 함수가 돌려주는 값은 여기서 보지 않는다. 계산을 채우는 쪽의 시험이 본다.
 */

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import * as dateTools from "../../date-tools";

const REPO_ROOT = new URL("../../../../../", import.meta.url);

const FUNCTION_NAMES = [
  "solarToLunar",
  "isSonFreeDay",
  "computeManseTable",
  "dailyIljin",
  "todayKst",
  "pickTaekil",
  "listAllTextTemplates",
] as const;

describe("date-tools 공개 이름", () => {
  it.each(FUNCTION_NAMES)("%s 는 함수다", (name) => {
    expect(dateTools[name]).toBeTypeOf("function");
  });
});

describe("date-tools 상수", () => {
  it("음력 변환 범위는 1900-01-31 부터 2100-12-31 까지다", () => {
    expect(dateTools.LUNAR_TABLE_RANGE).toEqual({ from: "1900-01-31", to: "2100-12-31" });
  });

  it("지장간은 열두 지지마다 여기·중기·정기 순이다", () => {
    expect(dateTools.HIDDEN_STEMS).toEqual({
      자: ["임", "계"],
      축: ["계", "신", "기"],
      인: ["무", "병", "갑"],
      묘: ["갑", "을"],
      진: ["을", "계", "무"],
      사: ["무", "경", "병"],
      오: ["병", "기", "정"],
      미: ["정", "을", "기"],
      신: ["무", "임", "경"],
      유: ["경", "신"],
      술: ["신", "정", "무"],
      해: ["무", "갑", "임"],
    });
  });

  it("십신 열 개의 표시 이름은 십신 한글 이름과 같다", () => {
    expect(dateTools.TEN_GOD_LABEL_KO).toEqual({
      비견: "비견",
      겁재: "겁재",
      식신: "식신",
      상관: "상관",
      편재: "편재",
      정재: "정재",
      편관: "편관",
      정관: "정관",
      편인: "편인",
      정인: "정인",
    });
  });

  it("택일은 한 달에 다섯 날까지 고른다", () => {
    expect(dateTools.TAEKIL_MAX_PICKS).toBe(5);
  });

  it("택일 규칙은 목적마다 좋게 보는 십신과 손 없는 날 조건을 둔다", () => {
    expect(dateTools.TAEKIL_RULES).toEqual({
      move: { favored: ["정인", "편인", "정재", "식신"], sonFree: "required" },
      marriage: { favored: ["정재", "정관", "정인"], sonFree: "preferred" },
      opening: { favored: ["식신", "정재", "편재"], sonFree: "preferred" },
      contract: { favored: ["정관", "정인", "정재"], sonFree: "preferred" },
    });
  });
});

describe("새로 더한 경로 목록", () => {
  // 목록이 비면 아래 파일 확인이 아무것도 보지 않고 통과하므로 진입점이 들어 있는지 먼저 본다.
  it("진입점과 이 시험 파일을 담는다", () => {
    expect(dateTools.MANSE_DAILY_TAEKIL_NEW_PATHS).toEqual(
      expect.arrayContaining([
        "packages/engines/src/date-tools.ts",
        "packages/engines/src/manse/__tests__/date-tools-exports.test.ts",
      ]),
    );
  });

  it("모든 경로가 실제 파일이다", () => {
    const missing = dateTools.MANSE_DAILY_TAEKIL_NEW_PATHS.filter(
      (path) => !existsSync(fileURLToPath(new URL(path, REPO_ROOT))),
    );
    expect(missing).toEqual([]);
  });
});
