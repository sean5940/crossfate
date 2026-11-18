/**
 * task2-* 인수 시험(뽑기 서버·뽑기 패널·결과 화면·결과 이벤트)이 함께 쓰는 도우미다.
 *
 * node 시험과 jsdom 시험 모두에서 불러온다. 그래서 이 파일은 `@testing-library/react` 를 처음부터 불러오지 않고
 * 필요한 함수 안에서 그때 불러온다(node 환경에서 화면 도구를 끌어오지 않으려는 것이다).
 * 시험 대상 심볼은 부르기만 하고 상수를 견주지 않는다. 기대값은 `constants.ts` 의 독립 상수에서 온다.
 *
 * 이 파일이 가진 것:
 * - 순수 도우미: `settle`·`expectOk`·`dayPlus`·`kstTime`·`findSeed`.
 * - 화면 읽기: `allByKey`·`textOf`·`gaugeValueOf`·`pause`·`until`.
 * - 저장·공유 브라우저 대역: `installPlatform`·`installDownloadDouble`·`installClipboardDouble`·`installShareDouble`·`logAudioPlays`.
 *   이 대역은 `browser.ts` 의 `resetBrowserDoubles()` 와 따로 걷힌다. jsdom 시험은 `afterEach` 에서
 *   `resetTask2Doubles()` 를 `resetWidgetWorld()` 보다 먼저 부른다(소리 대역을 감싼 쪽이 먼저 풀려야 원래 대역이 돌아온다).
 * - 화면 그리기: `renderPanel`·`renderResultPage`.
 */

import { expect } from "vitest";

import type { RenderResult } from "@testing-library/react";

import { createSeededRandom, drawOutcome } from "@/server/omikuji/random";

import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import type { EventLog } from "./ga4";
import { norm, pathOf, pd, type AdMode } from "./helpers";
import type { OmikujiTestWorld } from "./world";

/** 가짜 타이머를 놓기 전에 잡아 둔다. 가짜 타이머가 켜져 있어도 실제 시간으로 기다리려는 것이다. */
const realSetTimeout = globalThis.setTimeout;

export type Settled<T> = { ok: true; value: T } | { ok: false; error: unknown };

/** 던질 수 있는 호출을 값으로 받는다. 던지면 `ok: false` 와 던진 값을 낸다. */
export async function settle<T>(run: () => Promise<T> | T): Promise<Settled<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (error) {
    return { ok: false, error };
  }
}

export function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** 호출이 던지지 않는다고 단언하고 값을 낸다. 던졌으면 단언 실패로 멈춘다(오류 종류가 TypeError 로 새지 않게 하려는 것이다). */
export async function expectOk<T>(run: () => Promise<T> | T, label: string): Promise<T> {
  const settled = await settle(run);
  expect(settled.ok, `${label} 이 던지지 않는다: ${settled.ok ? "" : describeError(settled.error)}`).toBe(true);
  return (settled.ok ? settled.value : undefined) as T;
}

/** `DAY0` 같은 날짜 글에서 k 일 뒤의 `YYYY-MM-DD` 를 낸다. */
export function dayPlus(day: string, k: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d + k)).toISOString().slice(0, 10);
}

/** KST 날짜 `day` 의 hour 시를 UTC `Z` ISO 로 바꾼다. */
export function kstTime(day: string, hour: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d, hour - 9)).toISOString();
}

/** 같은 난수로 `drawOutcome` 을 두 번 불렀을 때 두 결과가 다른 첫 시드다. 1000 안에 없으면 `found` 가 거짓이고 시드는 1 이다. */
export function findSeed(): { seed: number; found: boolean } {
  for (let seed = 1; seed <= 1000; seed += 1) {
    const random = createSeededRandom(seed);
    const first = drawOutcome(random);
    const second = drawOutcome(random);
    if (first.grade !== second.grade || first.verseNo !== second.verseNo) return { seed, found: true };
  }
  return { seed: 1, found: false };
}

/** `data-ux-key` 가 `key` 인 요소 전부다. 없으면 빈 배열이다. */
export function allByKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** 요소 글을 `norm` 으로 접은 값이다. 요소가 없으면 빈 글이다. */
export function textOf(el: Element | null | undefined): string {
  return norm(el?.textContent ?? "");
}

/** 진행 막대의 `aria-valuenow` 숫자다. 요소나 속성이 없으면 null 이다. */
export function gaugeValueOf(root: ParentNode, gaugeKey: string): number | null {
  const raw = allByKey(root, gaugeKey)[0]?.getAttribute("aria-valuenow");
  return raw === null || raw === undefined || raw === "" ? null : Number(raw);
}

/** 키보드로 닿을 수 있는 요소인가: 탭 순서에 들고 막히지 않았다. */
export function tabbable(el: Element): boolean {
  const control = el as HTMLElement & { disabled?: boolean };
  return control.tabIndex >= 0 && control.disabled !== true;
}

/** 실제 시간으로 `ms` 만큼 기다린다. 응답 처리와 화면 갱신이 끝나도록 `act` 안에서 기다린다. */
export async function pause(ms: number): Promise<void> {
  const { act } = await import("@testing-library/react");
  await act(async () => {
    await new Promise<void>((resolve) => realSetTimeout(resolve, ms));
  });
}

/** 조건이 참이 될 때까지 최대 1초 기다린다. 끝내 거짓이면 거짓을 낸다. 단언은 부른 쪽이 한다. */
export async function until(predicate: () => boolean | Promise<boolean>): Promise<boolean> {
  for (let i = 0; i < 40; i += 1) {
    if (await predicate()) return true;
    await pause(25);
  }
  return predicate();
}

/** `act` 안에서 누르고 마이크로태스크를 여덟 번 기다려 누름이 시작한 비동기 갱신이 끝나게 한다. */
export async function press(el: Element): Promise<void> {
  const { act, fireEvent } = await import("@testing-library/react");
  await act(async () => {
    fireEvent.click(el);
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

// ---- 저장·공유 브라우저 대역 ----

const undoStack: Array<() => void> = [];

function define(host: object, key: string, value: unknown): void {
  const original = Object.getOwnPropertyDescriptor(host, key);
  Object.defineProperty(host, key, { configurable: true, writable: true, value });
  undoStack.push(() => {
    if (original) Object.defineProperty(host, key, original);
    else Reflect.deleteProperty(host, key);
  });
}

function remove(host: object, key: string): void {
  const original = Object.getOwnPropertyDescriptor(host, key);
  Reflect.deleteProperty(host, key);
  undoStack.push(() => {
    if (original) Object.defineProperty(host, key, original);
  });
}

/** 이 파일이 놓은 대역을 놓은 차례의 거꾸로 모두 걷는다. */
export function resetTask2Doubles(): void {
  for (const undo of undoStack.splice(0).reverse()) undo();
}

export type PlatformKind = "android" | "ios" | "desktop";

const USER_AGENTS: Readonly<Record<PlatformKind, string>> = {
  android: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36",
  ios: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  desktop: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36",
};

/** 사용자 에이전트를 정하고 `navigator.share`·`canShare` 를 없앤다. 공유 대역은 그 뒤에 놓는다. */
export function installPlatform(kind: PlatformKind): void {
  define(navigator, "userAgent", USER_AGENTS[kind]);
  remove(navigator, "share");
  remove(navigator, "canShare");
}

export interface DownloadClick {
  /** 눌린 `a` 의 `href` 다. 내려받기 주소(`blob:` 글)다. */
  href: string;
  download: string;
}

export interface DownloadDouble {
  /** `URL.createObjectURL` 로 받은 Blob 을 받은 차례로 쌓는다. */
  objectUrlBlobs: Blob[];
  revoked: string[];
  /** `HTMLAnchorElement.prototype.click` 호출을 받은 차례로 쌓는다. 실제 이동은 하지 않는다. */
  clicks: DownloadClick[];
}

/** 내려받기 대역이다. `createObjectURL` 은 `blob:omikuji-test/<번호>` 를 낸다. */
export function installDownloadDouble(): DownloadDouble {
  const double: DownloadDouble = { objectUrlBlobs: [], revoked: [], clicks: [] };
  define(URL, "createObjectURL", (blob: Blob): string => {
    double.objectUrlBlobs.push(blob);
    return `blob:omikuji-test/${double.objectUrlBlobs.length}`;
  });
  define(URL, "revokeObjectURL", (url: string): void => {
    double.revoked.push(String(url));
  });
  define(HTMLAnchorElement.prototype, "click", function click(this: HTMLAnchorElement): void {
    double.clicks.push({ href: this.href, download: this.download });
  });
  return double;
}

export interface ClipboardDouble {
  /** `writeText` 로 받은 글을 받은 차례로 쌓는다. 거부하는 대역에서도 시도는 쌓는다. */
  writes: string[];
}

/** `navigator.clipboard.writeText` 를 기록 함수로 둔다. `reject` 가 참이면 `NotAllowedError` 로 reject 한다. */
export function installClipboardDouble(options: { reject?: boolean } = {}): ClipboardDouble {
  const double: ClipboardDouble = { writes: [] };
  define(navigator, "clipboard", {
    writeText: async (text: string): Promise<void> => {
      double.writes.push(String(text));
      if (options.reject === true) throw new DOMException("", "NotAllowedError");
    },
  });
  return double;
}

export interface ShareDouble {
  /** `navigator.share` 로 받은 인자를 받은 차례로 쌓는다. */
  calls: ShareData[];
}

/** `navigator.share`·`canShare` 를 기록 함수로 둔다. `abort` 는 `DOMException('', 'AbortError')` 로 reject 한다. */
export function installShareDouble(options: { outcome?: "resolve" | "abort"; canShare?: boolean } = {}): ShareDouble {
  const { outcome = "resolve", canShare = true } = options;
  const double: ShareDouble = { calls: [] };
  define(navigator, "share", async (data: ShareData): Promise<void> => {
    double.calls.push(data);
    if (outcome === "abort") throw new DOMException("", "AbortError");
  });
  define(navigator, "canShare", () => canShare);
  return double;
}

/**
 * 이미 놓인 `HTMLMediaElement.prototype.play` 대역을 감싸 「들리는 재생」(`muted` 거짓, `volume > 0`)을 `log` 에 `audio.play` 항목으로도 쌓는다.
 * 항목의 `detail` 은 재생한 요소의 `src` 경로다. 이동·진동·이벤트 기록과 앞뒤를 묻으려는 것이다. 오디오 대역을 먼저 놓는다.
 */
export function logAudioPlays(log: EventLog): void {
  const inner = HTMLMediaElement.prototype.play;
  define(HTMLMediaElement.prototype, "play", function play(this: HTMLMediaElement) {
    if (!this.muted && this.volume > 0) log.add("audio.play", pathOf(this.src));
    return inner.call(this);
  });
}

// ---- 화면 그리기 ----

export interface PanelOptions {
  remaining: number;
  lastResultPath?: string | null;
  /** `'denied'` 면 실제 동의 제공자로 그린다. 안 주면 제공자 없이 그린다. */
  consent?: "denied";
}

/** `<OmikujiDrawPanel remaining lastResultPath copy endpoint />` 를 그린다. `sound`·`storage` 칸은 주지 않는다(기본값을 쓴다). */
export async function renderPanel(options: PanelOptions): Promise<RenderResult> {
  const { render } = await import("@testing-library/react");
  const { OmikujiDrawPanel } = await import("@/components/omikuji/OmikujiDrawPanel");
  const { OMIKUJI_DRAW_COPY_KO } = await import("@/components/omikuji/copy");
  const { OMIKUJI_DRAWS_ENDPOINT } = await import("@/server/omikuji/handle-draw");
  const element = React.createElement(OmikujiDrawPanel, {
    remaining: options.remaining,
    lastResultPath: options.lastResultPath ?? null,
    copy: OMIKUJI_DRAW_COPY_KO,
    endpoint: OMIKUJI_DRAWS_ENDPOINT,
  });
  if (options.consent === undefined) return render(element);
  const { renderWithConsent } = await import("./ga4");
  return renderWithConsent(element, { locale: "ko", initialConsent: options.consent });
}

export interface ResultTarget {
  day: string;
  n: number;
}

/**
 * 결과 화면 진입점(`renderOmikujiResultPage`)이 낸 요소를 그린다. 호출이 던지면 단언 실패로 멈춘다.
 * `consent` 가 `'denied'` 면 실제 동의 제공자로 그린다. 안 주면 제공자 없이 그린다(GA4 대역을 놓은 시험).
 */
export async function renderResultPage(
  world: OmikujiTestWorld,
  token: string | null,
  mode: AdMode,
  target: ResultTarget,
  consent?: "denied",
): Promise<RenderResult> {
  const { render } = await import("@testing-library/react");
  const element = await expectOk(async () => {
    const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
    return page.renderOmikujiResultPage({ locale: "ko", day: target.day, n: String(target.n) }, pd(world, token, mode));
  }, `결과 화면 렌더(${target.day} ${target.n})`);
  if (consent === undefined) return render(element);
  const { renderWithConsent } = await import("./ga4");
  return renderWithConsent(element, { locale: "ko", initialConsent: consent });
}

/** `router.replace` 로 받은 결과 주소(`/omikuji/result/<날짜>/<회차>`)를 날짜와 회차로 나눈다. 꼴이 다르면 null 이다. */
export function resultTargetOf(href: string | undefined): ResultTarget | null {
  const match = /^\/omikuji\/result\/(\d{4}-\d{2}-\d{2})\/([1-3])$/.exec(pathOf(href ?? ""));
  return match === null ? null : { day: match[1] as string, n: Number(match[2]) };
}
