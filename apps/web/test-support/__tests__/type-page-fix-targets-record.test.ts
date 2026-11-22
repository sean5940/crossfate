// @vitest-environment node
/**
 * `impl/type-page-fix-targets.json` 이 `typePageFixTargets` 와 같은지 본다 (TASK-0a V5).
 * 이 기록은 TASK-0d·2·3 이 읽는다. 공용 문장 목록이나 겹침 규칙이 바뀌면 기록도 함께 고친다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { typePageFixTargets } from "../../../../packages/narrate/src/subtypes/type-page-fixes";

const RECORD_PATH = fileURLToPath(
  new URL("../../../../.planning/epics/epic-20261116-i2/impl/type-page-fix-targets.json", import.meta.url),
);

const record = JSON.parse(readFileSync(RECORD_PATH, "utf8")) as { ko: unknown; en: unknown };

describe("유형 페이지 고칠 위치 기록", () => {
  it.each(["ko", "en"] as const)("%s 기록은 비어 있지 않고 typePageFixTargets 와 같은 순서·같은 값이다", (locale) => {
    const expected = typePageFixTargets(locale);

    expect(expected.length).toBeGreaterThan(0);
    expect(record[locale]).toEqual(expected);
  });
});
