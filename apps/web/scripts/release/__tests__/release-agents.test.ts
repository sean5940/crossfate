import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { AGENTS_RELEASE_RULES, AGENTS_RETIRED_RULES, checkAgentsRules } from "../agents-rules.ts";

describe("release agents rules", () => {
  it("AC9 AGENTS.md 가 관문에 맞춘 배포 규칙을 글자 그대로 싣고 지운 규칙은 싣지 않는다", () => {
    // 이 파일 위치(apps/web/scripts/release/__tests__)에서 저장소 루트까지 올라간다.
    const text = readFileSync(new URL("../../../../../AGENTS.md", import.meta.url), "utf8");

    expect(checkAgentsRules(text)).toEqual({ retiredPresent: false, datePresent: true, missingRules: [] });
  });

  it("AC9 규칙 검사는 빠진 문장과 되살아난 옛 문장을 잡는다", () => {
    const all = `2026-11-26 결정\n${AGENTS_RELEASE_RULES.join("\n")}`;

    expect(checkAgentsRules(all.replace(AGENTS_RELEASE_RULES[1] ?? "", ""))).toMatchObject({ missingRules: [1] });
    expect(checkAgentsRules(`${all}\n${AGENTS_RETIRED_RULES[1] ?? ""}`)).toMatchObject({ retiredPresent: true });
  });
});
