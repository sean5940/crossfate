// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 결과 페이지를 실제 브라우저(Playwright Chromium)로 열어 Key 요소의 테두리 상자를 잰다(ADR-0054 6절).
// 시험용 앱 서버와 결과 픽스처는 `result-app-server.ts` 가 맡는다. 결과 아이디는 `resultLayoutFixtures()` 로 받는다.
// `playwright` 는 루트 개발 의존성이라 이름을 변수에 담아 잴 때만 불러온다.
// 그래서 이 모듈을 import 해도 브라우저를 찾지 않는다. 브라우저나 서버를 띄우지 못하면 던진다(건너뛰지 않는다).
import type { AppLocale } from "../i18n/config";

// 확인 스크립트가 node 로 바로 불러오므로 확장자를 붙인다(Node ESM 은 확장자 없는 상대 경로를 풀지 않는다).
import { resultAppServer, resultLayoutFixtures, stopResultAppServer } from "./result-app-server.ts";

export { resultLayoutFixtures };
export type { ResultLayoutFixtures } from "./result-app-server.ts";

export interface ResultLayoutRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
}

export interface ResultLayoutMeasure {
  width: number;
  /** 결과 페이지 틀(`.result-frame`)의 `data-result-layout` 값이다. 틀이 없으면 null 이다. */
  layout: "split" | "single" | null;
  /** 넘긴 Key 마다 첫 요소의 테두리 상자다. 그 Key 요소가 없으면 null 이다. */
  rects: Readonly<Record<string, ResultLayoutRect | null>>;
  scrollWidth: number;
  innerWidth: number;
}

const VIEWPORT_HEIGHT = 800;
const PAGE_LOAD_MS = 180_000;
const KEY_WAIT_MS = 10_000;

interface PwPage {
  goto(url: string, options: { waitUntil: "load"; timeout: number }): Promise<{ status(): number } | null>;
  waitForSelector(selector: string, options: { timeout: number; state: "attached" | "visible" }): Promise<unknown>;
  evaluate<T, A>(fn: (arg: A) => T, arg: A): Promise<T>;
}
interface PwContext {
  addCookies(cookies: readonly { name: string; value: string; url: string }[]): Promise<void>;
  newPage(): Promise<PwPage>;
  close(): Promise<void>;
}
interface PwBrowser {
  newContext(options: { viewport: { width: number; height: number } }): Promise<PwContext>;
  close(): Promise<void>;
}
interface PwModule {
  chromium: { launch(): Promise<PwBrowser> };
}

let browserPromise: Promise<PwBrowser> | null = null;

async function launchBrowser(): Promise<PwBrowser> {
  const name = "playwright";
  let loaded: PwModule;
  try {
    loaded = (await import(name)) as PwModule;
  } catch (error) {
    throw new Error(`playwright 를 불러오지 못했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  try {
    return await loaded.chromium.launch();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Chromium 을 띄우지 못했다(corepack pnpm --filter @crossfate/web exec playwright install chromium): ${message.split("\n")[0]}`);
  }
}

function browser(): Promise<PwBrowser> {
  browserPromise ??= launchBrowser().catch((error: unknown) => {
    browserPromise = null;
    throw error;
  });
  return browserPromise;
}

function cookiesOf(header: string, url: string): { name: string; value: string; url: string }[] {
  return header
    .split("; ")
    .map((pair) => [pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1)] as const)
    .filter(([name]) => name !== "")
    .map(([name, value]) => ({ name, value, url }));
}

/**
 * 시험용 앱 서버에서 결과 페이지를 폭 width·높이 800 으로 열어 keys 의 `getBoundingClientRect` 를 낸다.
 * creator 가 참이면 `resultLayoutFixtures` 의 소유 쿠키를 싣는다. 페이지가 200 이 아니면 던진다.
 */
export async function measureResultLayoutForTest(input: {
  locale: AppLocale;
  resultId: string;
  width: number;
  creator: boolean;
  keys: readonly string[];
}): Promise<ResultLayoutMeasure> {
  const [{ baseUrl }, pw] = await Promise.all([resultAppServer(), browser()]);
  const context = await pw.newContext({ viewport: { width: input.width, height: VIEWPORT_HEIGHT } });
  try {
    if (input.creator) await context.addCookies(cookiesOf((await resultLayoutFixtures()).ownerCookie, baseUrl));
    const page = await context.newPage();
    const path = input.locale === "ko" ? `/result/${input.resultId}` : `/${input.locale}/result/${input.resultId}`;
    const response = await page.goto(`${baseUrl}${path}`, { waitUntil: "load", timeout: PAGE_LOAD_MS });
    const status = response?.status() ?? 0;
    if (status !== 200) throw new Error(`결과 페이지 응답이 200 이 아니다: ${status} ${path}`);
    // 스트리밍 응답은 결과 본문을 숨은 조각에 먼저 싣고 불러오는 중 표시와 나중에 바꾼다. 붙기만 한 요소를 재면 상자가 모두 0 이라
    // 보일 때까지 기다린다. 끝내 보이지 않는 Key 는 기다림을 넘기고 그때 상자를 그대로 낸다.
    for (const key of input.keys) {
      await page.waitForSelector(`[data-ux-key="${key}"]`, { timeout: KEY_WAIT_MS, state: "visible" }).catch(() => undefined);
    }
    const measured = await page.evaluate((keys: readonly string[]) => {
      const rects: Record<string, { top: number; left: number; right: number; bottom: number } | null> = {};
      for (const key of keys) {
        const box = document.querySelector(`[data-ux-key="${key}"]`)?.getBoundingClientRect();
        rects[key] = box === undefined ? null : { top: box.top, left: box.left, right: box.right, bottom: box.bottom };
      }
      const layout = document.querySelector(".result-frame")?.getAttribute("data-result-layout") ?? null;
      return { layout, rects, scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
    }, input.keys);
    const layout = measured.layout === "split" || measured.layout === "single" ? measured.layout : null;
    return { width: input.width, layout, rects: measured.rects, scrollWidth: measured.scrollWidth, innerWidth: measured.innerWidth };
  } finally {
    await context.close();
  }
}

/** 띄운 브라우저와 시험용 앱 서버를 끈다. 시험은 afterAll 에서 부른다. */
export async function closeResultLayoutBrowser(): Promise<void> {
  const pending = browserPromise;
  browserPromise = null;
  if (pending !== null) await pending.then((pw) => pw.close()).catch(() => undefined);
  await stopResultAppServer();
}
