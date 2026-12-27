// @vitest-environment jsdom
/**
 * 결제 없이 여는 상세 리포트 자리의 화면 요소를 본다(UX-epic-20261220-03, UXDR-0064).
 * 섹션이 있으면 지금 구간이나 첫 섹션만 펼치고 결제 흔적이 없다. 섹션이 없으면 불러오기 오류와 다시 불러오기를 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { homeOmikujiEntryCopy } from "../../home/omikuji-entry";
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
  it("섹션이 있으면 무료 안내와 모든 섹션 제목·본문을 담고 뽑기 링크를 둔다", () => {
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

  it("지금 구간이 있으면 그 섹션만 펼치고 표시를 제목 옆으로 옮긴다", () => {
    const sections = [
      { title: "7~16세", body: "혼자 선다.\n관계: 친구가 는다." },
      { title: "17~26세", body: "지금\n일이 많다.\n피할 것: 큰돈 빌려주기." },
    ];
    const { container } = render(
      <FreeOpenReport locale="ko" title={null} sections={sections} currentLabel="지금" reloadHref="/ko/result/r-1" />,
    );

    const folds = [...container.querySelectorAll("details")];
    expect(folds.map((fold) => fold.open)).toEqual([false, true]);
    expect(folds[1]?.querySelector("summary")?.textContent).toBe("17~26세지금");
    expect(folds[1]?.querySelector("p")?.textContent).toBe("일이 많다.피할 것: 큰돈 빌려주기.");
    expect([...container.querySelectorAll("b")].map((label) => label.textContent)).toEqual(["관계:", "피할 것:"]);
  });

  it("지금 구간이 없으면 첫 섹션만 펼친다", () => {
    const { container } = render(
      <FreeOpenReport locale="ko" title={null} sections={SECTIONS} reloadHref="/ko/match/m-1" />,
    );

    expect([...container.querySelectorAll("details")].map((fold) => fold.open)).toEqual([true, false]);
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

  it("뽑기 링크를 언어마다 그 언어 글과 주소로 둔다", () => {
    const draw = (locale: "en" | "ja" | "zh-hant" | "th" | "vi") =>
      render(<FreeOpenReport locale={locale} title="Reading" sections={SECTIONS} reloadHref={`/${locale}/result/r-1`} />).container;

    const en = draw("en").querySelector('[data-ux-key="ux.epic_20261220.03.omikuji_link"]');
    expect(en?.getAttribute("href")).toBe("/en/santong");
    expect(en?.textContent).toBe("Shake a Korean fortune stick");
    for (const locale of ["ja", "zh-hant", "th", "vi"] as const) {
      const link = draw(locale).querySelector(`[data-ux-key="ux.epic_20261220.03.omikuji_link"]`);
      expect(link?.getAttribute("href")).toBe(`/${locale}/santong`);
      // 영어 글이 남지 않고 첫 화면 입구와 같은 글이다.
      expect(link?.textContent).toBe(homeOmikujiEntryCopy(locale).link);
    }
  });

  it("번체만 이름표 뒤에 빈칸 없는 전각 쌍점을 쓴다", () => {
    const body = (locale: "ko" | "ja" | "zh-hant" | "th") =>
      render(<FreeOpenReport locale={locale} title="Reading" sections={[{ title: "A", body: "Work: slow" }]} reloadHref="/" />).container
        .querySelector(`[data-ux-key="ux.open_to_unlock.01.section_body"]`)?.textContent;

    expect(body("zh-hant")).toBe("Work\uff1aslow");
    for (const locale of ["ko", "ja", "th"] as const) expect(body(locale), locale).toBe("Work: slow");
  });
});
