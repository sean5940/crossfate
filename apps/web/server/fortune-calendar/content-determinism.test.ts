import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const DIR = fileURLToPath(new URL(".", import.meta.url));

/** 문장 사전과 조립 함수 다섯 파일이다. 같은 입력이면 같은 문장이 나와야 해서 시계와 난수를 읽지 않는다. */
const CONTENT_FILES = ["weekly-dictionary.ts", "weekly-content.ts", "lotto.ts", "year-dictionary.ts", "year-content.ts"];

/** 이 정규식은 읽는 대상 다섯 파일 밖에 있어서 자기 자신에 걸리지 않는다. */
const NONDETERMINISTIC_CALL = /Math\.random|crypto\.|Date\.now|new Date\(/;

/** 정규식에 걸린 줄을 `파일:줄 내용` 으로 모은다 */
function findLines(file: string, pattern: RegExp, source?: string): string[] {
  return (source ?? readFileSync(path.join(DIR, file), "utf8"))
    .split("\n")
    .flatMap((line, index) => (pattern.test(line) ? [`${file}:${index + 1} ${line.trim()}`] : []));
}

describe("문장 사전과 조립 함수의 결정론", () => {
  it("시계나 난수를 읽는 호출이 든 줄을 검사 정규식이 찾아낸다", () => {
    // 아래 0줄 단언이 아무것도 못 찾는 정규식으로도 통과하지 않게 먼저 둔다.
    const sample = ["const a = 1;", "const b = Math.random();", "// Date.now() 를 쓰지 않는다", "const c = new Date(0);"].join("\n");

    expect(findLines("sample.ts", NONDETERMINISTIC_CALL, sample)).toHaveLength(3);
  });

  it("다섯 파일 어디에도 시계나 난수를 읽는 호출이 없다", () => {
    const violations = CONTENT_FILES.flatMap((file) => findLines(file, NONDETERMINISTIC_CALL));

    expect(CONTENT_FILES).toHaveLength(5);
    expect(violations).toEqual([]);
  });
});
