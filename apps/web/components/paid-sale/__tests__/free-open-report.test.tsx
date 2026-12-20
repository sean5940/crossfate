// @vitest-environment jsdom
/**
 * 결제 없이 여는 상세 리포트 자리의 화면 요소를 본다(UX-epic-20261220-03, UXDR-0064).
 * 섹션이 있으면 모두 펼치고 결제 흔적이 없다. 섹션이 없으면 불러오기 오류와 다시 불러오기를 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { FreeOpenReport } from "../FreeOpenReport";

afterEach(cleanup);

const SECTIONS = [
  { title: "일", body: "회의에서 먼저 말을 꺼낸다." },
  { title: "사람", body: "오래 연락 없던 친구에게 문자를 보낸다." },
];

function keysOf(container: HTMLElement): string[] {
  return [...container.querySelectorAll("[data-ux-key]")].map((el) => el.getAttribute("data-ux-key") ?? "");
}

describe("무료 열기 리포트 자리", () => {
  it("섹션이 있으면 무료 안내와 모든 섹션 제목·본문을 펼치고 뽑기 링크를 둔다", () => {
    const { container } = render(
      <FreeOpenReport locale="ko" title="인생 흐름 상세" sections={SECTIONS} reloadHref="/ko/result/r-1" />,
    );

    expect(keysOf(container)).toEqual([
      "ux.open_to_unlock.01.report_area",
      "ux.open_to_unlock.01.report_title",
      "ux.epic_20261220.03.free_note",
      "ux.open_to_unlock.01.section_title",
      "ux.open_to_unlock.01.section_body",
      "ux.open_to_unlock.01.section_title",
      "ux.open_to_unlock.01.section_body",
      "ux.epic_20261220.03.omikuji_link",
    ]);
    expect(container.textContent).toContain("오래 연락 없던 친구에게 문자를 보낸다.");
  });

  it("결제 링크·가격·흐림·자물쇠를 그리지 않는다", () => {
    const { container } = render(
      <FreeOpenReport locale="ko" title={null} sections={SECTIONS} reloadHref="/ko/result/r-1" />,
    );

    const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href") ?? "");
    expect(hrefs.some((href) => href.includes("checkout"))).toBe(false);
    expect(container.innerHTML).not.toMatch(/blur|aria-hidden/);
    expect(container.textContent).not.toMatch(/\u20a9|\uc6d0|\uc790\ubb3c\uc1e0|\uad6c\ub9e4/);
    expect(container.querySelector("button")).toBeNull();
  });

  it("섹션이 없으면 불러오기 오류와 지금 주소로 가는 다시 불러오기를 둔다", () => {
    const { container } = render(
      <FreeOpenReport locale="ko" title={null} sections={[{ title: "빈", body: " " }]} reloadHref="/ko/match/m-1" />,
    );

    expect(container.querySelector('[data-ux-key="ux.epic_20261220.03.load_error"]')?.textContent).toBe(
      "상세 풀이를 불러오지 못했어요.",
    );
    expect(container.querySelector('[data-ux-key="ux.epic_20261220.03.reload_button"]')?.getAttribute("href")).toBe(
      "/ko/match/m-1",
    );
    expect(container.querySelector('[data-ux-key="ux.open_to_unlock.01.report_title"]')?.textContent).toBe(
      "인생 흐름 상세",
    );
  });

  it("한국어 밖 화면에는 뽑기 링크를 두지 않는다", () => {
    const { container } = render(
      <FreeOpenReport locale="en" title="Reading" sections={SECTIONS} reloadHref="/en/result/r-1" />,
    );

    expect(keysOf(container)).not.toContain("ux.epic_20261220.03.omikuji_link");
  });
});
