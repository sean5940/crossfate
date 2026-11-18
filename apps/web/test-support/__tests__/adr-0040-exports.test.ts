/**
 * ADR-0040 6절이 정한 공개 이름이 모두 있는지 확인한다. 값을 정한 상수는 원문과 견준다.
 * 이름은 `.planning/epics/epic-20261115-i2/context/TASK-0a.md` 6절 순서로 든다.
 * 이 표는 TASK-0a batch 1 이 낸 심볼만 담는다. 시험 도움 모듈(`judgment-base.ts`·`source-note-screen.ts`)과
 * `dump-judgment-base.ts` 는 batch 2 가 이 파일에 더한다.
 * 상태는 이 batch 가 낸 값이다. 「스텁」 은 TASK-1 이 채울 자리이고 「타입」 은 값이 없는 타입 이름이다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { AUDIT_SYSTEM_ATTR, fixedJudgmentUxKey, sourceNoteUxKey } from "@/components/result-layout/ux-key";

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
      ["sourceNotesFor", "스텁"],
    ],
  ],
  ["apps/web/components/result-layout/SourceNote.tsx", [["SourceNote", "스텁"]]],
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
});
