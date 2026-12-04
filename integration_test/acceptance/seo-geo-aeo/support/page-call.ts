/**
 * 공개 주소를 그 주소를 맡는 페이지 모듈과 매개변수로 옮기고, 페이지를 HTML 로 렌더하는 도우미.
 * (렌더용 임시 worktree 사본. 원문과 같다.)
 */

import { JSDOM } from "jsdom";

import type { ReactElement } from "react";

import { absoluteModulePath, renderToHtmlStream } from "../../open-to-unlock/support/page-env";
import { React, requireFromWeb } from "../../open-to-unlock/support/web-modules";

const APP = "apps/web/app/[locale]";

export const HOME_MODULE = `${APP}/page.tsx`;
export const TYPE_MODULE = `${APP}/type/[slug]/page.tsx`;
export const REST_MODULE = `${APP}/[...rest]/page.tsx`;
export const LAYOUT_MODULE = `${APP}/layout.tsx`;

/** 첫 조각 뒤 조각 수와 모양에 따라 정해지는 페이지다. 이름 조각 하나를 받는 칸은 매개변수 이름을 함께 적는다. */
const SEGMENT_PAGES: Record<string, { dir: string; param?: string }> = {
  birth: { dir: "birth" },
  type: { dir: "type/[slug]", param: "slug" },
  system: { dir: "system/[slug]", param: "slug" },
  compare: { dir: "compare/[slug]", param: "slug" },
  legal: { dir: "legal/[slug]", param: "slug" },
  guides: { dir: "guides/[slug]", param: "slug" },
  result: { dir: "result/[id]", param: "id" },
  match: { dir: "match/[id]", param: "id" },
  invite: { dir: "invite/[id]", param: "id" },
  deleted: { dir: "deleted" },
};

export interface PageTarget {
  module: string;
  params: Record<string, string | string[]>;
}

/** 주소의 경로만 보고 맡는 페이지 모듈(저장소 루트 기준)과 매개변수를 낸다. 호스트는 보지 않는다. */
export function pageCall(url: string): PageTarget {
  const segments = new URL(url).pathname.split("/").filter((s) => s !== "");
  const first = segments[0];
  const locale = first === "en" || first === "ja" ? first : "ko";
  const rest = locale === first ? segments.slice(1) : segments;
  const [head, tail, ...more] = rest;

  if (head === undefined) return { module: HOME_MODULE, params: { locale } };

  if (head === "guides" && tail === undefined) return { module: `${APP}/guides/page.tsx`, params: { locale } };

  const entry = SEGMENT_PAGES[head];
  if (entry !== undefined && more.length === 0) {
    if (entry.param === undefined && tail === undefined) return { module: `${APP}/${entry.dir}/page.tsx`, params: { locale } };
    if (entry.param !== undefined && tail !== undefined) {
      return { module: `${APP}/${entry.dir}/page.tsx`, params: { locale, [entry.param]: tail } };
    }
  }

  return { module: REST_MODULE, params: { locale, rest } };
}

/** 앱 레이아웃이 감싸 주는 문구 공급자를 직접 감싼다. */
async function withI18n(locale: string, element: ReactElement): Promise<ReactElement> {
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  const ui = getMessages(locale as never).ui;
  return React.createElement(I18nProvider, { locale: locale as never, messages: pickClientMessages(ui) }, element);
}

const { isHTTPAccessFallbackError } = requireFromWeb("next/dist/client/components/http-access-fallback/http-access-fallback") as {
  isHTTPAccessFallbackError: (error: unknown) => boolean;
};

export interface Rendered {
  status: 200 | 404;
  html: string | null;
}

/** 던진 오류가 not-found 계열이면 404 로 판정하고 그 밖의 오류는 그대로 던진다. */
async function settle(run: () => Promise<string>): Promise<Rendered> {
  try {
    return { status: 200, html: await run() };
  } catch (error) {
    if (isHTTPAccessFallbackError(error)) return { status: 404, html: null };
    throw error;
  }
}

/** 주소를 맡는 페이지 기본 export 를 불러 HTML 로 렌더한다. not-found 를 던지면 404 다. */
export async function renderUrl(url: string, opts: { searchParams?: Record<string, string> } = {}): Promise<Rendered> {
  const { module, params } = pageCall(url);
  const pageModule = (await import(/* @vite-ignore */ absoluteModulePath(module))) as {
    default: (props: { params: Promise<unknown>; searchParams: Promise<unknown> }) => Promise<ReactElement> | ReactElement;
  };
  return settle(async () => {
    const element = await pageModule.default({
      params: Promise.resolve(params),
      searchParams: Promise.resolve(opts.searchParams ?? {}),
    });
    return renderToHtmlStream(await withI18n(String(params.locale), element));
  });
}

/** `app/[locale]/layout.tsx` 를 빈 children 으로 렌더한다. 꺼진 언어면 404 다. */
export async function renderLocaleLayout(locale: string): Promise<Rendered> {
  const layoutModule = (await import(/* @vite-ignore */ absoluteModulePath(LAYOUT_MODULE))) as {
    default: (props: { children: unknown; params: Promise<{ locale: string }> }) => Promise<ReactElement>;
  };
  return settle(async () => renderToHtmlStream(await layoutModule.default({ children: null, params: Promise.resolve({ locale }) })));
}

/** HTML 의 `html` 요소 `lang` 값. 없으면 빈 문자열이다. */
export function htmlLangOf(html: string): string {
  const dom = new JSDOM(html);
  const lang = dom.window.document.documentElement.getAttribute("lang") ?? "";
  dom.window.close();
  return lang;
}
