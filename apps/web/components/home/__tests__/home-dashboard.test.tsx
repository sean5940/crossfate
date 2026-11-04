// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { HomeDashboard } from "../HomeDashboard";
import { getHomeMessages } from "../messages";

afterEach(cleanup);

function cardHrefs(locale: "ko" | "en", groupOpen: boolean): string[] {
  const { container } = render(
    <HomeDashboard locale={locale} messages={getHomeMessages(locale)} readingCount={null} groupOpen={groupOpen} />,
  );
  return Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href") ?? "");
}

describe("메인 기능 카드와 그룹 단계", () => {
  it("한국어에서 그룹 단계가 열렸으면 그룹 카드가 있다", () => {
    expect(cardHrefs("ko", true).filter((href) => href.includes("start=group"))).toHaveLength(1);
  });

  it("그룹 단계가 닫혔으면 어느 언어에도 그룹 카드가 없고 나머지 카드는 남는다", () => {
    for (const locale of ["ko", "en"] as const) {
      const hrefs = cardHrefs(locale, false);
      expect(hrefs.filter((href) => href.includes("start=group")), `${locale} 그룹 카드`).toEqual([]);
      expect(hrefs.filter((href) => href.includes("start=match")), `${locale} 궁합 카드`).toHaveLength(1);
      cleanup();
    }
  });
});
