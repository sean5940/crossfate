/**
 * ADR-0045 6절이 정한 공개 이름이 모두 있는지 확인한다(선례 `adr-0039-exports.test.ts`).
 * 상태는 TASK-0a 가 정한 값이다. 「스텁」 은 반응 고르기·집계 task 가 몸체를 채울 심볼이고 「타입」 은 값이 없는 타입 이름이다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import * as narrate from "@crossfate/narrate";
import { TYPE_KEYS } from "@crossfate/axes";
import { describe, expect, it, vi } from "vitest";

import * as narrateFixes from "../../../../packages/narrate/src/subtypes/type-page-fixes";
import { subtypeCodeOf } from "../../server/result-view/subtypes";

vi.mock("server-only", () => ({}));

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "스텁" | "타입";

const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "packages/narrate/src/subtypes/type-page-fixes.ts",
    [
      ["TypePageFixes", "타입"],
      ["TYPE_PAGE_FIXES", "실제"],
      ["TypePageFixTarget", "타입"],
      ["typePageFixTargets", "실제"],
      ["typePageSentences", "실제"],
      ["TypePageOverlap", "타입"],
      ["typePageOverlaps", "실제"],
    ],
  ],
  [
    "apps/web/server/metrics/subtype-tally.ts",
    [
      ["SubtypeTallyItem", "타입"],
      ["SubtypeTallyGroup", "타입"],
      ["SubtypeTallyResult", "타입"],
      ["variantOfItemKey", "스텁"],
      ["tallyReactionsBySubtype", "스텁"],
      ["formatSubtypeTally", "스텁"],
    ],
  ],
  ["apps/web/server/result-view/reaction-items.ts", [["selectReactionItemsFor", "스텁"]]],
  [
    "apps/web/test-support/subtype-regression.ts",
    [
      ["PINNED_NODE_VERSION", "실제"],
      ["diffTypePageFixes", "실제"],
      ["diffDividedSections", "실제"],
      ["typePageBodyOutsideSections", "실제"],
      ["changedAcceptanceTests", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0045 6절 공개 이름", () => {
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

  it("패키지 진입점이 유형 페이지 고치기 모듈의 값을 같은 것으로 내보낸다", () => {
    const differing = Object.keys(narrateFixes).filter(
      (name) => (narrate as Record<string, unknown>)[name] !== (narrateFixes as Record<string, unknown>)[name],
    );
    expect(differing).toEqual([]);
    // 견준 이름이 없으면 위 단언이 빈 목록끼리만 견준다.
    expect(Object.keys(narrateFixes)).toContain("typePageFixTargets");
  });
});

describe("ADR-0045 narrate 안에서 만든 세부형 코드", () => {
  it("겹침의 세부형 코드가 모든 유형·번호에서 subtypeCodeOf 와 같다", () => {
    const pairs = Object.fromEntries(
      TYPE_KEYS.map((typeKey) => [
        typeKey,
        [
          { personality: [`겹침 ${typeKey} 1`], wealth: [] },
          { personality: [], wealth: [`겹침 ${typeKey} 2`] },
        ] as const,
      ]),
    );
    const fixes = {
      ko: Object.fromEntries(TYPE_KEYS.map((typeKey) => [typeKey, { personality: { 0: `겹침 ${typeKey} 1` }, wealth: { 0: `겹침 ${typeKey} 2` } }])),
      en: {},
    };

    const overlaps = narrate.typePageOverlaps({
      fixes,
      shared: (typeKey, section) => [`공용 ${typeKey} ${section}`],
      sentences: { ko: pairs, en: {} },
      undividedTypes: [],
    });

    const subtypeOverlaps = overlaps.filter((overlap) => overlap.kind === "subtype" && overlap.locale === "ko");
    const found = subtypeOverlaps.map((overlap) => ("subtype" in overlap.b ? overlap.b.subtype : null));
    const expected = TYPE_KEYS.flatMap((typeKey) => [
      subtypeCodeOf({ typeKey, n: 1 }),
      subtypeCodeOf({ typeKey, n: 2 }),
    ]);
    expect([...found].sort()).toEqual([...expected].sort());
  });
});
