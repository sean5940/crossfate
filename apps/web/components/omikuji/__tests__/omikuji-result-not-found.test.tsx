// @vitest-environment jsdom

/**
 * 뽑기 결과를 열지 못했을 때의 오류 상태가 안내·다시 열기·뽑기 화면 링크만 그리고 결과 구성 요소를 그리지 않는지 본다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";

import { OmikujiReloadButton } from "../OmikujiReloadButton";
import { OmikujiResultNotFound } from "../OmikujiResultNotFound";

afterEach(cleanup);

const KEY = (element: string) => `ux.epic_20261220_i2.02.${element}`;
const GRADE_NAMES = ["대운", "중운", "소운", "보통", "소흉", "중흉", "대흉", "대길", "길"];

describe("결과 오류 상태", () => {
  it("안내와 남은 횟수 아래에 다시 열기·뽑기 화면 링크만 나온다", () => {
    const { container } = render(<OmikujiResultNotFound />);

    const keys = [...container.querySelectorAll("[data-ux-key]")].map((node) => node.getAttribute("data-ux-key"));
    expect(keys).toEqual([KEY("open_fail"), KEY("open_retry"), KEY("back_to_draw")]);
    // main 은 라우트가 두르는 공통 틀이 그린다.
    expect(container.querySelectorAll("main")).toHaveLength(0);
    const titles = container.querySelectorAll("h1");
    expect(titles).toHaveLength(1);
    expect(titles[0]?.textContent).toBe("결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요.");
    const paragraphs = container.querySelectorAll("p");
    expect([...paragraphs].map((node) => node.textContent)).toEqual(["오늘 남은 뽑기 횟수는 그대로예요."]);
    for (const name of GRADE_NAMES) expect(container.textContent).not.toContain(name);
  });

  it("다시 열기는 채운 버튼 하나이고 뽑기 화면 링크는 테두리 컨트롤이다", () => {
    const { container } = render(<OmikujiResultNotFound />);

    const buttons = container.querySelectorAll("button");
    expect(buttons).toHaveLength(1);
    expect(buttons[0]?.textContent).toBe("다시 열기");
    expect(buttons[0]?.getAttribute("type")).toBe("button");
    expect(buttons[0]?.className).toContain(KR_PRIMARY_BUTTON);
    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0]?.textContent).toBe("뽑기 화면으로 가기");
    expect(links[0]?.getAttribute("href")).toBe("/omikuji");
    expect(links[0]?.className).toContain(KR_SECONDARY_BUTTON);
  });

  it("다시 열기를 누르면 같은 주소를 한 번 다시 부른다", () => {
    const reload = vi.fn();
    const { getByRole } = render(<OmikujiReloadButton label="다시 열기" uxKey={KEY("open_retry")} className="" reload={reload} />);

    fireEvent.click(getByRole("button"));

    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("뽑기 화면 주소를 따로 주면 링크가 그 주소로 간다", () => {
    const { container } = render(<OmikujiResultNotFound drawHref="/omikuji?from=result" />);

    expect(container.querySelector(`[data-ux-key="${KEY("back_to_draw")}"]`)?.getAttribute("href")).toBe("/omikuji?from=result");
  });
});
