// 시험 도움 모듈이라 운영 코드가 import 하지 않는다. 신년 화면 시험이 부르는 진입점이다(ADR-0077 6절).
//
// 부르는 시험 파일이 머리에서 바꿔야 하는 모듈:
// - 서버 렌더(`fetchNewyearPageForTest`): `next/headers` 를 `fixtureHeadersModule` 로 바꾼다. 첫 화면('/')은 `@/lib/db` 도
//   `fixtureDbModule` 로, `server-only` 를 빈 모듈로, `next/server` 의 `connection` 을 빈 비동기 함수로 바꾼다.
//   대역은 `./epic-20261104/fixtures` 에 있고 `__tests__/newyear-screens.test.ts` 머리가 본보기다.
//   `components/newyear/fonts.ts` 가 글꼴 파일을 부르게 되면 `next/font/local` 도 바꾼다. Next 변환이 없는 vitest 에서는
//   `localFont()` 가 던진다. 대역은 `{ default: () => ({ className: "", variable: "", style: {} }) }` 이다.
// - 클라이언트 렌더(`renderNewyear…ForTest`): 부품이 `useRouter` 를 쓰면 `next/navigation` 을 바꾼다. jsdom 환경에서 돈다.
// - 영어 화면은 `ENABLED_LOCALES=ko,en` 과 `GLOBAL_LAUNCH=on` 을 함께 `vi.stubEnv` 로 켠다.
//
// `fetchNewyear…`·`newyearOgElementForTest`·`newyearMotionBudgetForTest` 는 파일을 읽어서 node 환경에서만 돈다.
// 전역(fetch·console·fs)을 잠시 바꾸는 진입점은 겹쳐 부르지 않고 차례로 부른다.
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import { createRequire, syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import { formatWithOptions } from "node:util";
import { gzipSync } from "node:zlib";

import type { Metadata } from "next";
import { createElement, Fragment, useEffect, type ReactElement, type ReactNode } from "react";
import { renderToReadableStream, renderToStaticMarkup } from "react-dom/server";
import { onTestFinished, vi } from "vitest";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import type { LottieWaitState } from "@/components/newyear/LottieWait";
import { NewyearMyResult } from "@/components/newyear/NewyearMyResult";
import { NewyearResultSheet } from "@/components/newyear/NewyearResultSheet";
import { splitPublicPath } from "@/i18n/public-path";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import type { NewyearFormInput } from "@/server/newyear/input";
import type { KitAsset } from "@/server/newyear/kit";
import { NEWYEAR_MOTION_BUDGET, NEWYEAR_MOTION_FILE } from "@/server/newyear/motion";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { NewyearSubmitResult, NewyearView } from "@/server/newyear/view";

type SubmitNewyear = (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult>;

// ---------------------------------------------------------------- 서버 렌더

type RouteParams = Record<string, string>;
interface PageModule {
  default: (props: { params: Promise<RouteParams>; searchParams: Promise<RouteParams> }) => Promise<ReactElement> | ReactElement;
  metadata?: Metadata;
  generateMetadata?: (props: { params: Promise<RouteParams>; searchParams: Promise<RouteParams> }) => Promise<Metadata> | Metadata;
}

/** 언어 접두어를 뗀 경로를 라우트 파일에 잇는다. 신년 화면 다섯과 첫 화면만 안다. */
async function matchRoute(rest: string): Promise<{ page: PageModule; params: RouteParams; newyear: boolean; ogImage: boolean } | null> {
  if (rest === "") {
    return { page: (await import("@/app/[locale]/page")) as unknown as PageModule, params: {}, newyear: false, ogImage: false };
  }
  const [root, ...segments] = rest.split("/").slice(1).map(decodeURIComponent);
  if (root !== "newyear") return null;
  const [first, second] = segments;
  if (first === undefined) {
    return { page: (await import("@/app/[locale]/newyear/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (first === "family" && segments.length === 1) {
    return { page: (await import("@/app/[locale]/newyear/family/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (first === "me" && segments.length === 1) {
    return { page: (await import("@/app/[locale]/newyear/me/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (first === "ddi" && segments.length === 1) {
    return { page: (await import("@/app/[locale]/newyear/ddi/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (first === "tojeong" && segments.length === 1) {
    return { page: (await import("@/app/[locale]/newyear/tojeong/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (first === "greetings" && segments.length === 1) {
    return { page: (await import("@/app/[locale]/newyear/greetings/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (first === "card" && segments.length === 1) {
    return { page: (await import("@/app/[locale]/newyear/card/page")) as unknown as PageModule, params: {}, newyear: true, ogImage: false };
  }
  if (second === undefined || second === "" || segments.length !== 2) return null;
  if (first === "r") {
    const page = (await import("@/app/[locale]/newyear/r/[token]/page")) as unknown as PageModule;
    return { page, params: { token: second }, newyear: true, ogImage: true };
  }
  if (first === "ddi") {
    const page = (await import("@/app/[locale]/newyear/ddi/[slug]/page")) as unknown as PageModule;
    return { page, params: { slug: second }, newyear: true, ogImage: false };
  }
  return null;
}

/** 오류를 삼키지 않는다. 경계 안에서 던진 `notFound()` 도 밖으로 다시 던진다. */
async function renderBody(element: ReactElement): Promise<string> {
  const errors: unknown[] = [];
  const stream = await renderToReadableStream(element, { onError: (error) => void errors.push(error) });
  await stream.allReady;
  const html = await new Response(stream).text();
  if (errors.length > 0) throw errors[0];
  return html;
}

function titleText(title: Metadata["title"]): string | null {
  if (typeof title === "string") return title;
  if (title === null || title === undefined) return null;
  if ("absolute" in title && title.absolute) return title.absolute;
  return "default" in title ? title.default : null;
}

function robotsText(robots: Metadata["robots"]): string | null {
  if (robots === null || robots === undefined) return null;
  if (typeof robots === "string") return robots;
  const words: string[] = [];
  if (robots.index !== undefined) words.push(robots.index ? "index" : "noindex");
  if (robots.follow !== undefined) words.push(robots.follow ? "follow" : "nofollow");
  return words.join(", ");
}

/** 문자열·URL·`{ url }` 하나 또는 목록에서 주소만 꺼낸다. */
function urlsOf(value: unknown): string[] {
  if (value === null || value === undefined) return [];
  if (typeof value === "string") return [value];
  if (value instanceof URL) return [value.href];
  if (Array.isArray(value)) return value.flatMap(urlsOf);
  if (typeof value === "object" && "url" in value) return urlsOf(value.url);
  return [];
}

/**
 * 쪽이 정한 메타데이터 가운데 시험이 보는 것만 `<head>` 로 그린다. Next 가 만드는 head 전체가 아니다.
 * 이미지 라우트가 옆에 있는 쪽은 Next 처럼 `og:image` 가 늘 그 라우트 주소다. 쪽이 `openGraph.images` 를 정해도 밀린다.
 */
function headMarkup(metadata: Metadata, ogImagePath: string | null): string {
  const base = metadata.metadataBase ?? new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
  const absolute = (url: string) => new URL(url, base).href;
  const meta = (key: "name" | "property", name: string, content: string | null | undefined) =>
    content ? [createElement("meta", { key: `${name}:${content}`, [key]: name, content })] : [];
  const title = titleText(metadata.title);
  const images = ogImagePath === null ? urlsOf(metadata.openGraph?.images) : [ogImagePath];
  const languages = Object.entries(metadata.alternates?.languages ?? {});
  const nodes: ReactNode[] = [
    ...(title === null ? [] : [createElement("title", { key: "title" }, title)]),
    ...meta("name", "description", metadata.description),
    ...meta("name", "robots", robotsText(metadata.robots)),
    ...urlsOf(metadata.alternates?.canonical).map((url) =>
      createElement("link", { key: "canonical", rel: "canonical", href: absolute(url) }),
    ),
    ...languages.flatMap(([lang, value]) =>
      urlsOf(value).map((url) => createElement("link", { key: `hreflang:${lang}`, rel: "alternate", hrefLang: lang, href: absolute(url) })),
    ),
    ...meta("property", "og:title", titleText(metadata.openGraph?.title)),
    ...meta("property", "og:description", metadata.openGraph?.description),
    ...images.flatMap((url) => meta("property", "og:image", absolute(url))),
  ];
  return renderToStaticMarkup(createElement(Fragment, null, ...nodes));
}

/** Next 가 `notFound()`·`redirect()` 로 던진 오류를 응답으로 옮긴다. 다른 오류면 null 이다. */
function controlResponse(error: unknown): { status: number; html: string; headers: Headers } | null {
  const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : "";
  const fallback = /^NEXT_HTTP_ERROR_FALLBACK;(\d+)$/.exec(digest);
  if (fallback) return { status: Number(fallback[1]), html: "", headers: new Headers() };
  const redirect = /^NEXT_REDIRECT;[^;]*;(.*);(\d+);$/.exec(digest);
  if (redirect) return { status: Number(redirect[2]), html: "", headers: new Headers({ location: redirect[1] ?? "" }) };
  return null;
}

/**
 * 공개 경로의 첫 응답이다. 스크립트를 돌리지 않은 서버 HTML 이라 `javascript` 를 주지 않아도 결과가 같다.
 * 쪽 본문과 그 쪽의 메타데이터, 신년 틀(`newyear/layout.tsx`)까지만 그린다. 뿌리 틀(`app/[locale]/layout.tsx`)의
 * 머리·바닥·글꼴 link 와 `public/_headers` 의 응답 헤더, 번들러가 넣는 청크 script 는 들어 있지 않다.
 * 그래서 부품이 재생기를 정적으로 import 했는지는 이 HTML 로 알 수 없다. 빌드 산출물이나 소스로 본다.
 * 모르는 경로와 꺼진 언어는 404 다. 쪽이 던진 다른 오류는 그대로 던진다.
 */
export async function fetchNewyearPageForTest(
  path: string,
  opts?: { javascript?: false; cookie?: string | null },
): Promise<{ status: number; html: string; headers: Headers }> {
  const notFound = { status: 404, html: "", headers: new Headers() };
  const url = new URL(path, "http://localhost");
  const split = splitPublicPath(url.pathname);
  if (split === null) return notFound;
  const { setFixtureCookieHeader } = await import("./epic-20261104/fixtures");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");
  setFixtureCookieHeader(opts?.cookie ?? "");
  try {
    const route = await matchRoute(split.rest);
    if (route === null) return notFound;
    const props = {
      params: Promise.resolve({ locale: split.locale, ...route.params }),
      searchParams: Promise.resolve(Object.fromEntries(url.searchParams)),
    };
    const metadata = (await route.page.generateMetadata?.(props)) ?? route.page.metadata ?? {};
    const page = await route.page.default(props);
    const { default: NewyearLayout } = await import("@/app/[locale]/newyear/layout");
    const framed = route.newyear ? createElement(NewyearLayout, null, page) : page;
    const body = await renderBody(withI18nProvider(split.locale, framed));
    const head = headMarkup(metadata, route.ogImage ? `${url.pathname}/opengraph-image` : null);
    return {
      status: 200,
      html: `<!DOCTYPE html><html lang="${split.locale}"><head>${head}</head><body>${body}</body></html>`,
      headers: new Headers({ "content-type": "text/html; charset=utf-8" }),
    };
  } catch (error) {
    const response = controlResponse(error);
    if (response === null) throw error;
    return response;
  } finally {
    setFixtureCookieHeader("");
  }
}

/** 입력 액션을 그대로 부른다. 서버 액션도 vitest 에서는 보통의 비동기 함수다. */
export function submitNewyearForTest(locale: NewyearLocale, input: NewyearFormInput): Promise<NewyearSubmitResult> {
  return submitNewyearInput(locale, input);
}

// ---------------------------------------------------------------- 저장·로그 관찰

const WRITE_SQL = /\b(insert|update|delete|replace|create|alter|drop)\b/i;
const SYNC_WRITES = ["writeFileSync", "appendFileSync"] as const;
const ASYNC_WRITES = ["writeFile", "appendFile"] as const;
const CONSOLE_METHODS = ["log", "info", "warn", "error", "debug"] as const;
/** 깊은 객체·긴 배열·긴 글도 줄이지 않는다. 줄이면 로그에 남은 생년월일을 놓친다. */
const FULL_LOG = { depth: null, maxArrayLength: null, maxStringLength: null } as const;

/**
 * `run` 이 도는 동안의 저장소 쓰기 수와 console 출력이다.
 * D1 은 쓰기 SQL 을 `prepare` 하거나 `exec` 한 횟수를 센다. 파일은 `node:fs`(동기·콜백·스트림)와
 * `node:fs/promises` 의 쓰기 함수 호출을 센다. `open()` 으로 얻은 파일 핸들의 쓰기는 세지 않는다.
 * 0 인지 가리는 값이라 다른 파일 쓰기가 섞이면 더 크게 나온다. `run` 이 던지면 되돌린 뒤 그대로 던진다.
 */
export async function newyearServerWritesForTest(
  run: () => Promise<unknown>,
): Promise<{ storeWrites: number; logLines: string[] }> {
  const { d1Binding } = await import("@/lib/db");
  let storeWrites = 0;
  const logLines: string[] = [];
  const restores: (() => void)[] = [];

  const wrap = (target: object, name: string, before: (args: unknown[]) => void, callThrough = true) => {
    const owned = Object.getOwnPropertyDescriptor(target, name);
    const original = Reflect.get(target, name) as (...args: unknown[]) => unknown;
    Object.defineProperty(target, name, {
      configurable: true,
      enumerable: owned?.enumerable ?? true,
      writable: true,
      value: function (this: unknown, ...args: unknown[]) {
        before(args);
        return callThrough ? original.apply(this, args) : undefined;
      },
    });
    restores.push(() => {
      if (owned) Object.defineProperty(target, name, owned);
      else Reflect.deleteProperty(target, name);
    });
  };
  const count = () => {
    storeWrites += 1;
  };

  const db = d1Binding();
  try {
    if (db !== null) {
      for (const name of ["prepare", "exec"]) {
        if (typeof Reflect.get(db, name) !== "function") continue;
        wrap(db, name, ([sql]) => {
          if (WRITE_SQL.test(String(sql))) count();
        });
      }
    }
    for (const name of [...SYNC_WRITES, ...ASYNC_WRITES, "createWriteStream"]) wrap(fs, name, count);
    for (const name of ASYNC_WRITES) wrap(fsPromises, name, count);
    // `import { writeFile } from "node:fs/promises"` 로 받은 이름도 바뀐 함수를 보게 한다.
    syncBuiltinESMExports();
    for (const name of CONSOLE_METHODS) wrap(console, name, (args) => logLines.push(formatWithOptions(FULL_LOG, ...args)), false);
    await run();
  } finally {
    for (const restore of restores.reverse()) restore();
    syncBuiltinESMExports();
  }
  return { storeWrites, logLines };
}

// ---------------------------------------------------------------- 공유 이미지

interface OgRoute {
  default: (props: { params: Promise<{ locale: string; token: string }> }) => Promise<Response>;
}

/** 자기 주소로 가는 신년 자산 요청을 `public/` 파일로 답한다. 시험에는 서버가 없다. */
async function withNewyearAssets<T>(run: () => Promise<T>): Promise<T> {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const url = new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    if (!url.pathname.startsWith("/newyear/")) return originalFetch(input, init);
    const asset = await fetchNewyearAssetForTest(url.pathname);
    return new Response(asset.bytes as BodyInit, { status: asset.status, headers: { "content-type": asset.contentType } });
  }) as typeof fetch;
  try {
    return await run();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

/** `ImageResponse` 대역이 받은 첫 인자다. */
let capturedOgElement: ReactElement | null = null;

/** 공유 이미지 라우트가 `ImageResponse` 에 넘기는 JSX 다. 라우트가 이미지를 만들지 않으면(404) null 이다. */
export async function newyearOgElementForTest(locale: NewyearLocale, token: string): Promise<ReactElement | null> {
  vi.doMock("next/og", () => ({
    ImageResponse: class {
      constructor(element: ReactElement) {
        capturedOgElement = element;
      }
    },
  }));
  let route: OgRoute;
  try {
    // 쿼리를 붙여 별도 인스턴스로 부른다. 원래 인스턴스는 진짜 `ImageResponse` 를 쓴다.
    const specifier = "@/app/[locale]/newyear/r/[token]/opengraph-image?newyear-og";
    route = (await import(/* @vite-ignore */ specifier)) as OgRoute;
  } finally {
    vi.doUnmock("next/og");
  }
  capturedOgElement = null;
  try {
    await withNewyearAssets(() => route.default({ params: Promise.resolve({ locale, token }) }));
  } catch (error) {
    if (controlResponse(error) === null) throw error;
  }
  return capturedOgElement;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** PNG 머리에서 크기를 읽는다. PNG 가 아니면 0 이다. */
function pngSize(bytes: Uint8Array): { width: number; height: number } {
  if (bytes.length < 24 || PNG_SIGNATURE.some((byte, at) => bytes[at] !== byte)) return { width: 0, height: 0 };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

/** 공유 이미지 라우트의 실제 응답이다. 크기는 라우트의 선언이 아니라 받은 PNG 에서 읽는다. */
export async function fetchNewyearOgImageForTest(
  locale: NewyearLocale,
  token: string,
): Promise<{ status: number; contentType: string; width: number; height: number }> {
  const route = (await import("@/app/[locale]/newyear/r/[token]/opengraph-image")) as OgRoute;
  try {
    return await withNewyearAssets(async () => {
      const response = await route.default({ params: Promise.resolve({ locale, token }) });
      const bytes = new Uint8Array(await response.arrayBuffer());
      return { status: response.status, contentType: response.headers.get("content-type") ?? "", ...pngSize(bytes) };
    });
  } catch (error) {
    const response = controlResponse(error);
    if (response === null) throw error;
    return { status: response.status, contentType: "", width: 0, height: 0 };
  }
}

// ---------------------------------------------------------------- 클라이언트 렌더

/** 결과 본문만 그릴 요소다. */
export function renderNewyearResultForTest(input: {
  locale: NewyearLocale;
  view: NewyearView;
  kakaoKey?: string | null;
  shared?: boolean;
}): { element: ReactElement } {
  if (input.view.locale !== input.locale) {
    throw new Error(`결과의 언어(${input.view.locale})가 그리려는 언어(${input.locale})와 다르다`);
  }
  return {
    element: createElement(NewyearResultSheet, {
      view: input.view,
      kakaoKey: input.kakaoKey ?? null,
      shared: input.shared ?? false,
    }),
  };
}

function RestoreOnUnmount({ restore, children }: { restore: () => void; children?: ReactNode }) {
  useEffect(() => restore, [restore]);
  return children;
}

/** 객체의 속성을 바꾸고 되돌리는 함수를 낸다. */
function override(target: object, name: string, descriptor: PropertyDescriptor): () => void {
  const owned = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, { configurable: true, ...descriptor });
  return () => {
    if (owned) Object.defineProperty(target, name, owned);
    else Reflect.deleteProperty(target, name);
  };
}

/** 지금 바꿔 둔 전역을 되돌리는 함수다. 한 번에 한 화면의 전역만 바꾼다. */
let restoreScreen: () => void = () => undefined;

/**
 * 앞 화면이 바꾼 전역을 먼저 되돌리고 `apply` 로 새로 바꾼다. 화면이 떨어지거나 시험이 끝나면 되돌린다.
 * 그래서 요소를 그리지 않았거나 떼기 전에 다시 불러도 원래 값이 남는다. 되돌리기는 한 번만 한다.
 */
function screenWithGlobals(apply: () => { restore: () => void; screen: ReactElement }): ReactElement {
  restoreScreen();
  const { restore, screen } = apply();
  let restored = false;
  const once = () => {
    if (restored) return;
    restored = true;
    restore();
  };
  restoreScreen = once;
  try {
    onTestFinished(once);
  } catch {
    // 시험 밖(`beforeAll` 등)에서 부르면 등록할 시험이 없다. 화면이 떨어질 때 되돌린다.
  }
  return createElement(RestoreOnUnmount, { restore: once }, screen);
}

interface MyResultInput {
  locale: NewyearLocale;
  stored: NewyearFormInput | null;
  submit?: SubmitNewyear;
  online?: boolean;
}

/**
 * 내 결과 화면이다. 부르는 때에 세션 저장소와 `navigator.onLine` 을 바꾸고 화면이 떨어지거나 시험이 끝나면 되돌린다.
 * 다음 화면을 만들면 앞 화면의 전역은 그때 돌아가므로 한 번에 하나만 그린다. `submit` 을 주지 않으면 실제 액션을 부른다.
 */
export function renderNewyearMyResultForTest(input: MyResultInput): { element: ReactElement } {
  return { element: screenWithGlobals(() => applyMyResult(input)) };
}

function applyMyResult(input: MyResultInput): { restore: () => void; screen: ReactElement } {
  const before =window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY);
  if (input.stored === null) window.sessionStorage.removeItem(NEWYEAR_INPUT_STORAGE_KEY);
  else window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify(input.stored));
  const { online } = input;
  const restoreOnline = online === undefined ? null : override(window.navigator, "onLine", { get: () => online });
  const restore = () => {
    if (before === null) window.sessionStorage.removeItem(NEWYEAR_INPUT_STORAGE_KEY);
    else window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, before);
    restoreOnline?.();
  };
  const screen = createElement(NewyearMyResult, {
    locale: input.locale,
    kakaoKey: null,
    submit: input.submit ?? submitNewyearInput,
  });
  return { restore, screen };
}

/** 띠 공개 쪽을 jsdom 에 그릴 요소다. 비동기 서버 부품이라 먼저 풀어서 준다. 모르는 slug 면 쪽이 던진 404 를 그대로 던진다. */
export async function renderNewyearDdiPageForTest(locale: NewyearLocale, slug: string): Promise<{ element: ReactElement }> {
  const { default: Page } = await import("@/app/[locale]/newyear/ddi/[slug]/page");
  return { element: await Page({ params: Promise.resolve({ locale, slug }) }) };
}

/** 공유로 연 결과 쪽을 jsdom 에 그릴 요소다. 비동기 서버 부품이라 먼저 풀어서 준다. */
export async function renderNewyearSharedPageForTest(locale: NewyearLocale, token: string): Promise<{ element: ReactElement }> {
  const { default: Page } = await import("@/app/[locale]/newyear/r/[token]/page");
  return { element: await Page({ params: Promise.resolve({ locale, token }) }) };
}

// ---------------------------------------------------------------- 기다리는 그림

const LOADING_INPUT: NewyearFormInput = { mode: "date", calendar: "solar", year: "1990", month: "5", day: "17", leap: false };
const EMPTY_ANIMATION = { v: "5.13.0", fr: 30, ip: 0, op: 30, w: 240, h: 160, layers: [], assets: [] };

/** 재생기 대역이다. 준비됐다는 이벤트는 받는 즉시 다음 차례에 알린다. */
function fakePlayer() {
  const loadAnimation = () => ({
    addEventListener: (name: string, listener: () => void) => {
      if (name === "DOMLoaded" || name === "data_ready") queueMicrotask(listener);
      return () => undefined;
    },
    removeEventListener: () => undefined,
    play: () => undefined,
    pause: () => undefined,
    stop: () => undefined,
    goToAndStop: () => undefined,
    goToAndPlay: () => undefined,
    setSpeed: () => undefined,
    resize: () => undefined,
    destroy: () => undefined,
  });
  return { default: { loadAnimation }, loadAnimation };
}

/**
 * 결과를 기다리는 상태의 내 결과 화면이다. `resolveAfterMs` 를 주지 않으면 결과가 오지 않아 기다리는 상태가 이어진다.
 * `playerImports` 는 재생기 모듈을 받은 횟수다. 한 번 받은 모듈은 브라우저처럼 다시 받지 않는다.
 * 부르는 때부터 `import()` 로 받은 것만 센다. 부품이 재생기를 정적으로 import 하면 이미 받은 뒤라 0 으로 남는다.
 * 움직임 JSON 요청은 빈 애니메이션으로 답한다. 바꾼 전역은 화면이 떨어지거나 시험이 끝나면 되돌린다.
 */
export function renderNewyearLoadingForTest(input: LoadingInput): { element: ReactElement; playerImports: () => number } {
  let imports = 0;
  const element = screenWithGlobals(() => applyLoading(input, () => (imports += 1)));
  return { element, playerImports: () => imports };
}

interface LoadingInput {
  locale: NewyearLocale;
  reducedMotion?: boolean;
  player?: "ok" | "fail" | "hang";
  resolveAfterMs?: number;
}

function applyLoading(input: LoadingInput, onPlayerImport: () => void): { restore: () => void; screen: ReactElement } {
  const player = input.player ?? "ok";
  // 멈춘 재생기는 화면이 떨어질 때 푼다. 끝내 풀리지 않으면 vitest 가 그 뒤 화면의 대역까지 부르지 않는다.
  let releaseHang: () => void = () => undefined;
  vi.doMock("lottie-web/build/player/lottie_light", () => {
    onPlayerImport();
    if (player === "fail") throw new Error("재생기를 받지 못했다(시험)");
    if (player === "hang") {
      return new Promise<ReturnType<typeof fakePlayer>>((resolve) => {
        releaseHang = () => resolve(fakePlayer());
      });
    }
    return fakePlayer();
  });

  const reduced = input.reducedMotion ?? false;
  const restoreMedia = override(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: reduced && /prefers-reduced-motion:\s*reduce/.test(query),
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
  const originalFetch = globalThis.fetch;
  const restoreFetch = override(globalThis, "fetch", {
    writable: true,
    value: async (target: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
      const url = typeof target === "string" ? target : target instanceof URL ? target.href : target.url;
      return url.includes("/newyear/motion/") ? Response.json(EMPTY_ANIMATION) : originalFetch(target, init);
    },
  });

  const { resolveAfterMs } = input;
  const submit: SubmitNewyear = (locale, value) =>
    new Promise((resolve, reject) => {
      if (resolveAfterMs === undefined) return;
      setTimeout(() => submitNewyearInput(locale, value).then(resolve, reject), resolveAfterMs);
    });
  const { restore: restoreMyResult, screen } = applyMyResult({ locale: input.locale, stored: LOADING_INPUT, submit, online: true });
  const restore = () => {
    restoreMyResult();
    restoreMedia();
    restoreFetch();
    releaseHang();
    vi.doUnmock("lottie-web/build/player/lottie_light");
  };
  return { restore, screen };
}

// ---------------------------------------------------------------- HTML 읽기

function parseHtml(html: string): Document {
  if (typeof DOMParser !== "undefined") return new DOMParser().parseFromString(html, "text/html");
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => { window: { document: Document } } };
  return new JSDOM(html).window.document;
}

/** 인라인 스타일의 px 값이다. 없으면 0 이라 크기를 정하지 않은 자리가 드러난다. */
function stylePx(element: Element, name: "width" | "height"): number {
  const match = new RegExp(`(?:^|;)\\s*${name}\\s*:\\s*([\\d.]+)px`).exec(element.getAttribute("style") ?? "");
  return match ? Number(match[1]) : 0;
}

export interface KitSlot {
  asset: KitAsset;
  src: string;
  width: number;
  height: number;
  alt: string;
  boxWidth: number;
  boxHeight: number;
}

/** `[data-kit-slot]` 안의 그림을 문서 순서대로 낸다. 머리 판이 첫 칸이다. `alt` 속성이 없으면 던진다. */
export function newyearKitSlotsForTest(html: string): readonly KitSlot[] {
  return [...parseHtml(html).querySelectorAll("[data-kit-slot] img")].map((img) => {
    const src = img.getAttribute("src") ?? "";
    const alt = img.getAttribute("alt");
    if (alt === null) throw new Error(`대체 글 속성이 없는 그림이다: ${src}`);
    const slot = img.closest("[data-kit-slot]") ?? img;
    return {
      asset: (img.getAttribute("data-kit-asset") ?? "") as KitAsset,
      src,
      width: Number(img.getAttribute("width") ?? 0),
      height: Number(img.getAttribute("height") ?? 0),
      alt,
      boxWidth: stylePx(slot, "width"),
      boxHeight: stylePx(slot, "height"),
    };
  });
}

/** `srcset` 후보의 주소다. */
function srcsetUrls(value: string): string[] {
  return value
    .split(/,\s+/)
    .map((candidate) => candidate.trim().split(/\s+/)[0] ?? "")
    .filter((url) => url !== "");
}

/** 브라우저가 받는 자산이 아닌 link 다. */
const NON_ASSET_RELS = new Set(["canonical", "alternate"]);

/** HTML 이 가리키는 자산 주소를 겹치지 않게 모은다. 인라인 script 의 `import()`·`import … from` 주소도 본다. */
export function newyearAssetUrlsForTest(html: string): readonly string[] {
  const urls: string[] = [];
  for (const element of parseHtml(html).querySelectorAll("img, link, script, source")) {
    const tag = element.tagName.toLowerCase();
    if (tag === "link") {
      const rels = (element.getAttribute("rel") ?? "").toLowerCase().split(/\s+/);
      if (rels.some((rel) => NON_ASSET_RELS.has(rel))) continue;
      urls.push(element.getAttribute("href") ?? "", ...srcsetUrls(element.getAttribute("imagesrcset") ?? ""));
      continue;
    }
    urls.push(element.getAttribute("src") ?? "", ...srcsetUrls(element.getAttribute("srcset") ?? ""));
    if (tag === "script") {
      const code = element.textContent ?? "";
      for (const match of code.matchAll(/\bimport\s*(?:\(\s*|(?:[\w*{}\s,$]+?\bfrom\s*)?)["'`]([^"'`]+)["'`]/g)) {
        urls.push(match[1] ?? "");
      }
    }
  }
  return [...new Set(urls.filter((url) => url !== ""))];
}

export interface LottieSlot {
  state: LottieWaitState;
  width: number;
  height: number;
  hasStaticSvg: boolean;
  ariaHidden: boolean;
}

/** `[data-lottie-slot]` 목록이다. */
export function newyearLottieSlotsForTest(html: string): readonly LottieSlot[] {
  return [...parseHtml(html).querySelectorAll("[data-lottie-slot]")].map((slot) => ({
    state: (slot.getAttribute("data-lottie-state") ?? "") as LottieWaitState,
    width: stylePx(slot, "width"),
    height: stylePx(slot, "height"),
    hasStaticSvg: slot.querySelector("svg") !== null,
    ariaHidden: slot.getAttribute("aria-hidden") === "true",
  }));
}

// ---------------------------------------------------------------- 자산과 용량

/** `apps/web/public` 의 정적 자산 응답이다. 없으면 404 고 모르는 확장자의 형식은 빈 문자열이다. */
export async function fetchNewyearAssetForTest(url: string): Promise<{ status: number; contentType: string; bytes: Uint8Array }> {
  const { fetchPublicAssetForTest } = await import("./type-art");
  const { pathname } = new URL(url, "http://localhost");
  const asset = await fetchPublicAssetForTest(pathname);
  const json = asset.status === 200 && pathname.endsWith(".json");
  return { status: asset.status, contentType: asset.contentType ?? (json ? "application/json" : ""), bytes: asset.bytes };
}

/**
 * 재생기의 gzip 크기와 움직임 파일의 크기를 상한과 함께 낸다.
 * 상한은 방문자가 받는 빌드 청크의 크기다(ADR-0077 2.14). 단위 시험은 빌드를 돌리지 않으므로 같은 코드를 압축해 둔
 * `lottie_light.min.js` 를 잰다. 2026-12-22 빌드의 재생기 청크는 46,498바이트, 이 파일은 46,741바이트였다.
 * 압축하지 않은 `lottie_light.js`(73,442바이트)는 방문자에게 가지 않는다.
 * 움직임 파일이 없으면 `NaN` 이라 상한과 견주는 시험이 통과하지 않는다.
 */
export async function newyearMotionBudgetForTest(): Promise<{
  playerGzipBytes: number;
  animationBytes: number;
  budget: typeof NEWYEAR_MOTION_BUDGET;
}> {
  const player = await fsPromises.readFile(join(process.cwd(), "apps/web/node_modules/lottie-web/build/player/lottie_light.min.js"));
  const animation = await fetchNewyearAssetForTest(`/newyear/motion/${NEWYEAR_MOTION_FILE}`);
  return {
    playerGzipBytes: gzipSync(player).byteLength,
    animationBytes: animation.status === 200 ? animation.bytes.byteLength : Number.NaN,
    budget: NEWYEAR_MOTION_BUDGET,
  };
}

/** 로띠 재생기나 움직임 파일의 주소다. `newyearAssetUrlsForTest` 결과에 대어 첫 응답에 없는지 본다. */
export const NEWYEAR_MOTION_URL_PATTERN = /lottie|\/newyear\/motion\//;
