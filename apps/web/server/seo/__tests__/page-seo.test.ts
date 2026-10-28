import { describe, expect, it } from "vitest";

import { publicPageHeading } from "../page-seo";
import type { PublicPage } from "../public-pages";

const COMPARE: PublicPage = {
  key: "compare:saju-vs-thai",
  kind: "compare",
  slug: "saju-vs-thai",
  paths: new Map(),
  lastModified: null,
};

describe("비교 페이지 제목", () => {
  it("한국어 제목은 화면 h1 글과 같이 쉼표 뒤에 공백 없이 질문이 이어진다", () => {
    expect(publicPageHeading(COMPARE, "ko")).toBe("사주와 태국 점성술,무엇이 다른가");
  });

  it("영어 제목도 짝 제목과 질문 사이에 공백이 없다", () => {
    expect(publicPageHeading(COMPARE, "en")).toMatch(/:What's the difference\?$/);
  });
});
