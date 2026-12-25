// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { HomeDashboard } from "../HomeDashboard";
import { getHomeMessages } from "../messages";

afterEach(cleanup);

function renderCards(locale: AppLocale, groupOpen: boolean) {
  const { container } = render(
    <HomeDashboard locale={locale} messages={getHomeMessages(locale)} groupOpen={groupOpen} />,
  );
  const links = Array.from(container.querySelectorAll("a"));
  return links.map((a) => ({
    href: a.getAttribute("href") ?? "",
    isWide: a.closest("li")?.classList.contains("col-span-2") ?? false,
  }));
}

describe("메인 기능 카드와 그룹 단계", () => {
  it("한국어에서 그룹 단계가 열렸으면 개인이 한 줄을 다 쓰고 그룹과 궁합이 한 줄을 나눈다", () => {
    expect(renderCards("ko", true)).toEqual([
      { href: "/birth", isWide: true },
      { href: "/birth?start=group", isWide: false },
      { href: "/birth?start=match", isWide: false },
    ]);
  });

  it.each(["en", "ja"] as const)("%s 도 그룹 단계가 열렸으면 한국어와 같은 세 조각을 둔다", (locale) => {
    expect(renderCards(locale, true)).toEqual([
      { href: `/${locale}/birth`, isWide: true },
      { href: `/${locale}/birth?start=group`, isWide: false },
      { href: `/${locale}/birth?start=match`, isWide: false },
    ]);
  });

  it.each(["zh-hant", "th", "vi"] as const)("%s 에는 그룹 화면이 없어 그룹 단계가 열려도 궁합이 한 줄을 다 쓴다", (locale) => {
    expect(renderCards(locale, true)).toEqual([
      { href: `/${locale}/birth`, isWide: true },
      { href: `/${locale}/birth?start=match`, isWide: true },
    ]);
  });

  it("그룹 단계가 닫혔으면 어느 언어에도 그룹 카드가 없고 궁합이 한 줄을 다 쓴다", () => {
    for (const locale of ["ko", "en"] as const) {
      const cards = renderCards(locale, false);
      expect(cards.filter(({ href }) => href.includes("start=group")), `${locale} 그룹 카드`).toEqual([]);
      const match = cards.filter(({ href }) => href.includes("start=match"));
      expect(match.map(({ isWide }) => isWide), `${locale} 궁합 카드`).toEqual([true]);
      cleanup();
    }
  });
});
