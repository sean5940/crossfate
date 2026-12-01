// @vitest-environment node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { RESULT_ROW_WRITERS } from "../result-row-writers";

/** 이 파일에서 저장소 뿌리까지 올라간다(`apps/web/server/smoke-marker/__tests__`). */
const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));

const SOURCE_MODULE = '"@/server/smoke-marker/smoke-marker-source"';

/**
 * `saveReading(` 호출이 항목의 함수 안에 없고 다른 파일의 함수에 있는 항목이다.
 * `pickGender` 는 `saveReading` 을 deps 로 넘기고 실제 호출은 `genderPick.ts` 의 `addGenderReading` 이 한다.
 */
const CALL_SITE_OF_ENTRY: Readonly<Record<string, { file: string; fn: string }>> = {
  "apps/web/app/actions.ts#pickGender": { file: "apps/web/lib/genderPick.ts", fn: "addGenderReading" },
};

/**
 * 결과 행을 `saveReading` 이 아닌 다른 저장 함수로 쓰는 항목이다.
 * 초대 궁합은 ADR-0060 부터 상대 결과와 궁합을 `saveMatch(초대 id, { …, marker })` 한 번에 쓴다.
 * 저장소의 `saveInviteMatch` 가 그 표지를 상대 결과 id 에 남긴다(d1.ts·file.ts).
 */
const SAVE_CALL_OF_ENTRY: Readonly<Record<string, string>> = {
  "apps/web/lib/birth-submit.ts#submitMatch": "saveMatch",
};

function withoutCommentLines(source: string): string {
  return source
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line))
    .join("\n");
}

function splitEntry(entry: string): { file: string; fn: string } {
  const [file, fn] = entry.split("#");
  if (file === undefined || fn === undefined || file === "" || fn === "") {
    throw new Error(`<경로>#<함수> 꼴이 아니다: ${entry}`);
  }
  return { file, fn };
}

/** 주석 줄을 뺀 소스에서 함수 선언부터 다음 `export` 앞까지(없으면 파일 끝까지) 자른다. */
async function readFunctionBody(file: string, fn: string): Promise<{ source: string; body: string }> {
  const source = withoutCommentLines(await readFile(path.join(ROOT, file), "utf8"));
  const start = source.search(new RegExp(`(function|const)\\s+${fn}\\b`));
  if (start < 0) throw new Error(`${file} 에 ${fn} 선언이 없다`);
  const next = source.slice(start + 1).search(/\nexport /);
  return { source, body: next < 0 ? source.slice(start) : source.slice(start, start + 1 + next) };
}

describe("개인 결과를 쓰는 호출부가 표지를 결과 저장에 넘기는 연결", () => {
  it("항목마다 그 함수가 smoke-marker-source 모듈의 getRequestSmokeMarker 를 부른다", async () => {
    for (const entry of RESULT_ROW_WRITERS) {
      const { file, fn } = splitEntry(entry);
      const { source, body } = await readFunctionBody(file, fn);

      expect(source, `${entry} 의 import`).toContain(SOURCE_MODULE);
      expect(body, `${entry} 의 getRequestSmokeMarker 호출`).toMatch(/\bgetRequestSmokeMarker\(\)/);
    }
  });

  it("항목마다 결과 저장 호출이 한 번 이상 있고 모든 호출 줄이 표지를 인자로 넘긴다", async () => {
    for (const entry of RESULT_ROW_WRITERS) {
      const { file, fn } = CALL_SITE_OF_ENTRY[entry] ?? splitEntry(entry);
      const { body } = await readFunctionBody(file, fn);
      const saveCall = SAVE_CALL_OF_ENTRY[entry] ?? "saveReading";

      const calls = body.split("\n").filter((line) => new RegExp(`\\b${saveCall}\\(`).test(line));
      expect(calls.length, `${entry} 의 ${saveCall} 호출 수`).toBeGreaterThanOrEqual(1);
      for (const line of calls) expect(line, `${entry} 의 호출 줄`).toMatch(/\bmarker\b/);
    }
  });

  it("pickGender 는 getRequestSmokeMarker 값을 addGenderReading 인자로 넘긴다", async () => {
    const { body } = await readFunctionBody("apps/web/app/actions.ts", "pickGender");

    expect(body).toMatch(/const marker = await getRequestSmokeMarker\(\)/);
    expect(body).toMatch(/addGenderReading\([^;]*\bmarker\b[^;]*\);/);
  });
});
