import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

// 해설·약관 페이지 머리의 홈 링크. 한국어 판에서 영문 대문자 「CROSSFATE」 가 보이던 곳이다(83건 H4a~d).
const PAGES = [
  "../../../app/[locale]/system/[slug]/page.tsx",
  "../../../app/[locale]/compare/[slug]/page.tsx",
  "../../../app/[locale]/type/[slug]/page.tsx",
  "../../../app/[locale]/legal/[slug]/page.tsx",
];

const HOME_LINK = /<Link\s+href=\{localePath\(locale, "\/"\)\}[^>]*>\s*([^<]*?)\s*<\/Link>/;

describe("해설 페이지 홈 링크 글자", () => {
  it.each(PAGES)("%s 의 홈 링크는 로캘 브랜드 이름을 쓰고 CROSSFATE 글자를 박지 않는다", (page) => {
    const source = readFileSync(fileURLToPath(new URL(page, import.meta.url)), "utf8");
    expect(source.match(HOME_LINK)?.[1]).toBe("{ui.meta.brand}");
    expect(source).not.toContain("CROSSFATE");
  });
});
