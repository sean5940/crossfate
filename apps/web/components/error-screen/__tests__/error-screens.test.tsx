// @vitest-environment jsdom

/**
 * 화면을 열지 못했을 때의 두 화면이다. 언어마다 자기 글이 나오고 「다시 열기」 가 까닭에 맞는 일을 하는지 본다.
 * `global-error` 는 `<html>` 을 스스로 그려서 서버 그리기로 마크업만 본다. 단추는 두 화면이 같은 훅을 쓴다.
 */
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const path = vi.hoisted(() => ({ now: "/" }));
vi.mock("next/navigation", async (actual) => ({
  ...(await actual<typeof import("next/navigation")>()),
  usePathname: () => path.now,
}));

import { UnrecognizedActionError } from "next/dist/client/components/unrecognized-action-error";

import ErrorScreen from "@/app/[locale]/error";
import GlobalErrorScreen from "@/app/global-error";
import { stayWhenOffline } from "@/components/error-screen/reopen";
import { I18nProvider } from "@/i18n/client";
import { SUPPORTED_LOCALES, localePath, type SupportedLocale } from "@/i18n/config";
import { ERROR_SCREEN_COPY, errorLocaleOf } from "@/i18n/error-screen";
import { getMessages, pickClientMessages } from "@/i18n/messages";

const check = vi.fn<() => Promise<{ ok: boolean }>>();
const reload = vi.fn();
const retry = vi.fn();

beforeEach(() => {
  check.mockReset().mockResolvedValue({ ok: true });
  reload.mockReset();
  retry.mockReset();
  vi.stubGlobal("fetch", check);
  vi.stubGlobal("location", { reload });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function show(error: Error, locale: SupportedLocale = "ko") {
  return render(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      <ErrorScreen error={error} retry={retry} />
    </I18nProvider>,
  );
}

function showGlobal(pathname: string): Document {
  path.now = pathname;
  const html = renderToStaticMarkup(<GlobalErrorScreen error={new Error("boom")} retry={retry} />);
  return new DOMParser().parseFromString(html, "text/html");
}

const press = () => act(async () => void fireEvent.click(screen.getByRole("button")));

describe("글", () => {
  it.each(SUPPORTED_LOCALES)("%s 는 네 칸이 모두 있고 두 화면에 그대로 나온다", (locale) => {
    const t = ERROR_SCREEN_COPY[locale];
    expect(Object.values(t).filter((text) => text.trim() !== "")).toHaveLength(4);

    const { container } = show(new Error("boom"), locale);
    const page = showGlobal(localePath(locale, "/birth"));
    for (const root of [container, page.body]) {
      expect(root.querySelector("h1")?.textContent).toBe(t.title);
      expect(root.querySelector("p")?.textContent).toBe(t.body);
      expect([...root.querySelectorAll("button")].map((button) => button.textContent)).toEqual([t.retry]);
      expect([...root.querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
        [t.home, localePath(locale, "/")],
      ]);
      // 오류의 까닭은 적지 않는다.
      expect(root.textContent).not.toContain("boom");
    }
    expect(page.title).toBe(t.title);
  });

  it("언어마다 글이 다르다. 한 언어의 글을 다른 언어에 남겨 두지 않았다", () => {
    expect(new Set(SUPPORTED_LOCALES.map((locale) => ERROR_SCREEN_COPY[locale].body)).size).toBe(SUPPORTED_LOCALES.length);
  });

  it("채운 단추는 하나다", () => {
    const { container } = show(new Error("boom"));
    expect(container.querySelectorAll('[data-ui="button-primary"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-ui="button-secondary"]')).toHaveLength(0);
  });
});

describe("다시 열기", () => {
  it("한 번 누르면 다시 받기를 한 번 부르고 문서는 새로 열지 않는다", async () => {
    show(new Error("boom"));
    await press();
    expect(retry).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
  });

  it.each([
    ["묶음 파일이 없어졌으면", () => Object.assign(new Error("Failed to load chunk"), { name: "ChunkLoadError" })],
    ["제출 주소가 없어졌으면", () => new UnrecognizedActionError("not found")],
  ])("%s 문서를 새로 연다", async (_when, make) => {
    show(make());
    await press();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(retry).not.toHaveBeenCalled();
  });

  it("끊긴 채로 누르면 화면이 남고 연결된 뒤에 다시 누르면 연다", async () => {
    check.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    show(new Error("boom"));
    await press();
    expect(retry).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(false);
    await press();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("연결을 묻는 동안에는 다시 누를 수 없다", async () => {
    let answer: (response: { ok: boolean }) => void = () => {};
    check.mockReturnValueOnce(new Promise((done) => (answer = done)));
    show(new Error("boom"));
    await press();
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
    await press();
    await act(async () => answer({ ok: true }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

it.each([
  ["끊겼으면 막는다", false, 1],
  ["이어져 있으면 그대로 둔다", true, 0],
])("「처음으로」 는 %s", (_what, online, times) => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(online);
  const preventDefault = vi.fn();
  stayWhenOffline({ preventDefault });
  expect(preventDefault).toHaveBeenCalledTimes(times);
});

describe("언어 레이아웃이 던졌을 때 주소로 언어를 고른다", () => {
  it.each([
    ["/", "ko"],
    ["/birth", "ko"],
    ["/ko/birth", "ko"],
    ["/en", "en"],
    ["/ja/result/abc", "ja"],
    ["/zh-hant/birth", "zh-hant"],
    ["/fr/birth", "en"],
    ["/pt-br", "en"],
  ])("%s 는 %s 다", (pathname, locale) => {
    expect(errorLocaleOf(pathname)).toBe(locale);
  });

  it("우리 화면 이름을 모르는 언어로 읽지 않는다", () => {
    const screens = readdirSync(resolve(__dirname, "../../../app/[locale]"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("["))
      .map((entry) => entry.name);
    expect(screens.length).toBeGreaterThan(20);
    expect(screens.filter((name) => errorLocaleOf(`/${name}`) !== "ko")).toEqual([]);
  });

  it("문서의 언어와 쓰는 방향을 적는다", () => {
    expect(showGlobal("/ja/birth").documentElement.lang).toBe("ja");
    expect(showGlobal("/ar").documentElement.dir).toBe("rtl");
  });
});
