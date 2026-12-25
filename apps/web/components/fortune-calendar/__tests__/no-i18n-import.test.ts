import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const COMPONENT_DIR = fileURLToPath(new URL("..", import.meta.url));
const FORBIDDEN = /useTranslations|next-intl|i18n/;
/** 문구는 서버가 보는 사람 언어 하나만 골라 넘긴다. 컴포넌트는 그 문구의 타입만 가져오고 값은 가져오지 않는다. */
const COPY_TYPE_IMPORT = 'import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";';

function collectSources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectSources(full);
    return entry.name.includes(".test.") ? [] : [full];
  });
}

describe("운세 달력 컴포넌트 소스", () => {
  it("시험 파일을 뺀 모든 소스 파일에 번역 제공자 낱말이 한 줄도 없고 문구 타입만 가져온다", () => {
    const sources = collectSources(COMPONENT_DIR);
    expect(sources.length).toBeGreaterThan(0);

    const hits = sources.flatMap((file) =>
      readFileSync(file, "utf8")
        .split("\n")
        .flatMap((line, index) =>
          FORBIDDEN.test(line) && line !== COPY_TYPE_IMPORT ? [`${path.relative(COMPONENT_DIR, file)}:${index + 1}: ${line.trim()}`] : [],
        ),
    );

    expect(hits).toEqual([]);
  });
});
