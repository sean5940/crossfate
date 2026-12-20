import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/** 이 파일은 `apps/web/server/fortune-calendar/` 에 있으므로 두 단계 위가 `apps/web` 이다. */
const WEB_ROOT = fileURLToPath(new URL("../..", import.meta.url));

const SKIPPED_DIRS = ["node_modules", ".next", ".open-next"];

/** 주석 줄(`//`·`*`·`/*` 로 시작)을 뺀 비테스트 소스를 `apps/web` 기준 상대 경로와 함께 모은다. */
function readCodeSources(): Map<string, string> {
  const sources = new Map<string, string>();
  for (const entry of readdirSync(WEB_ROOT, { recursive: true, encoding: "utf8" })) {
    const parts = entry.split(/[\\/]/);
    if (parts.some((part) => SKIPPED_DIRS.includes(part))) continue;
    if (!/\.tsx?$/.test(entry) || /\.test\./.test(entry)) continue;
    const code = readFileSync(join(WEB_ROOT, entry), "utf8")
      .split("\n")
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      .join("\n");
    sources.set(relative(WEB_ROOT, join(WEB_ROOT, entry)), code);
  }
  return sources;
}

function filesMatching(sources: Map<string, string>, pattern: RegExp): string[] {
  return [...sources].filter(([, code]) => pattern.test(code)).map(([file]) => file).sort();
}

describe("기간 상세 본문 함수를 부르는 곳", () => {
  const sources = readCodeSources();

  it("loadPeriodDeepBody 는 정의한 파일과 상세 자리 판정 파일에만 나온다", () => {
    const files = filesMatching(sources, /\bloadPeriodDeepBody\b/);

    expect(files).toContain("server/fortune-calendar/deep-content.ts");
    expect(files).toContain("server/fortune-calendar/period-deep-view.ts");
    const allowed = [
      "server/fortune-calendar/deep-content.ts",
      "server/fortune-calendar/period-deep-view.ts",
      "server/fortune-calendar/open-period-deep.ts",
      // 무료 공개(ADR-0069 2.8): 구매 단계 없이 결과 상세 자리에 올해 풀이를 펼치는 판정 파일
      "server/paid-sale/free-open-report.ts",
    ];
    expect(files.filter((file) => !allowed.includes(file))).toEqual([]);
  });

  it("weeklyDeepSections·yearDeepSections 는 deep-content.ts 하나만 가져다 쓴다", () => {
    const importing = /import\s+(?:type\s+)?\{[^}]*\b(?:weeklyDeepSections|yearDeepSections)\b[^}]*\}\s+from/;

    expect(filesMatching(sources, importing)).toEqual(["server/fortune-calendar/deep-content.ts"]);
  });
});
