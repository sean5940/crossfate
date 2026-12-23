// @vitest-environment node
/** 루트 레이아웃이 두 판의 변수와 자체 호스팅 글꼴을 내고 외부 글꼴을 부르지 않는지 본다(ADR-0078 2.2). */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { ROOT_THEME_CSS } from "@/lib/design/theme-css";

import RootLayout from "../[locale]/layout";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("next/font/local", () => ({
  default: ({ variable }: { variable?: string }) => ({ className: "", variable: `font-${variable ?? ""}`, style: {} }),
}));

let html = "";
beforeAll(async () => {
  html = renderToStaticMarkup(await RootLayout({ children: <main>본문</main>, params: Promise.resolve({ locale: "ko" }) }));
});

describe("루트 레이아웃의 판과 글꼴", () => {
  it("외부 글꼴 주소를 하나도 싣지 않는다", () => {
    expect(html).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    expect(html).not.toMatch(/<link[^>]*rel="(preconnect|stylesheet)"/);
  });

  it("두 판의 변수를 한 번만 낸다", () => {
    expect(html.split(ROOT_THEME_CSS)).toHaveLength(2);
  });

  it("html 에 제목·본문 글꼴 변수를 달고 낙관 글꼴은 달지 않는다", () => {
    expect(/<html[^>]*class="([^"]*)"/.exec(html)?.[1]).toBe("font---kr-font-serif font---kr-font-sans");
  });

  it("판을 고르는 스크립트가 없다", () => {
    expect(html).not.toMatch(/matchMedia|data-theme/);
  });

  it("사이트 바닥은 공통 틀 표지를 단다", () => {
    expect(html).toMatch(/<footer[^>]*data-frame-chrome/);
  });
});
