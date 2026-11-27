// @vitest-environment jsdom

/**
 * 뽑기 결과 라우트의 찾을 수 없음 화면이 제목·안내·뽑기 화면 링크만 그리고 결과 구성 요소를 그리지 않는지 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "../copy";
import { OmikujiResultNotFound } from "../OmikujiResultNotFound";

afterEach(cleanup);

/** 제목·링크 Key 는 이 에픽(epic-20261119-i2) 레지스트리로 옮겼고 안내 Key 는 앞 증분(i3) 그대로다. */
const KEY = (element: string) =>
  element === "not_found_message" ? `ux.omikuji_draw_i3.02.${element}` : `ux.epic_20261119_i2.02.${element}`;
const GRADE_NAMES = ["대운", "중운", "소운", "보통", "소흉", "중흉", "대흉"];

describe("결과 찾을 수 없음 화면", () => {
  it("주소를 주지 않고 그리면 서비스 이름 줄 아래 제목·안내·뽑기 화면 링크 셋만 나오고 링크가 뽑기 화면으로 간다", () => {
    const { container } = render(<OmikujiResultNotFound />);

    const keys = [...container.querySelectorAll("[data-ux-key]")].map((node) => node.getAttribute("data-ux-key"));
    expect(keys).toEqual([KEY("not_found_title"), KEY("not_found_message"), KEY("not_found_link")]);
    expect(container.querySelectorAll("main")).toHaveLength(1);
    const titles = container.querySelectorAll("h1");
    expect(titles).toHaveLength(1);
    expect(titles[0]?.textContent).toBe(OMIKUJI_RESULT_COPY_KO.notFoundTitle);
    const paragraphs = container.querySelectorAll("p");
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0]?.textContent).toBe("교차운세");
    expect((paragraphs[0] as Element).compareDocumentPosition(titles[0] as Element) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0);
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]?.textContent).toBe(OMIKUJI_RESULT_COPY_KO.notFoundLink);
    expect(links[0]?.getAttribute("href")).toBe("/omikuji");
    for (const name of GRADE_NAMES) expect(container.textContent).not.toContain(name);
  });

  it("뽑기 화면 주소를 따로 주면 링크가 그 주소로 간다", () => {
    const { container } = render(<OmikujiResultNotFound drawHref="/omikuji?from=result" />);

    expect(container.querySelector(`[data-ux-key="${KEY("not_found_link")}"]`)?.getAttribute("href")).toBe("/omikuji?from=result");
  });
});
