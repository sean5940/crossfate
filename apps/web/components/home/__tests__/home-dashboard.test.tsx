// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { HomeDashboard } from "../HomeDashboard";
import { getHomeMessages } from "../messages";

afterEach(cleanup);

function renderCards(locale: "ko" | "en", groupOpen: boolean) {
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
  it.each([
    ["ko", ""],
    ["en", "/en"],
  ] as const)("%s 에서 그룹 단계가 열렸으면 개인이 한 줄을 다 쓰고 그룹과 궁합이 한 줄을 나눈다", (locale, prefix) => {
    expect(renderCards(locale, true)).toEqual([
      { href: `${prefix}/birth`, isWide: true },
      { href: `${prefix}/birth?start=group`, isWide: false },
      { href: `${prefix}/birth?start=match`, isWide: false },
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
