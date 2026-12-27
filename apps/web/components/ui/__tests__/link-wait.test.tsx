// @vitest-environment jsdom
/** 새 화면을 기다리는 링크가 다시 눌리지 않는지, 연결이 멎었을 때는 다시 눌리는지 본다. 메뉴와 그 밖의 링크가 같은 규칙을 쓴다. */
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const status = vi.hoisted(() => ({ pending: false }));

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ prefetch, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) =>
      createElement("a", { "data-prefetch": String(prefetch), ...rest }),
    useLinkStatus: () => ({ pending: status.pending }),
  };
});

const { Link } = await import("../Link");
const { LinkWait } = await import("../LinkWait");
const { NavLink, NavMark } = await import("../NavLink");

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  status.pending = false;
});

it("공통 링크는 새 화면을 기다리는 동안에만 눌린 표지를 단다", () => {
  const element = () => <Link href="/manse">만세력</Link>;
  const view = render(element());
  const mark = () => view.getByRole("link").querySelector("[data-link-wait]");
  expect(mark()).toBeNull();
  status.pending = true;
  view.rerender(element());
  expect(mark()).not.toBeNull();
  status.pending = false;
  view.rerender(element());
  expect(mark()).toBeNull();
});

const MARKS: [string, () => ReactNode][] = [
  ["메뉴", () => <NavMark active={false}>그림</NavMark>],
  ["그 밖의 링크", () => <LinkWait />],
];

describe.each(MARKS)("%s", (_name, mark) => {
  function show() {
    const pressed = vi.fn((click: MouseEvent) => click.preventDefault());
    const element = () => (
      <NavLink href="/manse" onClick={pressed}>
        {mark()}
        만세력
      </NavLink>
    );
    const view = render(element());
    const wait = (pending: boolean) => {
      status.pending = pending;
      view.rerender(element());
    };
    return { link: view.getByRole("link"), pressed, wait };
  }

  it("기다리는 동안의 누름은 링크에 닿지 않고 다 받으면 다시 눌린다", () => {
    const { link, pressed, wait } = show();
    fireEvent.click(link);
    expect(pressed).toHaveBeenCalledTimes(1);

    wait(true);
    // 키보드 누름도 링크 자신에 click 으로 온다.
    expect(fireEvent.click(link), "문서를 새로 열지도 않는다").toBe(false);
    expect(pressed).toHaveBeenCalledTimes(1);

    wait(false);
    fireEvent.click(link);
    expect(pressed).toHaveBeenCalledTimes(2);
  });

  it("8초가 지나도 안 오면 다시 누를 수 있다", () => {
    const { link, pressed, wait } = show();
    wait(true);
    vi.advanceTimersByTime(7_999);
    fireEvent.click(link);
    expect(pressed).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    fireEvent.click(link);
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it.each([{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }])("새 탭으로 여는 누름(%o)은 막지 않는다", (init) => {
    const { link, pressed, wait } = show();
    wait(true);
    fireEvent.click(link, init);
    expect(pressed).toHaveBeenCalledTimes(1);
  });
});
