/**
 * ADR-0040 6절이 정한 공개 이름이 모두 있는지 확인한다. 값을 정한 상수는 원문과 견준다.
 * 이름은 `.planning/epics/epic-20261115-i2/context/TASK-0a.md` 6절 순서로 든다.
 * 이 표는 TASK-0a batch 1 의 심볼에 batch 2 의 시험 도움 모듈(`judgment-base.ts`·`source-note-screen.ts`)을 더했다.
 * `dump-judgment-base.ts` 는 CLI 라 export 이름이 없고 아래 시험이 파일 머리의 사용법 글로 본다.
 * 상태는 심볼을 낸 batch 가 정한 값이다. 「스텁」 은 TASK-1 이 채울 자리이고 「타입」 은 값이 없는 타입 이름이다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { AUDIT_SYSTEM_ATTR, fixedJudgmentUxKey, sourceNoteUxKey } from "@/components/result-layout/ux-key";

import { JUDGMENT_BASE_COMMIT, RULE_SOURCE_BASE_PATH, SENTENCE_TABLE_BASE_PATH } from "../judgment-base";
import { REGRESSION_BASE_COMMIT } from "../judgment-regression";

vi.mock("server-only", () => ({}));

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "스텁" | "타입";

/** 파일(저장소 뿌리 기준)과 그 파일이 내보내야 하는 이름과 상태. */
const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "packages/narrate/src/audit/judgment-audit.ts",
    [
      ["LocalizedText", "타입"],
      ["AuditSource", "타입"],
      ["CodeRuleRef", "타입"],
      ["inScopeSystems", "실제"],
      ["targetSystems", "실제"],
      ["auditRowOf", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/fixed-judgments.ts",
    [
      ["IN_SCOPE_SYSTEMS", "실제"],
      ["TARGET_SYSTEMS", "실제"],
      ["TARGET_TRAIT_AXES", "실제"],
    ],
  ],
  [
    "apps/web/components/result-layout/ux-key.ts",
    [
      ["fixedJudgmentUxKey", "실제"],
      ["SourceNoteElement", "타입"],
      ["sourceNoteUxKey", "실제"],
      ["AUDIT_SYSTEM_ATTR", "실제"],
    ],
  ],
  [
    "apps/web/server/result-view/source-notes.ts",
    [
      ["SourceNoteModel", "타입"],
      ["sourceNotesFor", "실제"],
    ],
  ],
  ["apps/web/components/result-layout/SourceNote.tsx", [["SourceNote", "실제"]]],
  [
    "apps/web/test-support/judgment-base.ts",
    [
      ["JUDGMENT_BASE_COMMIT", "실제"],
      ["SENTENCE_TABLE_BASE_PATH", "실제"],
      ["RULE_SOURCE_BASE_PATH", "실제"],
      ["baseSentencesForValue", "실제"],
      ["ruleSourceText", "실제"],
      ["baseRuleSourceText", "실제"],
      ["baseJudgmentValue", "실제"],
    ],
  ],
  [
    "apps/web/test-support/source-note-screen.ts",
    [
      ["SourceNoteObservation", "타입"],
      ["observeSourceNotes", "실제"],
      ["fixtureShowingSystem", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0040 6절 공개 이름", () => {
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
});

describe("ADR-0040 이 값을 정한 상수", () => {
  it("고친 판정 묶음 Key 와 출처 줄 Key 가 ux.epic_20261115_i2.01 아래 요소 이름이다", () => {
    expect(fixedJudgmentUxKey("personality_traits")).toBe("ux.epic_20261115_i2.01.personality_traits");
    expect(sourceNoteUxKey("source_note")).toBe("ux.epic_20261115_i2.01.source_note");
    expect(sourceNoteUxKey("source_judgment")).toBe("ux.epic_20261115_i2.01.source_judgment");
    expect(sourceNoteUxKey("source_title")).toBe("ux.epic_20261115_i2.01.source_title");
    expect(sourceNoteUxKey("source_gist")).toBe("ux.epic_20261115_i2.01.source_gist");
    expect(sourceNoteUxKey("self_interpretation")).toBe("ux.epic_20261115_i2.01.self_interpretation");
  });

  it("출처 줄이 어느 판정의 줄인지 다는 속성 이름은 data-audit-system 이다", () => {
    expect(AUDIT_SYSTEM_ATTR).toBe("data-audit-system");
  });

  it("바꾸기 전 커밋은 40자 sha 이고 기준 파일 경로는 시험 픽스처 폴더 아래다", () => {
    // 값은 증분마다 그 증분 epic root 로 바뀐다(ADR-0063 2.5). 지금 값은 adr-0063-exports.test.ts 가 고정한다.
    expect(JUDGMENT_BASE_COMMIT).toMatch(/^[0-9a-f]{40}$/);
    expect(SENTENCE_TABLE_BASE_PATH).toBe("apps/web/test-support/__fixtures__/sentence-table-base.json");
    expect(RULE_SOURCE_BASE_PATH).toBe("apps/web/test-support/__fixtures__/judgment-rule-source-base.json");
  });

  it("회귀 기준 도움 모듈의 옛 기준 커밋 이름은 JUDGMENT_BASE_COMMIT 과 같은 값이다", () => {
    expect(REGRESSION_BASE_COMMIT).toBe(JUDGMENT_BASE_COMMIT);
  });

  it("dump-judgment-base 스크립트는 --out-dir 과 --base-commit 인자를 받는다", () => {
    const source = readFileSync(`${REPO_ROOT}apps/web/scripts/dump-judgment-base.ts`, "utf8");
    expect(source).toContain('"out-dir"');
    expect(source).toContain('"base-commit"');
  });
});
