// @vitest-environment node
/**
 * support/ux-registry.ts 의 상수가 brief.md 5절 원문과 글자 그대로 같은지 확인하는 파일이다.
 * UX Key 48개가 표의 uxkey 줄과 같은지 본다. 화면 문구 여섯 칸과 약관 네 칸이 5.1·5.7 원문에 있는지도 본다.
 * 구현이 쓰는 상수와의 대조는 여기서 하지 않는다. 그 대조는 인수 시험 파일이 대조 함수로 한다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { UXDR_0002, UX_KEY_REGISTRY } from "./support/ux-registry";

const brief = readFileSync(fileURLToPath(new URL("../../../.planning/epics/open-to-unlock/brief.md", import.meta.url)), "utf8");
const section51 = brief.slice(brief.indexOf("### 5.1 "), brief.indexOf("### 5.2 "));
const section57 = brief.slice(brief.indexOf("### 5.7 "), brief.indexOf("### 5.8 "));

describe("env: ux-registry 상수와 brief.md 5절 원문", () => {
  it("env: UX Key 상수 48개는 brief.md 표의 uxkey 줄 48개와 순서까지 같다", () => {
    const briefKeys = [...brief.matchAll(/^\| (uxkey:\S+) \|/gm)].map((match) => match[1]);

    expect(briefKeys).toHaveLength(48);
    expect(UX_KEY_REGISTRY).toEqual(briefKeys);
  });

  it("env: 화면 문구 여섯 칸은 5.1 의 목차 머리말과 5.7 표의 다섯 줄에 글자 그대로 들어 있다", () => {
    expect(section51).toContain(`\`${UXDR_0002.tocHeading}\` 머리말`);
    expect(section57).toContain(`| 열기 전 안내 문구 | ${UXDR_0002.notice} |`);
    expect(section57).toContain(`| 열어보기 버튼 | ${UXDR_0002.openButton} |`);
    expect(section57).toContain(`| 진행 중 표시 | ${UXDR_0002.opening} |`);
    expect(section57).toContain(`| 오류 문구(error) | ${UXDR_0002.errorServer} |`);
    expect(section57).toContain(`| 오류 문구(offline) | ${UXDR_0002.errorOffline} |`);
  });

  it("env: 약관 네 칸은 5.7 표의 약관 절 제목과 문장 1·2·3 줄에 글자 그대로 들어 있다", () => {
    expect(section57).toContain(`| 약관 절 제목 | ${UXDR_0002.termsHeading} |`);
    expect(section57).toContain(`| 약관 문장 1 | ${UXDR_0002.termsClauseOpenStart} |`);
    expect(section57).toContain(`| 약관 문장 2 | ${UXDR_0002.termsClauseRefundWindow} |`);
    expect(section57).toContain(`| 약관 문장 3 | ${UXDR_0002.termsClauseTocPreview} |`);
  });
});
