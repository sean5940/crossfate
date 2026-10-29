import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const DIR = fileURLToPath(new URL(".", import.meta.url));

/** 지역 시간 메서드와 지역 서식을 쓰는 호출이다. 서버 시간대에 따라 판정이 달라지는 원인이다 */
const LOCAL_TIME_API = /getHours|getDate\(|getDay\(|getFullYear|getMonth|toLocale|Intl\.|Asia\/Seoul/;

/** 현재 시각을 읽는 호출이다 */
const CLOCK_READ = /Date\.now|new Date\(\)/;

const KST_FILES = ["kst-period.ts", "calendar-math.ts", "weekly-basis.ts"];

/** 정규식에 걸린 줄을 `파일:줄 내용` 으로 모은다 */
function findLines(file: string, pattern: RegExp): string[] {
  return readFileSync(path.join(DIR, file), "utf8")
    .split("\n")
    .flatMap((line, index) => (pattern.test(line) ? [`${file}:${index + 1} ${line.trim()}`] : []));
}

describe("시간 API 사용 규칙", () => {
  it("기간 판정 세 파일에는 지역 시간 메서드와 지역 서식 호출이 한 줄도 없다", () => {
    const violations = KST_FILES.flatMap((file) => findLines(file, LOCAL_TIME_API));

    expect(violations).toEqual([]);
  });

  it("현재 시각을 읽는 호출은 now-source.ts 밖의 비테스트 파일에 없다", () => {
    const sources = readdirSync(DIR).filter((name) => name.endsWith(".ts") && !/\.test\./.test(name));
    const violations = sources.filter((name) => name !== "now-source.ts").flatMap((file) => findLines(file, CLOCK_READ));

    // 검사 대상이 비어 있으면 위 단언이 아무것도 보지 않고 통과한다
    expect(sources).toContain("now-source.ts");
    expect(violations).toEqual([]);
  });
});
