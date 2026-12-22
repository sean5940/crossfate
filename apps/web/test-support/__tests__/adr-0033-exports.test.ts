/**
 * ADR-0033 6절이 정한 공개 이름이 모두 있는지 확인한다. 값을 정한 상수와 경로는 원문과 견준다.
 * 이름은 `.planning/epics/epic-20261115/context/TASK-0a.md` 2절 순서로 든다. 이 표가 PR 본문 V2 표(심볼마다 실제·스텁 한 줄)의 출처다.
 * 상태는 이 task 가 낸 값이다. 「스텁」 은 TASK-1·TASK-2 가 채울 자리이고 「타입」 은 값이 없는 타입 이름이다.
 * TASK-1 이 절기 표·`jieEntry`·`solarTermDriftMinutes`·`computePillars`·`pillarBasisOf`·`pillarsSeenByJudgments` 를 채워 「실제」 로 옮겼다.
 * 6절의 `SectionSentences`·`FoldedSectionModel.groupRuns`·시험 `sentence data equals audit after`·`solar term table is well formed` 는
 * task 2절이 이 task 에서 제외한 것이라 표에 없다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { fixedJudgmentUxKey } from "@/components/result-layout/ux-key";

import { JUDGMENT_GOLDEN_PATH } from "../judgment-golden";
import { REGRESSION_BASE_PATH } from "../judgment-regression";
import { LEGACY_JUDGMENT_RESULTS_PATH } from "../legacy-results";
import { PILLAR_GOLDEN_PATH } from "../pillar-golden";

vi.mock("server-only", () => ({}));

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "스텁" | "타입";

/** 파일(저장소 뿌리 기준)과 그 파일이 내보내야 하는 이름과 상태. */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "packages/engines/src/solar-term-table.generated.ts",
    [
      ["JieTermId", "타입"],
      ["SolarTermEntry", "타입"],
      ["SolarTermTable", "타입"],
      ["SOLAR_TERM_TABLE", "실제"],
    ],
  ],
  [
    "packages/engines/src/solarTerms.ts",
    [
      ["SolarTermBasis", "타입"],
      ["jieEntry", "실제"],
      ["solarTermDriftMinutes", "실제"],
    ],
  ],
  [
    "packages/engines/src/pillars.ts",
    [
      ["ZiHourRule", "타입"],
      ["ZI_HOUR_RULE", "실제"],
      ["SajuPillars", "타입"],
      ["PillarBasis", "타입"],
      ["computePillars", "실제"],
      ["pillarBasisOf", "실제"],
    ],
  ],
  [
    "packages/narrate/src/audit/judgment-audit.ts",
    [
      ["AuditArea", "타입"],
      ["AuditVerdict", "타입"],
      ["AuditSentence", "타입"],
      ["AuditValue", "타입"],
      ["AuditEvidence", "타입"],
      ["JudgmentAuditRow", "타입"],
      ["JUDGMENT_AUDIT", "실제"],
      ["fixedSystems", "실제"],
      ["dependentSystems", "실제"],
      ["oppositeSentences", "실제"],
      ["auditSystemOf", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/fixed-judgments.ts",
    [
      ["FIXED_SYSTEMS", "실제"],
      ["DEPENDENT_SYSTEMS", "실제"],
      ["FIXED_TRAIT_AXES", "실제"],
      ["FieldItemId", "타입"],
      ["fieldItemOf", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/assemble.ts",
    [
      ["FixedJudgmentGroup", "타입"],
      ["SentenceGroupRun", "타입"],
      ["sentenceGroupRuns", "실제"],
    ],
  ],
  ["apps/web/components/result-layout/ux-key.ts", [["fixedJudgmentUxKey", "실제"]]],
  ["apps/web/scripts/fetch-kasi-solar-terms.ts", [["main", "실제"]]],
  ["apps/web/scripts/dump-judgment-regression.ts", [["main", "실제"]]],
  [
    "apps/web/test-support/pillar-golden.ts",
    [
      ["PILLAR_GOLDEN_PATH", "실제"],
      ["PillarGoldenKind", "타입"],
      ["PillarGoldenCase", "타입"],
      ["readPillarGolden", "실제"],
      ["pillarsSeenByJudgments", "실제"],
    ],
  ],
  [
    "apps/web/test-support/judgment-golden.ts",
    [
      ["JUDGMENT_GOLDEN_PATH", "실제"],
      ["JudgmentGoldenCase", "타입"],
      ["readJudgmentGolden", "실제"],
      ["judgmentValueOf", "실제"],
      ["sentencesForValue", "실제"],
      ["unverifiableBaseline", "실제"],
    ],
  ],
  [
    "apps/web/test-support/opposite-sentence-scan.ts",
    [
      ["OppositeHit", "타입"],
      ["findOppositeSentences", "실제"],
    ],
  ],
  [
    "apps/web/test-support/judgment-regression.ts",
    [
      ["REGRESSION_BASE_PATH", "실제"],
      ["REGRESSION_FIXTURE_INPUTS", "실제"],
      ["REGRESSION_PAIRS", "실제"],
      ["RegressionSnapshot", "타입"],
      ["regressionSnapshot", "실제"],
      ["CompatSnapshot", "타입"],
      ["compatSnapshot", "실제"],
      ["diffOutsideFixed", "실제"],
    ],
  ],
  [
    "apps/web/test-support/legacy-results.ts",
    [
      ["seedLegacyResults", "실제"],
      ["LEGACY_JUDGMENT_RESULTS_PATH", "실제"],
    ],
  ],
  [
    "apps/web/test-support/fixed-judgment-screen.ts",
    [
      ["FixedJudgmentScreenObservation", "타입"],
      ["observeFixedJudgmentScreen", "실제"],
    ],
  ],
];

/** 그 파일에서 선언해 내보내거나 다른 파일의 이름을 `export { … } from` 으로 다시 내보내면 참이다. */
function hasExportLine(source: string, name: string): boolean {
  const declared = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  const reexported = new RegExp(`^export (?:type )?\\{[^}]*\\b${name}\\b[^}]*\\} from `, "m");
  return declared.test(source) || reexported.test(source);
}

describe("ADR-0033 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}${file}`, "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("한 파일 안에서 표의 이름이 서로 겹치지 않는다", () => {
    const repeated = EXPORT_TABLE.flatMap(([file, names]) =>
      names.filter(([name], index) => names.findIndex(([other]) => other === name) !== index).map(([name]) => `${file}:${name}`),
    );
    expect(repeated).toEqual([]);
  });
});

describe("ADR-0033 이 값을 정한 상수", () => {
  it("고친 판정 묶음 Key 셋이 ux.epic_20261115_i2.01 아래 요소 이름이다", () => {
    expect(fixedJudgmentUxKey("personality_traits")).toBe("ux.epic_20261115_i2.01.personality_traits");
    expect(fixedJudgmentUxKey("wealth_text")).toBe("ux.epic_20261115_i2.01.wealth_text");
    expect(fixedJudgmentUxKey("business_text")).toBe("ux.epic_20261115_i2.01.business_text");
  });

  it("시험 자료 경로 넷이 6절이 정한 값과 같다", () => {
    expect(JUDGMENT_GOLDEN_PATH).toBe("apps/web/test-support/__fixtures__/judgment-golden.json");
    expect(PILLAR_GOLDEN_PATH).toBe("apps/web/test-support/__fixtures__/pillar-golden.json");
    expect(REGRESSION_BASE_PATH).toBe("apps/web/test-support/__fixtures__/judgment-regression-base.json");
    expect(LEGACY_JUDGMENT_RESULTS_PATH).toBe("apps/web/test-support/__fixtures__/legacy-judgment-results.json");
  });
});
