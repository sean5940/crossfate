// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { TYPE_ART_MANIFEST_PATH } from "../type-art";

const REPO_ROOT = fileURLToPath(new URL("../../../../..", import.meta.url));
const ART_VERSION_FILE = `${REPO_ROOT}apps/web/lib/artVersion.ts`;
const MANIFEST_FILE = `${REPO_ROOT}${TYPE_ART_MANIFEST_PATH}`;

/** 파일이 없으면 null 이다. 매니페스트는 TASK-1 이 만들기 전까지 없다. */
function readOrNull(file: string): string | null {
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

describe("type art", () => {
  // 반입 스크립트는 import 만으로 그림이나 해시 파일을 쓰면 안 된다. 시험이 스크립트를 불러오는 순간 그림 판 값이 바뀌면 안 되기 때문이다.
  it("type art script import has no side effects", async () => {
    const versionBefore = readFileSync(ART_VERSION_FILE, "utf8");
    const manifestBefore = readOrNull(MANIFEST_FILE);

    const script = await import("../../../../../scripts/import-type-art.mjs");

    expect(readFileSync(ART_VERSION_FILE, "utf8")).toBe(versionBefore);
    expect(readOrNull(MANIFEST_FILE)).toBe(manifestBefore);
    expect(typeof script.buildTypeArtOutputs).toBe("function");
  });
});
