// @vitest-environment jsdom
/** 메뉴가 보던 화면을 다 그린 뒤에만 다음 화면을 미리 받고, 누르면 바로 표시를 옮기는지 본다. */
import { act, cleanup, render } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const status = vi.hoisted(() => ({ pending: "" }));

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/link", async () => {
  const { createContext, createElement, useContext } = await import("react");
  const Href = createContext("");
  return {
    default: ({ prefetch, href = "", ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) =>
      createElement(Href.Provider, { value: href }, createElement("a", { href, "data-prefetch": String(prefetch), ...rest })),
    useLinkStatus: () => ({ pending: useContext(Href) === status.pending }),
  };
});

const MENU = ["/", "/birth", "/santong", "/guides", "/type"];

/** 문서마다 한 번뿐인 상태라 시험마다 모듈을 새로 읽는다. */
async function openMenu() {
  vi.resetModules();
  const { ScreenNav } = await import("@/components/ui/ScreenNav");
  const { container } = render(<ScreenNav locale="ko" path="/birth" />);
  const links = [...container.querySelectorAll("a")];
  return { container, links, prefetched: () => links.filter((link) => link.dataset.prefetch === "true").map((link) => link.getAttribute("href")) };
}

function readyState(value: DocumentReadyState): void {
  Object.defineProperty(document, "readyState", { configurable: true, get: () => value });
}

function browser(fields: { userAgent?: string; connection?: { saveData: boolean } }): void {
  for (const [name, value] of Object.entries(fields)) Object.defineProperty(navigator, name, { configurable: true, get: () => value });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  status.pending = "";
  Reflect.deleteProperty(document, "readyState");
  Reflect.deleteProperty(navigator, "userAgent");
  Reflect.deleteProperty(navigator, "connection");
  Reflect.deleteProperty(window, "requestIdleCallback");
});

describe("메뉴의 미리 받기", () => {
  it("문서를 다 받기 전에는 하나도 미리 받지 않고 다 받아 한가해지면 다섯 화면을 모두 받는다", async () => {
    readyState("interactive");
    const { prefetched } = await openMenu();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(prefetched()).toEqual([]);

    act(() => void window.dispatchEvent(new Event("load")));
    expect(prefetched()).toEqual([]);
    act(() => void vi.advanceTimersByTime(300));
    expect(prefetched()).toEqual(MENU);
  });

  it("한가한 때를 알려 주는 브라우저에서는 그때 받는다", async () => {
    let idle: (() => void) | undefined;
    window.requestIdleCallback = (run) => {
      idle = run as unknown as () => void;
      return 1;
    };
    const { prefetched } = await openMenu();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(prefetched()).toEqual([]);
    act(() => idle!());
    expect(prefetched()).toEqual(MENU);
  });

  it.each([
    ["검색 로봇", { userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }],
    ["네이버 로봇", { userAgent: "Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)" }],
    ["데이터를 아끼는 사람", { connection: { saveData: true } }],
  ])("%s에게는 미리 받지 않는다", async (_who, fields) => {
    browser(fields);
    const { prefetched } = await openMenu();
    act(() => void vi.advanceTimersByTime(60_000));
    expect(prefetched()).toEqual([]);
  });

  it("이름에 bot 이 든 휴대폰은 로봇으로 보지 않는다", async () => {
    browser({ userAgent: "Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36" });
    const { prefetched } = await openMenu();
    act(() => void vi.advanceTimersByTime(300));
    expect(prefetched()).toEqual(MENU);
  });
});

describe("누른 메뉴의 표시", () => {
  it("새 화면을 기다리는 동안 누른 항목만 고른 조각을 받는다", async () => {
    status.pending = "/type";
    const { container, links } = await openMenu();
    const waiting = container.querySelectorAll("[data-nav-pending]");
    expect(waiting).toHaveLength(1);
    expect(waiting[0]!.closest("a")!.getAttribute("href")).toBe("/type");
    expect(waiting[0]!.className).toMatch(/(^|\s)bg-\[linear-gradient\(/);
    // 지금 쪽을 알리는 값은 새 화면이 뜬 뒤에 바뀐다.
    expect(links.filter((link) => link.getAttribute("aria-current") === "page").map((link) => link.getAttribute("href"))).toEqual(["/birth"]);
  });

  it("아무것도 누르지 않으면 표시가 없다", async () => {
    expect((await openMenu()).container.querySelector("[data-nav-pending]")).toBeNull();
  });
});
