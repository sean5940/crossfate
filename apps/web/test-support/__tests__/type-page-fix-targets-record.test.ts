// @vitest-environment node
/**
 * `impl/type-page-fix-targets.json` 이 `typePageFixTargets` 와 같은지 본다 (TASK-0a V5).
 * 이 기록은 TASK-0d·2·3 이 읽는다. 공용 문장 목록이나 겹침 규칙이 바뀌면 기록도 함께 고친다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  TYPE_PAGE_SECTIONS,
  typePageFixTargets,
  type TypePageFixTarget,
} from "../../../../packages/narrate/src/subtypes/type-page-fixes";

const RECORD_PATH = fileURLToPath(
  new URL("../../../../.planning/epics/epic-20261116-i4/impl/type-page-fix-targets.json", import.meta.url),
);

const record = JSON.parse(readFileSync(RECORD_PATH, "utf8")) as { ko: TypePageFixTarget[]; en: TypePageFixTarget[] };

describe("유형 페이지 고칠 위치 기록", () => {
  it.each(["ko", "en"] as const)("%s 기록은 비어 있지 않고 typePageFixTargets 와 같은 순서·같은 값이다", (locale) => {
    const expected = typePageFixTargets(locale);

    expect(expected.length).toBeGreaterThan(0);
    expect(record[locale]).toEqual(expected);
  });

  // 계획 시점에 문장 목록을 읽어 손으로 센 값이다(확인 1). 절마다 224 위치에서 첫 위치 14개를 뺀 210 이다.
  it.each(["ko", "en"] as const)("%s 기록은 다섯 절마다 210 위치이고 합이 1050 이다", (locale) => {
    for (const section of TYPE_PAGE_SECTIONS) {
      expect(record[locale].filter((target) => target.section === section), `${locale} ${section}`).toHaveLength(210);
    }
    expect(record[locale]).toHaveLength(1050);
  });
});
