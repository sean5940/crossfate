// @vitest-environment node
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { MANSE_DAILY_TAEKIL_NEW_PATHS } from "../../date-tools";

const SRC = "packages/engines/src";
const SRC_URL = new URL("../../", import.meta.url);

/** `lunar/` 의 음력 계산 파일. 만세력·일진·택일과 함께 더한 파일이 아니다. */
const EXISTING_LUNAR = ["index.ts", "months.ts", "newMoon.ts", "__tests__/lunar.test.ts", "__tests__/new-moon.test.ts"].map((path) => `${SRC}/lunar/${path}`);

function filesUnder(dir: string): string[] {
  return readdirSync(fileURLToPath(new URL(`${dir}/`, SRC_URL)), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesUnder(`${dir}/${entry.name}`) : [`${SRC}/${dir}/${entry.name}`],
  );
}

describe("새로 더한 경로 목록과 실제 파일", () => {
  // 새 파일을 목록에 빠뜨리면 「기존 파일을 고치지 않았다」는 확인이 그 파일을 놓친다.
  it("새 디렉터리의 실제 파일 목록과 같다", () => {
    const actual = ["lunar", "manse", "iljin", "taekil", "manse-texts"]
      .flatMap(filesUnder)
      // 맥이 만드는 `.DS_Store` 같은 파일은 세지 않는다.
      .filter((path) => path.endsWith(".ts") && !EXISTING_LUNAR.includes(path));
    expect([...MANSE_DAILY_TAEKIL_NEW_PATHS].sort()).toEqual([`${SRC}/date-tools.ts`, ...actual].sort());
  });
});
