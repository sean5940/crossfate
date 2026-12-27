// @vitest-environment jsdom

/**
 * 화면을 열지 못했을 때의 두 화면이다. 언어마다 자기 글이 나오고 「다시 열기」 가 까닭에 맞는 일을 하는지 본다.
 * `global-error` 는 `<html>` 을 스스로 그려서 마크업은 서버 그리기로 보고 단추는 따로 만든 문서에 그려서 누른다.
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
import { KR_BODY, KR_HEADLINE, KR_PRIMARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_SETTINGS, SUPPORTED_LOCALES, localePath, type SupportedLocale } from "@/i18n/config";
import { ERROR_SCREEN_COPY, errorLocaleOf } from "@/i18n/error-screen";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { KR_TOKENS } from "@/lib/design/kr-tokens";

const check = vi.fn<(url: string, init: RequestInit) => Promise<{ ok: boolean }>>();
const reload = vi.fn();
const retry = vi.fn();

beforeEach(() => {
  check.mockReset().mockResolvedValue({ ok: true });
  reload.mockReset();
  retry.mockReset();
  vi.stubGlobal("fetch", check);
  vi.stubGlobal("location", { reload, hash: "" });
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
/** 포커스를 잃지 않게 `disabled` 대신 `aria-disabled` 로 잠근다. */
const locked = () => screen.getByRole("button").getAttribute("aria-disabled") === "true";

describe("글", () => {
  it.each(SUPPORTED_LOCALES)("%s 는 네 칸이 모두 있고 두 화면에 그대로 나온다", (locale) => {
    const t = ERROR_SCREEN_COPY[locale];
    expect(Object.values(t).filter((text) => text.trim() !== "")).toHaveLength(4);
    // 언어 안의 화면은 `ui.json` 의 글을 받고 레이아웃까지 던진 화면은 아홉 언어를 모은 파일을 쓴다.
    expect(getMessages(locale).ui.errorScreen).toEqual(t);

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

  it("제목과 본문을 화면 낭독기에 알린다", () => {
    show(new Error("boom"));
    expect(screen.getByRole("alert").querySelector("h1 + p")).not.toBeNull();
  });

  it("레이아웃까지 던진 화면도 휴대폰 폭에 맞춘다", () => {
    const viewport = showGlobal("/").querySelector('meta[name="viewport"]');
    expect(viewport?.getAttribute("content")).toContain("width=device-width");
  });
});

describe("모양", () => {
  const classes = (element: Element | null | undefined) => new Set(element?.className.split(/\s+/).filter(Boolean));

  it("부품을 부르지 않고 적은 클래스가 공통 부품의 것과 같다", () => {
    const { container } = show(new Error("boom"));
    const button = container.querySelector("button");
    const link = container.querySelector("a");
    // 여는 동안 `aria-disabled` 로 잠그므로 흐리게 하는 조건만 다르다.
    const primary = KR_PRIMARY_BUTTON.replace("disabled:opacity-60", "aria-disabled:opacity-60");
    expect(classes(button)).toEqual(new Set(primary.split(" ")));
    /** 이 화면이 더한 것을 뺀 클래스다. */
    const without = (selector: string, added: string[]) =>
      new Set([...classes(container.querySelector(selector))].filter((name) => !added.includes(name)));
    expect(without("h1", ["text-balance", "outline-none"])).toEqual(new Set(KR_HEADLINE.split(" ")));
    expect(without("p", ["mt-4", "break-keep"])).toEqual(new Set(KR_BODY.split(" ")));
    const piece = container.querySelector("main > div > div");

    const { container: shared } = render(
      <PatchGrid columns={1}>
        <Patch tone="kr-saemosi">
          <Button variant="link" href="/">
            처음으로
          </Button>
        </Patch>
      </PatchGrid>,
    );
    // 단추가 아니라서 비활성 모양은 링크에 쓰이지 않는다.
    const sharedLink = classes(shared.querySelector("a"));
    sharedLink.delete("disabled:opacity-60");
    expect(classes(link)).toEqual(sharedLink);
    const sharedPiece = classes(shared.querySelector('[data-ui="patch"]'));
    expect([...classes(piece)].filter((name) => !sharedPiece.has(name))).toEqual([]);
    const sharedSeam = classes(shared.firstElementChild);
    expect([...classes(piece?.parentElement)].filter((name) => !sharedSeam.has(name))).toEqual([]);
  });

  it("채운 단추는 하나다", () => {
    const { container } = show(new Error("boom"));
    expect(container.querySelectorAll('[data-ui="button-primary"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-ui="button-secondary"]')).toHaveLength(0);
  });

  it("레이아웃까지 던진 화면의 색은 색 정본의 값과 같다", () => {
    const css = showGlobal("/").querySelector("style")?.textContent ?? "";
    const [day = "", night = ""] = css.split("@media (prefers-color-scheme:dark)");
    const roles = (text: string) => Object.fromEntries([...text.matchAll(/--(\w+):(#\w+)/g)].map(([, role, hex]) => [role, hex]));
    const { light, dark } = KR_TOKENS;
    expect(roles(day)).toEqual({
      b: light["kr-changho"],
      p: light["kr-saemosi"],
      s: light["kr-seam-day"],
      t: light["kr-ottchil"],
    });
    expect(roles(night)).toEqual({
      b: dark["kr-ottchil"],
      p: dark["kr-ottchil-raised"],
      s: dark["kr-seam-night"],
      t: dark["kr-mosi"],
    });
    expect(css).toContain(`background:${light["kr-hongwha"]};color:white`);
  });
});

it("뜰 때 제목에 포커스를 두고 누른 뒤에는 단추에 남긴다", async () => {
  show(new Error("boom"));
  expect(document.activeElement).toBe(screen.getByRole("heading"));
  screen.getByRole("button").focus();
  await press();
  expect(document.activeElement).toBe(screen.getByRole("button"));
});

describe("다시 열기", () => {
  it("레이아웃까지 던진 화면에서도 다시 받는다", async () => {
    path.now = "/";
    const page = document.implementation.createHTMLDocument();
    const container = page as unknown as HTMLElement;
    render(<GlobalErrorScreen error={new Error("boom")} retry={retry} />, { container, baseElement: container });
    await act(async () => page.querySelector("button")?.click());
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("주소에 # 가 있으면 문서를 새로 연다", async () => {
    vi.stubGlobal("location", { reload, hash: "#today" });
    show(new Error("boom"));
    await press();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(retry).not.toHaveBeenCalled();
  });

  it("답이 끝내 오지 않으면 5초 뒤에 단추가 풀린다", async () => {
    const limit = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(limit.signal);
    check.mockImplementationOnce(
      (_url, { signal }) => new Promise((_done, fail) => signal?.addEventListener("abort", () => fail(signal.reason))),
    );
    show(new Error("boom"));
    await press();
    expect(timeout).toHaveBeenCalledWith(5000);
    expect(locked()).toBe(true);
    await act(async () => limit.abort());
    expect(locked()).toBe(false);
    expect(retry).not.toHaveBeenCalled();
    await press();
    expect(retry).toHaveBeenCalledTimes(1);
  });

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
    expect(locked()).toBe(false);
    await press();
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("연결을 묻는 동안에는 다시 누를 수 없다", async () => {
    let answer: (response: { ok: boolean }) => void = () => {};
    check.mockReturnValueOnce(new Promise((done) => (answer = done)));
    show(new Error("boom"));
    await press();
    expect(locked()).toBe(true);
    await press();
    expect(check).toHaveBeenCalledTimes(1);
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

it("끊긴 채 「처음으로」 링크를 누르면 이동하지 않는다", () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  show(new Error("boom"));
  expect(fireEvent.click(screen.getByRole("link"))).toBe(false);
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

  // 언어 이름의 대소문자는 `lang` 에서 가리지 않는다.
  it.each(SUPPORTED_LOCALES)("%s 문서의 언어와 쓰는 방향이 언어 설정과 같다", (locale) => {
    const { lang, dir } = showGlobal(`/${locale}/birth`).documentElement;
    expect({ lang, dir }).toEqual({ ...LOCALE_SETTINGS[locale], lang: LOCALE_SETTINGS[locale].lang.toLowerCase() });
  });
});
