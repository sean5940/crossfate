/**
 * 브라우저 문맥 도우미다. 폭·판·동작 줄이기·3D 끔을 고르고 gtag 탐침과 3D 캔버스 탐침을 심는다.
 * 앞 에픽 도우미(`epic-20261220/support/kit.ts`)는 폭 390 과 판을 받지 않아 문맥만 새로 만들고 동작은 그것을 쓴다.
 */
import type { Browser, BrowserContext, Page } from "playwright";

import { DRAW_TOKEN_COOKIE, sleep, type GtagCall } from "../../epic-20261220/support/kit";
import { SLOW_CLOCK_SCRIPT } from "../../epic-20261220/support/slow-clock";
import type { ThemeName } from "./expected";

/** gtag 호출 인자를 사본으로 남긴다. 화면이 바뀌어도 탭의 sessionStorage 에 남는다. */
const GTAG_PROBE = `(() => {
  let real;
  const wrapped = function () {
    let copy;
    try { copy = JSON.parse(JSON.stringify(Array.from(arguments))); } catch (e) { copy = [String(arguments[0]), String(arguments[1])]; }
    try {
      const all = JSON.parse(sessionStorage.getItem("__gtag") || "[]");
      all.push(copy);
      sessionStorage.setItem("__gtag", JSON.stringify(all));
    } catch (e) {}
    return typeof real === "function" ? real.apply(this, arguments) : undefined;
  };
  Object.defineProperty(window, "gtag", {
    configurable: true,
    get() { return typeof real === "function" ? wrapped : undefined; },
    set(value) { real = value; },
  });
})();`;

/** 3D 문맥을 실제로 얻은 캔버스를 센다. `noWebgl` 이면 문맥을 주지 않는다. */
const webglProbe = (noWebgl: boolean) => `(() => {
  const got = new Set();
  Object.defineProperty(window, "__webglCanvases", { get: () => got.size });
  const isGl = (type) => type === "webgl2" || type === "webgl" || type === "experimental-webgl";
  for (const Canvas of [window.HTMLCanvasElement, window.OffscreenCanvas]) {
    if (!Canvas) continue;
    const original = Canvas.prototype.getContext;
    Canvas.prototype.getContext = function (type, ...rest) {
      if (isGl(type) && ${noWebgl}) return null;
      const context = original.call(this, type, ...rest);
      if (isGl(type) && context !== null) got.add(this);
      return context;
    };
  }
})();`;

export type Viewport = readonly [width: number, height: number];

export const PHONE: Viewport = [390, 844];
export const SMALL_PHONE: Viewport = [375, 812];
export const DESKTOP: Viewport = [1280, 800];

export interface OpenOptions {
  viewport: Viewport;
  theme?: ThemeName;
  reducedMotion?: boolean;
  noWebgl?: boolean;
  /** 산통 장면이 떠야 하는 시험이 켠다. 까닭은 `epic-20261220/support/slow-clock.ts` 머리에 있다. */
  slowClock?: boolean;
  /** 뽑기 기록의 주인 토큰이다. */
  token?: string;
  cookies?: readonly { name: string; value: string }[];
  locale?: "ko" | "en";
}

export interface Opened {
  context: BrowserContext;
  page: Page;
  requests: { method: string; url: string }[];
  close(): Promise<void>;
}

/** 새 문맥과 탭 하나를 연다. 바깥 주소는 모두 끊는다. */
export async function open(browser: Browser, baseUrl: string, opts: OpenOptions): Promise<Opened> {
  const [width, height] = opts.viewport;
  const mobile = width < 768;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    timezoneId: "Asia/Seoul",
    locale: opts.locale === "en" ? "en-US" : "ko-KR",
    colorScheme: opts.theme ?? "light",
    reducedMotion: opts.reducedMotion === true ? "reduce" : "no-preference",
  });
  const requests: { method: string; url: string }[] = [];
  context.on("request", (request) => requests.push({ method: request.method(), url: request.url() }));
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  if (opts.slowClock === true) await context.addInitScript(SLOW_CLOCK_SCRIPT);
  await context.addInitScript(GTAG_PROBE);
  await context.addInitScript(webglProbe(opts.noWebgl === true));
  const cookies = [...(opts.cookies ?? [])];
  if (opts.token !== undefined) cookies.push({ name: DRAW_TOKEN_COOKIE, value: opts.token });
  if (cookies.length > 0) await context.addCookies(cookies.map((cookie) => ({ ...cookie, url: baseUrl, httpOnly: true })));
  const page = await context.newPage();
  return { context, page, requests, close: () => context.close().catch(() => undefined) };
}

export async function webglCanvasCount(page: Page): Promise<number> {
  return page.evaluate(() => (window as unknown as { __webglCanvases?: number }).__webglCanvases ?? -1).catch(() => -1);
}

/** 이름이 `name` 인 이벤트가 `count` 건 이상 모인 뒤 1초 더 기다려 마지막 목록을 낸다. */
export async function settledEvents(
  page: Page,
  read: (page: Page) => Promise<GtagCall[]>,
  name: string,
  count = 1,
): Promise<Record<string, unknown>[]> {
  const pick = async () =>
    (await read(page))
      .filter((call) => call[0] === "event" && call[1] === name)
      .map((call) => (typeof call[2] === "object" && call[2] !== null ? (call[2] as Record<string, unknown>) : {}));
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline && (await pick()).length < count) await sleep(200);
  await sleep(1000);
  return pick();
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/** 뷰포트 기준 사각형이다. 요소가 없으면 null 이다. */
export async function rectOf(page: Page, selector: string): Promise<Rect | null> {
  return page
    .evaluate((css) => {
      const node = document.querySelector(css);
      if (node === null) return null;
      const { left, top, right, bottom, width, height } = node.getBoundingClientRect();
      return { left, top, right, bottom, width, height };
    }, selector)
    .catch(() => null);
}

/** `inner` 가 `outer` 안에 들어 있는지 본다. 반올림 오차로 0.5px 까지 봐준다. */
export function inside(inner: Rect | null, outer: Rect | null): boolean {
  if (inner === null || outer === null) return false;
  const gap = 0.5;
  return (
    inner.left >= outer.left - gap &&
    inner.top >= outer.top - gap &&
    inner.right <= outer.right + gap &&
    inner.bottom <= outer.bottom + gap
  );
}

export function viewportRect([width, height]: Viewport): Rect {
  return { left: 0, top: 0, right: width, bottom: height, width, height };
}

/**
 * 끝까지 한 화면씩 내리며 가로로 넘친 자리를 모은다. 넘침이 없으면 빈 목록이다.
 * 휴대폰 문맥의 `innerWidth` 는 넘친 내용만큼 함께 늘 수 있어 늘지 않는 `clientWidth` 와도 견준다.
 */
export async function overflowWhileScrolling(page: Page): Promise<string[]> {
  const found: string[] = [];
  for (let step = 0; step < 60; step += 1) {
    const state = await page.evaluate(() => ({
      scroll: Math.round(window.scrollY),
      content: document.documentElement.scrollWidth,
      view: Math.min(window.innerWidth, document.documentElement.clientWidth),
      end: window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1,
    }));
    if (state.content > state.view) found.push(`scrollY ${state.scroll}: ${state.content} > ${state.view}`);
    if (state.end) return found;
    await page.evaluate(() => window.scrollBy({ top: window.innerHeight, behavior: "instant" }));
    await sleep(120);
  }
  return [...found, "60화면을 내려도 끝에 닿지 않았다"];
}
