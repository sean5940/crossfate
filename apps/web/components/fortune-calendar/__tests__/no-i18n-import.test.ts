import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const COMPONENT_DIR = fileURLToPath(new URL("..", import.meta.url));
const FORBIDDEN = /useTranslations|next-intl|i18n/;

function collectSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectSources(full);
    return entry.name.includes(".test.") ? [] : [full];
  });
}

describe("운세 달력 컴포넌트 소스", () => {
  it("시험 파일을 뺀 모든 소스 파일에 번역 제공자 낱말이 한 줄도 없다", () => {
    const sources = collectSources(COMPONENT_DIR);
    expect(sources.length).toBeGreaterThan(0);

    const hits = sources.flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, index) =>
          FORBIDDEN.test(line) ? [`${path.relative(COMPONENT_DIR, file)}:${index + 1}: ${line.trim()}`] : [],
        ),
    );

    expect(hits).toEqual([]);
  });
});
