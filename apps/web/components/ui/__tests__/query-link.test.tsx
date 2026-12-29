// @vitest-environment jsdom
/** 고른 값이 붙은 주소가 화면 글에는 없고 어떤 길로 눌러도 그 주소가 열리는지 본다. */
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";

const opened = vi.hoisted((): string[] => []);

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    // 진짜 링크처럼 그릴 때 받은 주소를 쥐고 있다가 누르면 그 주소를 연다.
    default: ({ prefetch, href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean; href: string }) =>
      createElement("a", {
        ...rest,
        href,
        "data-prefetch": String(prefetch),
        onClick: (click: MouseEvent) => {
          click.preventDefault();
          opened.push(href);
        },
      }),
    useLinkStatus: () => ({ pending: false }),
  };
});

const { QueryLink } = await import("../QueryLink");

const PLAIN = "/th/zodiac-match";
const CHOSEN = "/th/zodiac-match?a=1&b=12";
const element = (
  <QueryLink page={PLAIN} params={{ a: "1", b: "12" }} className="underline">
    이 짝 보내기
  </QueryLink>
);

afterEach(() => {
  cleanup();
  opened.length = 0;
});

it("서버가 그린 글에는 고르기 전의 주소만 있다", () => {
  expect(renderToStaticMarkup(element)).toBe(`<a class="underline" rel="nofollow" href="${PLAIN}" data-prefetch="false">이 짝 보내기</a>`);
});

it.each([
  ["손가락이나 마우스 단추", (link: HTMLElement) => fireEvent.pointerDown(link)],
  ["마우스", (link: HTMLElement) => fireEvent.pointerEnter(link)],
  ["키보드 초점", (link: HTMLElement) => fireEvent.focus(link)],
])("%s 닿으면 고른 값이 붙은 주소가 되어 새 탭과 주소 복사도 그 주소를 쓴다", (_name, touch) => {
  const link = render(element).getByRole("link");
  expect(link.getAttribute("href")).toBe(PLAIN);
  touch(link);
  expect(link.getAttribute("href")).toBe(CHOSEN);
  fireEvent.click(link);
  expect(opened).toEqual([CHOSEN]);
});

it("닿은 적 없이 누르기만 와도 고른 값이 붙은 주소를 연다", () => {
  const link = render(element).getByRole("link");
  fireEvent.click(link);
  expect(opened).toEqual([CHOSEN]);
});
