// @vitest-environment node
/**
 * 주간 열람 기록 호출이 궁합·결과·그룹 페이지에만 있는지 소스를 읽어 센다. task V4.
 * `rg -n "recordWeeklyView" apps/web --glob '!**\/*.test.*'` 와 같은 규칙이다.
 * 미리보기 이미지와 route handler 는 봇이 가장 많이 두드리는 곳이라 호출이 들어가면 재열람 비율이 부푼다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

const APP_ROOT = new URL("../../../", import.meta.url).pathname;
const SKIPPED_DIRECTORIES = new Set(["node_modules", ".next", ".open-next", ".worktrees", ".wrangler"]);
const NEEDLE = "recordWeeklyView";

function countNeedle(source: string): number {
  return source.split(NEEDLE).length - 1;
}

function sourceFiles(directory: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry.name)) found.push(...sourceFiles(join(directory, entry.name)));
    } else if (/\.(ts|tsx)$/.test(entry.name) && !/\.test\.(ts|tsx)$/.test(entry.name)) {
      found.push(join(directory, entry.name));
    }
  }
  return found;
}

function filesWithCall(): string[] {
  return sourceFiles(APP_ROOT)
    .filter((file) => countNeedle(readFileSync(file, "utf8")) > 0)
    .map((file) => relative(APP_ROOT, file))
    .sort();
}

describe("주간 열람 기록 호출 위치", () => {
  it("낱말을 세는 함수는 낱말이 든 소스에서 1 이상을 낸다", () => {
    expect(countNeedle(`await ${NEEDLE}({ kind: "match" });`)).toBe(1);
    expect(countNeedle("const nothing = 1;")).toBe(0);
  });

  it("호출은 그룹 페이지와 궁합 페이지와 결과 페이지와 정의 파일에만 있다", () => {
    expect(filesWithCall()).toEqual([
      "app/[locale]/group/[id]/page.tsx",
      "app/[locale]/match/[id]/page.tsx",
      "app/[locale]/result/[id]/page.tsx",
      "server/metrics/weekly-views.ts",
    ]);
  });

  it("미리보기 이미지와 route handler 소스에는 호출이 없다", () => {
    const sharedImageOrRoute = filesWithCall().filter((file) => /opengraph-image|\/route\.ts$/.test(file));
    expect(sharedImageOrRoute).toEqual([]);
  });
});
