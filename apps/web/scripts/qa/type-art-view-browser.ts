/**
 * 유형 그림 실측 스크립트(`type-art-view-check.ts`)가 쓰는 브라우저 쪽 도구다.
 * Playwright 를 쓰는 최소 꼴의 타입, Chromium 띄우기, 브라우저 안에서 도는 읽기 함수, 그림 주소 요청을 둔다.
 * 판정은 하지 않는다. 판정 규칙은 `type-art-view-rules.ts` 에 있다.
 */

import { AuditSetupError } from "./contrast-audit.ts";
import type { ModuleLoader } from "./contrast-audit.ts";
import type { Box } from "./first-view-check.ts";
import type { BandStyle } from "./type-art-view-rules.ts";

export interface Overflow {
  scrollWidth: number;
  innerWidth: number;
}

export interface PwRoute {
  continue(): Promise<void>;
}
export interface PwLocator {
  count(): Promise<number>;
  first(): PwLocator;
  nth(index: number): PwLocator;
  waitFor(options: { state: "visible" | "attached"; timeout: number }): Promise<void>;
  boundingBox(): Promise<Box | null>;
  getAttribute(name: string): Promise<string | null>;
  evaluate<T>(fn: (element: unknown) => T): Promise<T>;
}
export interface PwPage {
  goto(url: string, options?: { waitUntil?: "load" | "domcontentloaded" }): Promise<{ ok(): boolean; status(): number } | null>;
  route(match: (url: { pathname: string }) => boolean, handler: (route: PwRoute) => Promise<void> | void): Promise<void>;
  waitForLoadState(state: "load", options: { timeout: number }): Promise<void>;
  evaluate<T>(fn: () => T | Promise<T>): Promise<T>;
  locator(selector: string): PwLocator;
}
export interface PwContext {
  newPage(): Promise<PwPage>;
  close(): Promise<void>;
}
export interface PwBrowser {
  newContext(options: { viewport: { width: number; height: number } }): Promise<PwContext>;
  close(): Promise<void>;
}

interface FetchedResponse {
  status: number;
  headers: { get(name: string): string | null };
  body?: { cancel(): Promise<void> } | null;
}
export type FetchImpl = (url: string) => Promise<FetchedResponse>;

// 이름을 변수로 넘겨 tsc 가 모듈을 해석하지 않게 한다.
export const defaultLoader: ModuleLoader = (name) => import(name);

export async function launchChromium(load: ModuleLoader): Promise<PwBrowser> {
  let playwright: { chromium?: { launch(): Promise<PwBrowser> }; default?: { chromium?: { launch(): Promise<PwBrowser> } } };
  try {
    playwright = (await load("playwright")) as typeof playwright;
  } catch (error) {
    throw new AuditSetupError(`playwright 를 불러오지 못했다: ${error instanceof Error ? error.message : String(error)}`);
  }
  const chromium = playwright.chromium ?? playwright.default?.chromium;
  if (chromium === undefined) throw new AuditSetupError("playwright 에서 chromium 을 찾지 못했다");
  try {
    return await chromium.launch();
  } catch (error) {
    throw new AuditSetupError(
      `Chromium 을 띄우지 못했다(브라우저가 없으면 \`corepack pnpm exec playwright install chromium\`): ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** 브라우저 안에서 도는 함수다. 글꼴이 다 오기를 기다린 뒤 가로 넘침 값을 읽는다. */
export async function settleAndReadOverflow(): Promise<Overflow> {
  const page = globalThis as unknown as {
    document: { fonts: { ready: Promise<unknown> }; documentElement: { scrollWidth: number } };
    innerWidth: number;
  };
  await page.document.fonts.ready;
  return { scrollWidth: page.document.documentElement.scrollWidth, innerWidth: page.innerWidth };
}

/** 브라우저 안에서 도는 함수다. 그림 요소의 바탕색과 상자 그림자 계산값을 읽는다. */
export function readBandStyle(element: unknown): BandStyle {
  const page = globalThis as unknown as { getComputedStyle(target: unknown): BandStyle };
  const style = page.getComputedStyle(element);
  return { backgroundColor: style.backgroundColor, boxShadow: style.boxShadow };
}

export const selectorOf = (key: string) => `[data-ux-key="${key}"]`;

/** 그 Key 요소마다 테두리 상자를 문서 순서로 읽는다. */
export async function boxesOf(page: PwPage, key: string): Promise<(Box | null)[]> {
  const locator = page.locator(selectorOf(key));
  const boxes: (Box | null)[] = [];
  const count = await locator.count();
  for (let index = 0; index < count; index += 1) boxes.push(await locator.nth(index).boundingBox());
  return boxes;
}

/** 그림 주소를 요청해 상태와 `Content-Type` 만 읽는다. 본문은 버린다. 요청이 던지면 상태 0 이다. */
export async function requestImage(fetchImpl: FetchImpl, url: string): Promise<{ status: number; contentType: string | null }> {
  try {
    const response = await fetchImpl(url);
    await response.body?.cancel();
    return { status: response.status, contentType: response.headers.get("content-type") };
  } catch {
    return { status: 0, contentType: null };
  }
}
