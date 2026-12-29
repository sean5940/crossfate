/**
 * 공개 주소를 그 주소를 맡는 페이지 모듈과 매개변수로 옮기고, 페이지를 HTML 로 렌더하는 도우미.
 *
 * 렌더하는 시험 파일은 머리에 아래 줄을 복사한다(`vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다).
 * next 는 apps/web 에만 깔려 있어 루트에서는 apps/web 쪽 실제 경로로 건다.
 *
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/request-host")).nextHeadersHostModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
 *   }));
 *   vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
 *   vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
 *
 * 저장된 결과를 읽는 페이지(result·match·invite)는 여기에 `@/lib/db` 대체를 더 건다.
 * 페이지 모듈은 정적 import 하지 않고 `renderUrl` 이 동적 import 한다.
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
export const TYPE_HUB_MODULE = `${APP}/type/page.tsx`;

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
  santong: { dir: "santong" },
  bell: { dir: "bell" },
  newyear: { dir: "newyear" },
  manse: { dir: "manse" },
  iljin: { dir: "iljin" },
  taekil: { dir: "taekil" },
  age: { dir: "age" },
  samjae: { dir: "samjae" },
  zodiac: { dir: "zodiac" },
  "careful-year": { dir: "careful-year" },
  year: { dir: "year/[year]", param: "year" },
};

export interface PageTarget {
  module: string;
  params: Record<string, string | string[]>;
}

/** 주소 앞에 언어가 붙는 언어다. */
const PREFIXED: ReadonlySet<string> = new Set(["en", "ja", "zh-hant", "zh-hans", "th", "vi", "id", "ar"]);

/** 주소의 경로만 보고 맡는 페이지 모듈(저장소 루트 기준)과 매개변수를 낸다. 호스트는 보지 않는다. */
export function pageCall(url: string): PageTarget {
  const segments = new URL(url).pathname.split("/").filter((s) => s !== "");
  const first = segments[0];
  const locale = first !== undefined && PREFIXED.has(first) ? first : "ko";
  const rest = locale === first ? segments.slice(1) : segments;
  const [head, tail, ...more] = rest;

  if (head === undefined) return { module: HOME_MODULE, params: { locale } };

  if (head === "guides" && tail === undefined) return { module: `${APP}/guides/page.tsx`, params: { locale } };
  if (head === "type" && tail === undefined) return { module: TYPE_HUB_MODULE, params: { locale } };
  if (head === "age" && tail !== undefined && more.length === 0) {
    return { module: `${APP}/age/[year]/page.tsx`, params: { locale, year: tail } };
  }

  if (head === "method" && tail === undefined) return { module: `${APP}/method/page.tsx`, params: { locale } };
  if (head === "korean-name" && more.length === 0) {
    return { module: tail === "how" ? `${APP}/korean-name/how/page.tsx` : `${APP}/korean-name/page.tsx`, params: { locale } };
  }
  if (head === "jesa" && more.length === 0) return { module: `${APP}/jesa/${tail === undefined ? "" : `${tail}/`}page.tsx`, params: { locale } };
  if (head === "jeolgi" && more.length === 0 && (tail === undefined || tail === "ipchun")) return { module: `${APP}/jeolgi/${tail === undefined ? "" : "ipchun/"}page.tsx`, params: { locale } };
  if (head === "ganji" && tail === undefined) return { module: `${APP}/ganji/page.tsx`, params: { locale } };
  if (head === "what-to-call" && tail === undefined) return { module: `${APP}/what-to-call/page.tsx`, params: { locale } };
  if (head === "name-match" && tail === undefined) return { module: `${APP}/name-match/page.tsx`, params: { locale } };
  if (head === "hwangap" && tail === undefined) return { module: `${APP}/hwangap/page.tsx`, params: { locale } };
  if (head === "daeboreum" && tail === undefined) return { module: `${APP}/daeboreum/page.tsx`, params: { locale } };
  if (head === "seollal" && tail === undefined) return { module: `${APP}/seollal/page.tsx`, params: { locale } };
  if (head === "yut" && tail === undefined) return { module: `${APP}/yut/page.tsx`, params: { locale } };
  if (head === "zodiac-match" && more.length === 0) {
    if (tail === undefined) return { module: `${APP}/zodiac-match/page.tsx`, params: { locale } };
    return { module: `${APP}/zodiac-match/[slug]/page.tsx`, params: { locale, slug: tail } };
  }
  if (head === "match" && tail === undefined) return { module: `${APP}/match/page.tsx`, params: { locale } };
  if (head === "lunar" && tail === undefined) return { module: `${APP}/lunar/page.tsx`, params: { locale } };
  if (head === "sinsal" && more.length === 0) {
    if (tail === undefined) return { module: `${APP}/sinsal/page.tsx`, params: { locale } };
    return { module: `${APP}/sinsal/[slug]/page.tsx`, params: { locale, slug: tail } };
  }

  // 띠별 신년 공개 쪽만 이름 조각이 셋째 자리에 온다.
  const [ddiSlug, ...afterDdi] = more;
  if (head === "newyear" && tail === "ddi" && ddiSlug !== undefined && afterDdi.length === 0) {
    return { module: `${APP}/newyear/ddi/[slug]/page.tsx`, params: { locale, slug: ddiSlug } };
  }

  if (head === "newyear" && tail === "ddi" && more.length === 0) {
    return { module: `${APP}/newyear/ddi/page.tsx`, params: { locale } };
  }
  if (head === "newyear" && tail === "card" && more.length === 0) {
    return { module: `${APP}/newyear/card/page.tsx`, params: { locale } };
  }
  if (head === "newyear" && tail === "greetings" && more.length === 0) {
    return { module: `${APP}/newyear/greetings/page.tsx`, params: { locale } };
  }
  if (head === "newyear" && tail === "tojeong" && more.length === 0) {
    return { module: `${APP}/newyear/tojeong/page.tsx`, params: { locale } };
  }
  if (head === "newyear" && tail === "family" && more.length === 0) {
    return { module: `${APP}/newyear/family/page.tsx`, params: { locale } };
  }
  // 달력은 해마다 폴더가 따로 있다.
  if (head === "calendar" && tail === "2027" && more.length === 0) {
    return { module: `${APP}/calendar/2027/page.tsx`, params: { locale } };
  }
  // 손 없는 날은 달 목록과 한 달 쪽이 택일 아래에 있다.
  if (head === "taekil" && tail === "sonnal") {
    if (more.length === 0) return { module: `${APP}/taekil/sonnal/page.tsx`, params: { locale } };
    const [month, ...afterMonth] = more;
    if (month !== undefined && afterMonth.length === 0) {
      return { module: `${APP}/taekil/sonnal/[month]/page.tsx`, params: { locale, month } };
    }
  }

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
  return React.createElement(I18nProvider, { locale: locale as never, messages: pickClientMessages(ui), children: element });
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
