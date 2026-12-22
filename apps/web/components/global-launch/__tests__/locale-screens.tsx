// 시그니처는 ADR-0014 6절 그대로. 결과·궁합 만들기 몸체는 TASK-7 이 채웠고 나머지 빈 자리는 구현 task 가 채운다.
/**
 * 언어별 화면과 진입 응답의 시험 진입점이다 (ADR-0014 6절).
 *
 * 열세 화면을 운영 route 가 지금 렌더하는 페이지 컴포넌트 그대로 그려서 돌려준다.
 * `SaleContext` 를 페이지에 넘기는 자리는 비워 두었다. 구현 task 가 채운다.
 * `entryResponseForTest` 는 Worker 진입점(`worker.ts`)이 쓰는 판정(`lib/geo/entry-gate`)을 돌리고 Next 로 넘기는 요청은 `'pass'` 다.
 * `worker.ts` 는 빌드 때 생기는 `.open-next/worker.js` 를 import 해서 시험에서 못 불러오므로 판정 함수만 따로 쓴다.
 *
 * 시험 도움 모듈이라 운영 코드가 불러서는 안 된다.
 * 부르는 시험은 `next/headers`·`next/navigation`(페이지와 결제 폼이 쓴다)과
 * `@/app/actions`(결제 폼이 값으로 불러오는 서버 액션 모듈)를 `vi.mock` 으로 대체해야 렌더된다.
 */

import type { JSX } from "react";
import { vi } from "vitest";

import RootLayout from "@/app/[locale]/layout";
import BirthPage from "@/app/[locale]/birth/page";
import ComparePage from "@/app/[locale]/compare/[slug]/page";
import LegalPage from "@/app/[locale]/legal/[slug]/page";
import Home from "@/app/[locale]/page";
import SystemPage from "@/app/[locale]/system/[slug]/page";
import TypePage from "@/app/[locale]/type/[slug]/page";
import { invitePageElement, matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import { localePath, type AppLocale } from "@/i18n/config";
import { submitMatch, submitReading } from "@/lib/birth-submit";
import { decideEntry, withLocaleOutcome, type EntryDecision } from "@/lib/geo/entry-gate";

export type GlobalLaunchPage =
  | "home"
  | "birth"
  | "result"
  | "invite"
  | "match"
  | "type"
  | "system"
  | "compare"
  | "terms"
  | "privacy"
  | "refund"
  | "checkout_luck"
  | "checkout_match";

export const EN_PAGES_FOR_HANGUL_CHECK: readonly GlobalLaunchPage[] = [
  "home",
  "birth",
  "result",
  "invite",
  "match",
  "type",
  "system",
  "compare",
  "terms",
  "privacy",
  "refund",
  "checkout_luck",
  "checkout_match",
];

export interface LocalePageInput {
  page: GlobalLaunchPage;
  locale: AppLocale;
  country: string | null;
  params?: Record<string, string>;
  salesOpen?: boolean;
}

export async function localePageElement(input: LocalePageInput): Promise<JSX.Element> {
  // 시험 본문은 환경 값이 켜지기 전에 돌므로 직접 켠다. 각 시험 파일의 afterEach 가 되돌린다.
  // 영어 화면은 ENABLED_LOCALES 에 en 이 있으면 스위치와 상관없이 그려지므로 늘 켠다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  if (input.salesOpen !== false) vi.stubEnv("GLOBAL_LAUNCH", "on");
  const locale = input.locale;
  const id = input.params?.id ?? "";
  const slug = input.params?.slug ?? "";

  switch (input.page) {
    case "result":
      return resultPageElement({ locale: input.locale, country: input.country, salesOpen: input.salesOpen, id });
    case "match":
      return matchPageElement({ locale: input.locale, country: input.country, salesOpen: input.salesOpen, id });
    case "invite":
      return invitePageElement({ locale: input.locale, country: input.country, salesOpen: input.salesOpen, id });
    case "checkout_luck":
      return checkoutScreenElement({ product: "luck-deep", subjectId: id, locale, country: input.country, salesOpen: input.salesOpen });
    case "checkout_match":
      return checkoutScreenElement({ product: "match-deep", subjectId: id, locale, country: input.country, salesOpen: input.salesOpen });
    default:
      break;
  }

  const params = Promise.resolve({ locale });
  let page: JSX.Element;
  switch (input.page) {
    case "home":
      page = await Home({ params });
      break;
    case "birth":
      page = await BirthPage({ params });
      break;
    case "type":
      page = await TypePage({ params: Promise.resolve({ locale, slug }) });
      break;
    case "system":
      page = await SystemPage({ params: Promise.resolve({ locale, slug }) });
      break;
    case "compare":
      page = await ComparePage({ params: Promise.resolve({ locale, slug }) });
      break;
    default:
      page = await LegalPage({ params: Promise.resolve({ locale, slug: input.params?.slug ?? input.page }) });
      break;
  }
  return RootLayout({ children: page, params });
}

export async function createFreeResultForTest(input: {
  birthDate: string;
  birthTime?: string;
  birthPlace?: string;
  locale: AppLocale;
}): Promise<{ resultId: string; path: string }> {
  const submitted = await submitReading(birthForm(input));
  if (!submitted.ok) throw new Error(`결과 만들기 실패: ${submitted.error}`);
  return { resultId: submitted.id, path: submitted.path };
}

export async function createMatchForTest(input: {
  inviterBirthDate: string;
  partnerBirthDate: string;
  locale: AppLocale;
}): Promise<{ inviteId: string; invitePath: string; matchId: string; matchPath: string }> {
  const inviter = await submitReading(birthForm({ birthDate: input.inviterBirthDate, locale: input.locale }));
  if (!inviter.ok) throw new Error(`초대한 쪽 결과 만들기 실패: ${inviter.error}`);
  const form = birthForm({ birthDate: input.partnerBirthDate, locale: input.locale });
  form.set("inviterId", inviter.id);
  const match = await submitMatch(form);
  if (!match.ok) throw new Error(`궁합 만들기 실패: ${match.error}`);
  return {
    inviteId: inviter.id,
    invitePath: localePath(input.locale, `/invite/${inviter.id}`),
    matchId: match.id,
    matchPath: match.path,
  };
}

/**
 * 운영 폼이 보내는 칸과 같은 이름으로 생년월일 폼을 만든다. 출생지는 있을 때만 넣는다.
 * ENABLED_LOCALES 에 en 이 없으면 제출이 en 을 꺼진 언어로 보고 ko 경로를 내므로 localePageElement 처럼 직접 켠다.
 */
function birthForm(input: { birthDate: string; birthTime?: string; birthPlace?: string; locale: AppLocale }): FormData {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  const form = new FormData();
  form.set("locale", input.locale);
  form.set("date", input.birthDate);
  if (input.birthTime) form.set("time", input.birthTime);
  else form.set("unknownTime", "on");
  if (input.birthPlace) {
    form.set("placeCountry", "KR");
    form.set("placeCity", "1");
    form.set("placeName", input.birthPlace);
    form.set("placeLat", "37.5665");
    form.set("placeLon", "126.978");
    form.set("placeTz", "Asia/Seoul");
  }
  return form;
}

export interface EntryRequestInput {
  url: string;
  acceptLanguage?: string | null;
  cfCountry?: string | null;
  globalLaunch?: boolean;
  /** 요청의 `Cookie` 헤더 값이다. */
  cookie?: string | null;
  /** `ENABLED_LOCALES` 값이다. 안 주면 `ko,en` 이다. */
  enabledLocales?: string;
  /** 고른 언어 쿠키를 무시하게 한다. 무시 신호를 보는 시험만 켠다. */
  ignorePref?: boolean;
  /** 요청 종류를 가르는 헤더다. 안 주면 브라우저가 주소를 새로 열 때의 헤더를 붙인다. */
  headers?: Record<string, string>;
}

/** 브라우저가 주소를 새로 열 때 붙이는 헤더다. */
const DOCUMENT_HEADERS: Readonly<Record<string, string>> = {
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  Accept: "text/html",
};

/** 시험 입력을 요청으로 바꿔 운영 진입점과 같은 판정 함수를 부른다. */
function decideForTest(input: EntryRequestInput): EntryDecision {
  const headers = new Headers(input.headers ?? DOCUMENT_HEADERS);
  if (typeof input.acceptLanguage === "string") headers.set("accept-language", input.acceptLanguage);
  if (typeof input.cookie === "string") headers.set("cookie", input.cookie);
  const env = {
    ENABLED_LOCALES: input.enabledLocales ?? "ko,en",
    ...((input.globalLaunch ?? true) && { GLOBAL_LAUNCH: "on" }),
  };
  const request = new Request(`https://example.test${input.url}`, { headers });
  return decideEntry(request, input.cfCountry ?? undefined, env, { ignorePref: input.ignorePref });
}

export async function entryResponseForTest(input: EntryRequestInput): Promise<Response | "pass"> {
  const decision = decideForTest(input);
  return decision.kind === "respond" ? decision.response : "pass";
}

/**
 * 진입점 전체를 지나 Next 페이지까지 그린 응답이다(ADR-0074 6절).
 * 판정은 이 프로세스에서 하고 넘긴 요청의 화면은 시험용 개발 서버에서 받는다.
 */
export async function localeRouteResponseForTest(input: Omit<EntryRequestInput, "cfCountry">): Promise<Response> {
  const decision = decideForTest(input);
  if (decision.kind === "respond") return decision.response;
  // 서버를 띄우는 모듈이라 화면만 그리는 시험이 불러오지 않게 여기서 읽는다.
  const { resultAppServer } = await import("@/test-support/result-app-server");
  const { baseUrl } = await resultAppServer();
  const page = await fetch(new URL(input.url, baseUrl), { headers: decision.request.headers, redirect: "manual" });
  return withLocaleOutcome(page, decision);
}

/** Next 라우터가 링크를 미리 받을 때 붙이는 헤더다. */
export const NEXT_PREFETCH_HEADERS: Readonly<Record<string, string>> = {
  RSC: "1",
  "Next-Router-Prefetch": "1",
  "Sec-Fetch-Dest": "empty",
};

/** Next 라우터가 화면 안에서 이동할 때 붙이는 헤더다. 상태 트리는 Next 가 받아들이는 가장 작은 꼴(`["",{}]`)을 인코딩한 값이다. */
export const NEXT_RSC_NAV_HEADERS: Readonly<Record<string, string>> = {
  RSC: "1",
  "Next-Router-State-Tree": "%5B%22%22%2C%7B%7D%5D",
  "Sec-Fetch-Dest": "empty",
};

/** 브라우저가 화면을 미리 그릴 때 붙이는 헤더다. */
export const BROWSER_PRERENDER_HEADERS: Readonly<Record<string, string>> = {
  "Sec-Fetch-Dest": "document",
  "Sec-Purpose": "prefetch;prerender",
};

const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힣]/g;

export function hangulCount(text: string, exclude?: readonly string[]): number {
  let rest = text;
  for (const piece of exclude ?? []) {
    if (piece !== "") rest = rest.split(piece).join("");
  }
  return rest.match(HANGUL)?.length ?? 0;
}

const TEXT_ATTRIBUTES = ["title", "aria-label", "placeholder", "alt"] as const;

export function visibleText(root: ParentNode): string {
  const pieces: string[] = [];
  const walk = (node: Node): void => {
    if (node.nodeType === 3) {
      pieces.push(node.textContent ?? "");
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node as Element;
    const tag = element.tagName.toLowerCase();
    if (tag === "script" || tag === "style") return;
    // 언어 고르기는 언어 이름을 그 언어 글자로 쓴다. 영어 화면의 「한국어」 는 번역이 빠진 글이 아니다.
    if (element.hasAttribute("data-language-links")) return;
    for (const name of TEXT_ATTRIBUTES) {
      const value = element.getAttribute(name);
      if (value) pieces.push(value);
    }
    element.childNodes.forEach(walk);
  };
  (root as unknown as Node).childNodes.forEach(walk);
  return pieces.join("\n");
}
