// @vitest-environment jsdom
/** 공통 틀이 머리·언어·내비를 한 번씩 두고, 본문과 가를 수 있게 표지를 다는지 본다. */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NewyearNav } from "@/components/newyear/NewyearNav";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import en from "@/i18n/en/frame.json";
import ko from "@/i18n/ko/frame.json";
import type { AppLocale } from "@/i18n/config";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));

afterEach(cleanup);

function open(locale: AppLocale, pathname: string, layout?: "single" | "two-column") {
  return render(
    <ScreenFrame locale={locale} pathname={pathname} open={["ko", "en"]} layout={layout}>
      <h1>본문</h1>
    </ScreenFrame>,
  ).container;
}

function keys(value: unknown, path = ""): string[] {
  if (typeof value !== "object" || value === null) return [path];
  return Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`));
}

describe("ScreenFrame", () => {
  it("본문은 main 하나에 있고 머리와 내비는 틀 표지를 단다", () => {
    const container = open("ko", "/");
    const main = container.querySelectorAll("main");
    expect(main).toHaveLength(1);
    expect(main[0]!.querySelector("h1")?.textContent).toBe("본문");
    expect(container.querySelector("[data-screen-frame]")).not.toBeNull();
    const chrome = [...container.querySelectorAll("[data-frame-chrome]")];
    expect(chrome.some((el) => el.matches("header"))).toBe(true);
    expect(chrome.some((el) => el.matches("nav"))).toBe(true);
    expect(chrome.some((el) => el.contains(container.querySelector("h1")))).toBe(false);
  });

  it("언어 줄은 하나이고 첫 화면의 Key 를 단다", () => {
    for (const [locale, pathname] of [["ko", "/"], ["en", "/en"]] as const) {
      const container = open(locale, pathname);
      expect(container.querySelectorAll("[data-language-links]")).toHaveLength(1);
      expect(container.querySelectorAll('[data-ux-key="ux.crossfate_s3_design_md.01.lang_current"]')).toHaveLength(1);
      expect(container.querySelectorAll('[data-ux-key="ux.crossfate_s3_design_md.01.lang_en"]')).toHaveLength(1);
      cleanup();
    }
  });

  it("머리 64·72, 서랍 280, 본문 920, 바닥 내비 80 이다", () => {
    const container = open("ko", "/");
    expect(container.querySelector("header")!.className).toMatch(/min-h-16\b.*min-\[840px\]:min-h-\[72px\]/);
    expect(container.querySelector("[data-screen-frame]")!.className).toContain(
      "min-[840px]:grid-cols-[280px_minmax(0,1fr)]",
    );
    expect(container.querySelector("main")!.outerHTML).toContain("max-w-[920px]");
    expect(container.querySelector("nav[data-frame-chrome] ul")!.className).toMatch(/\bh-20\b/);
  });

  it("두 단은 560 과 336 이고 한 단은 나누지 않는다", () => {
    expect(open("ko", "/", "two-column").innerHTML).toContain("minmax(0,560fr)_minmax(0,336fr)");
    cleanup();
    expect(open("ko", "/").innerHTML).not.toContain("336fr");
  });

  it("지금 쪽을 하나만 알리고, 내비에 신년 링크를 두지 않는다", () => {
    const container = open("ko", "/");
    const current = container.querySelectorAll('nav[data-frame-chrome] [aria-current="page"]');
    expect([...current].map((a) => a.getAttribute("href"))).toEqual(["/"]);
    expect(container.querySelector('a[href$="/newyear"]')).toBeNull();
    cleanup();
    expect(open("ko", "/deleted").querySelector('[aria-current="page"]')).toBeNull();
    cleanup();
    // 같은 갈래의 아래 쪽은 고른 모양만 하고 「지금 쪽」이라고 읽지 않는다.
    expect(open("ko", "/santong/result/2026-12-01/1").querySelector('[aria-current="page"]')).toBeNull();
  });

  // 글자 뒤 바탕을 조상에서 찾는 대비 검사가 고른 항목의 바탕을 볼 수 있어야 한다.
  it.each([
    ["공통 틀", () => open("ko", "/").querySelector("nav[data-frame-chrome]")!],
    ["신년 틀", () => render(<NewyearNav locale="ko" />).container.querySelector("nav")!],
  ])("%s: 고른 항목의 넓은 폭 바탕은 링크가 직접 깔고 좁은 폭 바탕은 아이콘 뒤에만 있다", (_name, draw) => {
    const links = [...draw().querySelectorAll("a")];
    const wide = links.filter((link) => link.className.includes("min-[840px]:bg-[linear-gradient("));
    expect(wide.map((link) => link.getAttribute("href"))).toEqual(["/"]);
    const link = wide[0]!;
    expect(link.className).toContain("min-[840px]:dark:bg-(--kr-jagae)");
    expect(link.className).not.toMatch(/(^|\s)(dark:)?bg-/);
    expect(link.querySelector("span.absolute")).toBeNull();
    const icon = link.querySelector("svg")!.parentElement!;
    expect(icon.className).toMatch(/(^|\s)bg-\[linear-gradient\(/);
    expect(icon.className).toContain("min-[840px]:contents");
  });

  // 처음 온 휴대폰에서 메뉴와 쿠키 안내가 함께 쌓여 첫 단추를 가린 적이 있다.
  it.each([
    ["공통 틀", () => open("ko", "/").querySelector("nav[data-frame-chrome]")!],
    ["신년 틀", () => render(<NewyearNav locale="ko" />).container.querySelector("nav")!],
  ])("%s: 막대는 바닥에 붙어 쿠키 안내 뒤에 있고 초점이 들어올 때만 안내 위로 올라온다", (_name, draw) => {
    const classes = draw().className.split(/\s+/);
    expect(classes).toEqual(expect.arrayContaining(["sticky", "bottom-0", "z-20", "min-[840px]:bottom-auto"]));
    expect(classes.filter((name) => name.includes("--consent-banner-h"))).toEqual([
      "max-[840px]:focus-within:bottom-(--consent-banner-h,0px)",
    ]);
  });

  it("영어 내비에는 한국어에만 있는 화면이 없다", () => {
    const hrefs = [...open("en", "/en").querySelectorAll("nav[data-frame-chrome] a")].map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/en/birth");
    expect(hrefs).toContain("/en/santong");
    expect(hrefs).toContain("/en/type");
    expect(hrefs.filter((href) => /manse|group/.test(href ?? ""))).toEqual([]);
  });

  it.each(["ko", "en"] as const)("%s 산통 화면에서는 산통 항목이 고른 모양이다", (locale) => {
    const path = locale === "ko" ? "/santong" : "/en/santong";
    const here = open(locale, path).querySelectorAll('nav[data-frame-chrome] a[aria-current="page"]');
    expect([...here].map((a) => a.getAttribute("href"))).toEqual([path]);
  });

  it("두 언어의 문구 키가 같다", () => {
    expect(keys(en)).toEqual(keys(ko));
    expect(keys(ko).length).toBeGreaterThan(1);
  });
});
