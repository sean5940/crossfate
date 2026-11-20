/**
 * ADR-0039 6절이 정한 공개 이름이 모두 있는지 확인한다. 값을 정한 상수는 원문과 견준다.
 * 이름은 `.planning/epics/epic-20261116/context/TASK-0a.md` 6절 순서로 든다. `subtypeKindOfFeatures` 는 같은 문서 7절 10 이 더했다.
 * `ReactionList.tsx`·`events.ts` 의 두 줄은 TASK-3 이 칸을 더하면서 표 끝에 넣었다.
 * 상태는 TASK-0a 가 정한 값이다. 「스텁」 은 TASK-3 이 몸체를 채울 심볼이고 「타입」 은 값이 없는 타입 이름이다.
 * `ResultReading` 은 칸 `subtype` 의 `code` 만 빈 문자열이라 「스텁」 으로 적었다.
 * CLI 둘(`calibrate-subtypes.ts`·`dump-subtype-regression.ts`)은 export 이름이 없고 아래 시험이 받는 인자 이름으로 본다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import * as axes from "@crossfate/axes";
import * as narrate from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { subtypeUxKey } from "@/components/result-layout/ux-key";

import * as axesSubtypes from "../../../../packages/axes/src/subtypes";
import * as narrateSubtypes from "../../../../packages/narrate/src/subtypes/subtype-sentences";
import { SUBTYPE_SYSTEM, WEALTH_SECTION_ID } from "../../server/result-view/subtypes";
import { LEGACY_SUBTYPE_RESULTS_PATH, SUBTYPE_REGRESSION_BASE_PATH } from "../subtype-regression";

vi.mock("server-only", () => ({}));

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "스텁" | "타입";

/** 파일(저장소 뿌리 기준)과 그 파일이 내보내야 하는 이름과 상태. */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "packages/axes/src/subtypes.ts",
    [
      ["SUBTYPES_PER_TYPE", "실제"],
      ["SubtypeNumber", "타입"],
      ["SUBTYPE_AXIS_EXCLUDED", "실제"],
      ["SubtypeRule", "타입"],
      ["SUBTYPE_SPEC", "실제"],
      ["isDividedType", "실제"],
      ["subtypeCountOf", "실제"],
      ["Subtype", "타입"],
      ["subtypeOf", "실제"],
      ["chooseSubtypeRule", "실제"],
    ],
  ],
  [
    "packages/narrate/src/subtypes/subtype-sentences.ts",
    [
      ["SubtypeSection", "타입"],
      ["SubtypeSentenceSet", "타입"],
      ["SUBTYPE_SENTENCES", "스텁"],
      ["subtypeSentences", "실제"],
      ["sharedTypeSentences", "실제"],
      ["normalizeSentenceForOverlap", "실제"],
      ["SubtypeOverlap", "타입"],
      ["subtypeSentenceOverlaps", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/subtypes.ts",
    [
      ["SUBTYPE_SYSTEM", "실제"],
      ["SubtypeCode", "타입"],
      ["typeCodeOf", "실제"],
      ["subtypeCodeOf", "실제"],
      ["SUBTYPE_CODES", "실제"],
      ["SUBTYPE_SENTENCE_CODES", "실제"],
      ["variantOfSource", "실제"],
      ["sentenceJudgmentKeyOf", "실제"],
      ["TYPE_SENTENCE_JUDGMENTS", "실제"],
      ["isTypeSentenceSource", "실제"],
      ["typeSentenceIndexOf", "실제"],
      ["isTypeSentenceItemKey", "실제"],
      ["WEALTH_SECTION_ID", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/subtype-reading.ts",
    [
      ["applySubtypeSentences", "스텁"],
      ["SubtypeResultKind", "타입"],
      ["subtypeKindOfFeatures", "실제"],
      ["subtypeResultKindOf", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/reaction-items.ts",
    [
      ["selectReactionItems", "실제"],
      ["personalityBodySentences", "실제"],
    ],
  ],
  ["apps/web/server/result-view/timing-item.ts", [["reactionItemKeysOf", "실제"]]],
  ["apps/web/server/result-view/result-reading-source.ts", [["ResultReading", "스텁"]]],
  [
    "apps/web/server/result-view/result-reading.ts",
    [
      ["ResultReadingOptions", "타입"],
      ["buildResultReading", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/assemble.ts",
    [
      ["SubtypeGroup", "타입"],
      ["SubtypeRun", "타입"],
      ["subtypeRunsOf", "스텁"],
    ],
  ],
  ["apps/web/components/result-layout/ux-key.ts", [["subtypeUxKey", "실제"]]],
  [
    "apps/web/components/result-layout/SectionSentences.tsx",
    [
      ["SectionSentencesProps", "타입"],
      ["SectionSentences", "스텁"],
    ],
  ],
  [
    "apps/web/test-support/subtype-sample.ts",
    [
      ["SubtypeCoverage", "타입"],
      ["subtypeCoverage", "실제"],
      ["subtypeFixtureInputs", "실제"],
      ["SubtypeKindFixture", "타입"],
      ["subtypeKindFixtures", "실제"],
      ["subtypeKindCounts", "실제"],
      ["SUBTYPE_REGRESSION_PAIRS", "실제"],
      ["subtypeSnapshot", "실제"],
      ["countSubtypeChanges", "실제"],
    ],
  ],
  [
    "apps/web/test-support/subtype-regression.ts",
    [
      ["SUBTYPE_REGRESSION_BASE_PATH", "실제"],
      ["LEGACY_SUBTYPE_RESULTS_PATH", "실제"],
      ["PersonalRegression", "타입"],
      ["CompatRegression", "타입"],
      ["SubtypeRegressionBase", "타입"],
      ["readSubtypeRegressionBase", "실제"],
      ["currentSubtypeRegression", "실제"],
      ["diffOutsideSubtype", "실제"],
      ["diffUndivided", "실제"],
      ["diffUnchangedReactions", "실제"],
    ],
  ],
  [
    "apps/web/test-support/subtype-screen.ts",
    [
      ["SubtypeScreenObservation", "타입"],
      ["observeSubtypeScreen", "실제"],
    ],
  ],
  [
    "apps/web/lib/analytics/events.ts",
    [
      ["ANALYTICS_OPTIONAL_PARAMS", "실제"],
      ["ANALYTICS_PARAM_VALUES", "실제"],
    ],
  ],
  ["apps/web/components/reactions/ReactionList.tsx", [["ReactionListItem", "타입"]]],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0039 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}${file}`, "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("한 파일 안에서 표의 이름이 서로 겹치지 않는다", () => {
    const repeated = EXPORT_TABLE.flatMap(([file, names]) =>
      names
        .filter(([name], index) => names.findIndex(([other]) => other === name) !== index)
        .map(([name]) => `${file}:${name}`),
    );
    expect(repeated).toEqual([]);
  });

  it("패키지 진입점이 세부형 모듈의 값을 같은 것으로 내보낸다", () => {
    const fromAxes = Object.keys(axesSubtypes).filter(
      (name) => (axes as Record<string, unknown>)[name] !== (axesSubtypes as Record<string, unknown>)[name],
    );
    const fromNarrate = Object.keys(narrateSubtypes).filter(
      (name) => (narrate as Record<string, unknown>)[name] !== (narrateSubtypes as Record<string, unknown>)[name],
    );
    expect(fromAxes).toEqual([]);
    expect(fromNarrate).toEqual([]);
    // 견준 이름이 없으면 위 두 단언이 빈 목록끼리만 견준다.
    expect(Object.keys(axesSubtypes)).toContain("subtypeOf");
    expect(Object.keys(narrateSubtypes)).toContain("sharedTypeSentences");
  });
});

describe("ADR-0039 이 값을 정한 상수", () => {
  it("세부형은 대유형마다 둘이고 시기 소축 E2·E3 는 가르는 소축 후보에서 빠진다", () => {
    expect(axes.SUBTYPES_PER_TYPE).toBe(2);
    expect(axes.SUBTYPE_AXIS_EXCLUDED).toEqual(["E2", "E3"]);
  });

  it("세부형 문장 출처 이름은 subtype32 이고 재물 구획 id 는 domain_b 다", () => {
    expect(SUBTYPE_SYSTEM).toBe("subtype32");
    expect(WEALTH_SECTION_ID).toBe("domain_b");
  });

  it("세부형 묶음 Key 는 ux.epic_20261116.01 아래 묶음 이름이다", () => {
    expect(subtypeUxKey("subtype_personality")).toBe("ux.epic_20261116.01.subtype_personality");
    expect(subtypeUxKey("subtype_wealth")).toBe("ux.epic_20261116.01.subtype_wealth");
  });

  it("기준 파일과 옛 결과 덤프 경로는 시험 픽스처 폴더 아래다", () => {
    expect(SUBTYPE_REGRESSION_BASE_PATH).toBe("apps/web/test-support/__fixtures__/subtype-regression-base.json");
    expect(LEGACY_SUBTYPE_RESULTS_PATH).toBe("apps/web/test-support/__fixtures__/legacy-subtype-results.json");
  });

  it("calibrate-subtypes 는 --out 과 --check 를 받고 dump-subtype-regression 은 기준 커밋·두 출력·두 대조 인자를 받는다", () => {
    const calibrate = readFileSync(`${REPO_ROOT}apps/web/scripts/calibrate-subtypes.ts`, "utf8");
    const dump = readFileSync(`${REPO_ROOT}apps/web/scripts/dump-subtype-regression.ts`, "utf8");
    expect(calibrate).toContain("--out");
    expect(calibrate).toContain("--check");
    for (const arg of ['"base-commit"', "out:", '"legacy-out"', "check:", '"check-all"']) expect(dump).toContain(arg);
  });
});
