// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PageFrame } from "@/components/ui/PageFrame";
import { getMessages } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";

// 해설·약관 페이지 머리의 이름과 홈 링크. 한국어 판에서 영문 대문자 「CROSSFATE」 가 보이던 곳이다(83건 H4a~d).
// 이름과 홈 링크는 공통 틀이 그린다. 페이지는 틀을 쓰고 이름을 바꿔 넣지 않는다.
const PAGES = [
  ["../../../app/[locale]/system/[slug]/page.tsx", "/system/saju"],
  ["../../../app/[locale]/compare/[slug]/page.tsx", "/compare/saju-vs-astrology"],
  ["../../../app/[locale]/type/[slug]/page.tsx", "/type/a"],
  ["../../../app/[locale]/legal/[slug]/page.tsx", "/legal/terms"],
] as const;

const FRAME_TAG = /<PageFrame\s[^>]*>/g;

describe("해설 페이지의 서비스 이름과 홈 링크", () => {
  it.each(PAGES)("%s 는 공통 틀을 쓰고 CROSSFATE 글자를 박지 않는다", (page) => {
    const source = readFileSync(fileURLToPath(new URL(page, import.meta.url)), "utf8");
    const frames = source.match(FRAME_TAG) ?? [];
    expect(frames.length).toBeGreaterThan(0);
    for (const frame of frames) {
      expect(frame).toContain("locale={locale}");
      expect(frame).not.toContain("title=");
    }
    expect(source).not.toContain("CROSSFATE");
  });

  it.each(PAGES.flatMap(([, path]) => [["ko", path] as const, ["en", path] as const]))(
    "%s 판 %s 의 틀은 로캘 브랜드 이름과 홈 링크를 그린다",
    (locale, path) => {
      const root = document.createElement("div");
      root.innerHTML = renderToStaticMarkup(
        createElement(PageFrame, { locale, pathname: path } as ComponentProps<typeof PageFrame>, "본문"),
      );
      expect(root.querySelector("header p")?.textContent).toBe(getMessages(locale).ui.meta.brand);
      expect(root.querySelectorAll(`nav a[href="${publicPath(locale, "")}"]`)).toHaveLength(1);
      expect(root.textContent).not.toContain("CROSSFATE");
    },
  );
});
