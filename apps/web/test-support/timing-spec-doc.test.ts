// @vitest-environment node
/**
 * 설계 스펙 문서에서 시기 축 명세 블록을 읽는 도움 함수를 본다 (TASK-2 V1).
 * 표지가 없거나 JSON 이 깨진 문서에서 던지지 않고 null 을 낸다.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { readTimingSpecBlock } from "./timing-spec-doc";

const dir = mkdtempSync(join(tmpdir(), "timing-spec-doc-"));

afterAll(() => rmSync(dir, { recursive: true, force: true }));

function docOf(name: string, text: string): string {
  const path = join(dir, name);
  writeFileSync(path, text);
  return path;
}

const BLOCK = { scale: 1.25, bandCutsWithGender: [0.3, 0.6] };

describe("readTimingSpecBlock", () => {
  it("표지 사이의 json 코드 블록을 읽는다", async () => {
    const path = docOf(
      "ok.md",
      `### 5.2\n\n설명\n\n<!-- timing-axis-spec:begin -->\n\`\`\`json\n${JSON.stringify(BLOCK, null, 2)}\n\`\`\`\n<!-- timing-axis-spec:end -->\n\n### 5.3\n`,
    );

    expect(await readTimingSpecBlock(path)).toEqual(BLOCK);
  });

  it("시작 표지가 없으면 null 이다", async () => {
    const path = docOf("no-begin.md", `\`\`\`json\n${JSON.stringify(BLOCK)}\n\`\`\`\n<!-- timing-axis-spec:end -->\n`);

    expect(await readTimingSpecBlock(path)).toBeNull();
  });

  it("끝 표지가 없으면 null 이다", async () => {
    const path = docOf("no-end.md", `<!-- timing-axis-spec:begin -->\n\`\`\`json\n${JSON.stringify(BLOCK)}\n\`\`\`\n`);

    expect(await readTimingSpecBlock(path)).toBeNull();
  });

  it("표지 사이에 json 코드 블록이 없으면 null 이다", async () => {
    const path = docOf("no-fence.md", `<!-- timing-axis-spec:begin -->\n${JSON.stringify(BLOCK)}\n<!-- timing-axis-spec:end -->\n`);

    expect(await readTimingSpecBlock(path)).toBeNull();
  });

  it("json 이 깨졌으면 던지지 않고 null 이다", async () => {
    const path = docOf("broken.md", `<!-- timing-axis-spec:begin -->\n\`\`\`json\n{ "scale": \n\`\`\`\n<!-- timing-axis-spec:end -->\n`);

    expect(await readTimingSpecBlock(path)).toBeNull();
  });

  it("끝 표지 뒤에 있는 json 코드 블록은 읽지 않는다", async () => {
    const path = docOf(
      "after-end.md",
      `<!-- timing-axis-spec:begin -->\n<!-- timing-axis-spec:end -->\n\`\`\`json\n${JSON.stringify(BLOCK)}\n\`\`\`\n`,
    );

    expect(await readTimingSpecBlock(path)).toBeNull();
  });
});
