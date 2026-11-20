import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { checkAgentsRules } from "../agents-rules.ts";

describe("release agents rules", () => {
  it("agents rules are present", () => {
    // 이 파일 위치(apps/web/scripts/release/__tests__)에서 저장소 루트까지 올라간다.
    const text = readFileSync(new URL("../../../../../AGENTS.md", import.meta.url), "utf8");

    expect(checkAgentsRules(text)).toEqual({ retiredPresent: false, datePresent: true, missingRules: [] });
  });
});
