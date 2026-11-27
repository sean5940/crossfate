/**
 * ADR-0049 6절이 정한 공개 이름이 모두 있는지 확인한다(선례 `adr-0045-exports.test.ts`).
 * 상태는 TASK-0a 가 정한 값이다. 「스텁」 은 TASK-1 이 몸체를 채울 심볼이고 「타입」 은 값이 없는 타입 이름이다.
 * 「기존」 은 B 에 이미 있던 심볼이다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { TYPE_INTRO_UX_KEYS, TYPE_PAGE_UX_ELEMENTS } from "../../server/type-pages/ux-key";

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));

type Status = "실제" | "스텁" | "타입" | "기존";

const EXPORT_TABLE: readonly (readonly [string, readonly (readonly [string, Status])[]])[] = [
  [
    "apps/web/server/result-view/reaction-keys.ts",
    [
      ["REACTION_KEY_LOCALE", "실제"],
      ["reactionKeysOfResult", "스텁"],
      ["reactionItemsForLocale", "스텁"],
    ],
  ],
  [
    "apps/web/server/type-pages/ux-key.ts",
    [
      ["TYPE_PAGE_UX_ELEMENTS", "실제"],
      ["TypePageUxElement", "타입"],
      ["typePageUxKey", "스텁"],
      ["TYPE_INTRO_UX_KEYS", "기존"],
      ["TYPE_CTA_UX_KEY", "기존"],
    ],
  ],
  [
    "packages/narrate/src/subtypes/type-page-fixes.ts",
    [
      ["TYPE_PAGE_FIXES", "기존"],
      ["typePageFixTargets", "기존"],
      ["typePageSentences", "기존"],
      ["typePageOverlaps", "기존"],
    ],
  ],
  ["apps/web/server/result-view/reaction-items.ts", [["selectReactionItemsFor", "기존"]]],
  [
    "apps/web/test-support/subtype-regression.ts",
    [
      ["PINNED_NODE_VERSION", "기존"],
      ["changedAcceptanceTests", "기존"],
      ["TypePageMetaEntry", "타입"],
      ["diffTypePageMeta", "실제"],
    ],
  ],
];

function hasExportLine(source: string, name: string): boolean {
  const pattern = new RegExp(`^export (?:type|interface|const|function|async function) ${name}\\b`, "m");
  return pattern.test(source);
}

describe("ADR-0049 6절 공개 이름", () => {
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

  it("표가 비어 있지 않고 상태 칸이 네 값 안에 있다", () => {
    const statuses = EXPORT_TABLE.flatMap(([, names]) => names.map(([, status]) => status));
    expect(statuses.length).toBeGreaterThan(0);
    expect(statuses.filter((status) => !["실제", "스텁", "타입", "기존"].includes(status))).toEqual([]);
  });
});

describe("ADR-0049 유형 페이지 화면 요소 목록", () => {
  it("21개이고 서로 겹치지 않는다", () => {
    expect(TYPE_PAGE_UX_ELEMENTS).toHaveLength(21);
    expect(new Set(TYPE_PAGE_UX_ELEMENTS).size).toBe(21);
  });

  it("앞 19개가 TYPE_INTRO_UX_KEYS 의 유형 페이지 요소 순서와 같다", () => {
    const introElements = Object.values(TYPE_INTRO_UX_KEYS)
      .filter((key) => key.startsWith("ux.type_intro_pages_32.01."))
      .map((key) => key.slice("ux.type_intro_pages_32.01.".length));
    expect(introElements).toHaveLength(19);
    expect(TYPE_PAGE_UX_ELEMENTS.slice(0, 19)).toEqual(introElements);
    expect(TYPE_PAGE_UX_ELEMENTS.slice(19)).toEqual(["personality_section", "wealth_section"]);
  });
});
