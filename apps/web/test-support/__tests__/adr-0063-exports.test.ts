// @vitest-environment node
/**
 * ADR-0063 6절이 정한 공개 이름이 모두 있는지 확인한다. 값을 정한 상수는 원문과 견준다.
 * 이름은 `.planning/epics/epic-20261115-i3-redo/context/TASK-0a.md` 2절 순서로 든다.
 * `dump-judgment-base.ts` 는 CLI 라 아래 시험이 가드 경로 목록으로 본다.
 * 상태는 이 task 가 정한 값이다. 「타입」 은 값이 없는 타입 이름이다. 스텁은 없다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { JUDGMENT_CODE_PATHSPECS } from "../../scripts/dump-judgment-base";
import { JUDGMENT_BASE_COMMIT, JUDGMENT_CODE_EXCLUDED_PATHS, JUDGMENT_CODE_PATHS } from "../judgment-base";
import { diffCompat, type CompatSnapshot } from "../judgment-regression";

vi.mock("server-only", () => ({}));

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "타입";

/** 파일(저장소 뿌리 기준)과 그 파일이 내보내야 하는 이름과 상태. */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "packages/narrate/src/audit/saju-judgment.ts",
    [
      ["sajuJudgmentValueOf", "실제"],
      ["sajuScoresOf", "실제"],
    ],
  ],
  ["packages/narrate/src/audit/judgment-audit.ts", [["fixedSystems", "실제"]]],
  ["apps/web/test-support/judgment-golden.ts", [["JudgmentGoldenCase", "타입"]]],
  [
    "apps/web/test-support/judgment-base.ts",
    [
      ["JUDGMENT_BASE_COMMIT", "실제"],
      ["JUDGMENT_CODE_PATHS", "실제"],
      ["ruleSourceDiff", "실제"],
      ["baseSajuJudgmentValue", "실제"],
    ],
  ],
  [
    "apps/web/test-support/judgment-regression.ts",
    [
      ["RegressionBase", "타입"],
      ["readRegressionBase", "실제"],
      ["diffCompat", "실제"],
    ],
  ],
  ["apps/web/test-support/source-note-screen.ts", [["fixtureWithTargetReaction", "실제"]]],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0063 6절 공개 이름", () => {
  it.each(EXPORT_TABLE)("%s 에 표의 이름마다 export 줄이 있다", (file, names) => {
    const source = readFileSync(`${REPO_ROOT}${file}`, "utf8");
    expect(names.filter(([name]) => !hasExportLine(source, name)).map(([name]) => name)).toEqual([]);
  });

  it("골든 경우 꼴에 basis 칸이 있다", () => {
    const source = readFileSync(`${REPO_ROOT}apps/web/test-support/judgment-golden.ts`, "utf8");
    expect(source).toMatch(/^ {2}basis: "saju";$/m);
  });
});

describe("ADR-0063 이 값을 정한 상수", () => {
  it("바꾸기 전 커밋은 이 증분 epic root 92f6902a 의 40자 sha 다", () => {
    expect(JUDGMENT_BASE_COMMIT).toBe("92f6902adac9c825443cafd48a1276a97faa33e2");
  });

  it("판정 코드 경로는 패키지 넷이고 대조표 폴더를 뺀다", () => {
    expect(JUDGMENT_CODE_PATHS).toEqual(["packages/engines", "packages/axes", "packages/match", "packages/narrate"]);
    expect(JUDGMENT_CODE_EXCLUDED_PATHS).toEqual(["packages/narrate/src/audit"]);
  });

  it("기준 덤프 가드의 경로 목록은 판정 코드 경로와 같고 대조표 폴더를 뺀다", () => {
    const included = JUDGMENT_CODE_PATHSPECS.filter((spec) => !spec.startsWith(":("));
    expect(included).toEqual([...JUDGMENT_CODE_PATHS]);
    expect(JUDGMENT_CODE_PATHSPECS).toContain(`:(exclude)${JUDGMENT_CODE_EXCLUDED_PATHS[0]}`);
  });
});

describe("diffCompat", () => {
  const axes = (n: number): CompatSnapshot["axes"] =>
    Array.from({ length: n }, (_, i) => ({ id: `M${i + 1}`, value: "kind:1:0.5", text: `글 ${i + 1}` }));

  it("같은 6축이면 빈 목록이다", () => {
    expect(diffCompat({ axes: axes(6) }, { axes: axes(6) })).toEqual([]);
  });

  it("축마다 값·글이 다른 자리를 경로로 낸다", () => {
    const after = axes(6).map((axis, i) =>
      i === 4 ? { ...axis, value: "kind:-1:-0.5" } : i === 5 ? { ...axis, text: "바뀐 글" } : axis,
    );
    expect(diffCompat({ axes: axes(6) }, { axes: after })).toEqual(["axes[4].value", "axes[5].text"]);
  });

  it("어느 쪽이든 축이 6개가 아니면 axes.length 하나만 낸다", () => {
    expect(diffCompat({ axes: axes(5) }, { axes: axes(6) })).toEqual(["axes.length"]);
    expect(diffCompat({ axes: axes(6) }, { axes: [] })).toEqual(["axes.length"]);
  });
});
