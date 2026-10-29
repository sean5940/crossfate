// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0014 6절 그대로.
/**
 * 언어별 화면과 진입 응답의 시험 진입점이다 (ADR-0014 6절).
 *
 * 열세 화면을 운영 route 가 지금 렌더하는 페이지 컴포넌트 그대로 그려서 돌려준다.
 * `SaleContext` 를 페이지에 넘기는 자리는 비워 두었다. 구현 task 가 채운다.
 * `entryResponseForTest` 는 지금 Worker 진입점(`worker.ts`)의 막는 나라 판정만 돌리고 나머지는 `'pass'` 다.
 * `worker.ts` 는 빌드 때 생기는 `.open-next/worker.js` 를 import 해서 시험에서 못 불러오므로 판정 함수(`lib/geo/blocked`)만 따로 쓴다.
 *
 * 시험 도움 모듈이라 운영 코드가 불러서는 안 된다.
 * 부르는 시험은 `next/headers`·`next/navigation`(페이지와 결제 폼이 쓴다)과
 * `@/app/actions`(결제 폼이 값으로 불러오는 서버 액션 모듈)를 `vi.mock` 으로 대체해야 렌더된다.
 */

import type { JSX } from "react";

import RootLayout from "@/app/[locale]/layout";
import BirthPage from "@/app/[locale]/birth/page";
import ComparePage from "@/app/[locale]/compare/[slug]/page";
import LegalPage from "@/app/[locale]/legal/[slug]/page";
import Home from "@/app/[locale]/page";
import SystemPage from "@/app/[locale]/system/[slug]/page";
import TypePage from "@/app/[locale]/type/[slug]/page";
import { invitePageElement, matchPageElement, resultPageElement } from "@/components/global-launch/__tests__/sale-screens";
import { checkoutScreenElement } from "@/components/open-step/__tests__/premium-screens";
import type { AppLocale } from "@/i18n/config";
import { blockedResponse, isBlockedCountry } from "@/lib/geo/blocked";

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

export const EN_PAGES_FOR_HANGUL_CHECK: readonly GlobalLaunchPage[] = [];

export interface LocalePageInput {
  page: GlobalLaunchPage;
  locale: AppLocale;
  country: string | null;
  params?: Record<string, string>;
  globalLaunch?: boolean;
}

// en 은 지금 꺼져 있어 운영 렌더가 404 로 간다. 스텁에서는 ko 로 바꿔 그린다. 구현 task 가 제거한다.
function renderLocale(locale: AppLocale): "ko" {
  void locale;
  return "ko";
}

export async function localePageElement(input: LocalePageInput): Promise<JSX.Element> {
  // SaleContext 를 페이지에 넘기는 자리는 비워 둔다(구현 task 가 채운다).
  void input.country;
  void input.globalLaunch;
  const locale = renderLocale(input.locale);
  const id = input.params?.id ?? "";
  const slug = input.params?.slug ?? "";

  switch (input.page) {
    case "result":
      return resultPageElement({ locale: input.locale, country: input.country, globalLaunch: input.globalLaunch, id });
    case "match":
      return matchPageElement({ locale: input.locale, country: input.country, globalLaunch: input.globalLaunch, id });
    case "invite":
      return invitePageElement({ locale: input.locale, country: input.country, globalLaunch: input.globalLaunch, id });
    case "checkout_luck":
      return checkoutScreenElement({ product: "luck-deep", subjectId: id, locale });
    case "checkout_match":
      return checkoutScreenElement({ product: "match-deep", subjectId: id, locale });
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
  void input;
  return { resultId: "", path: "" };
}

export async function createMatchForTest(input: {
  inviterBirthDate: string;
  partnerBirthDate: string;
  locale: AppLocale;
}): Promise<{ inviteId: string; invitePath: string; matchId: string; matchPath: string }> {
  void input;
  return { inviteId: "", invitePath: "", matchId: "", matchPath: "" };
}

export interface EntryRequestInput {
  url: string;
  acceptLanguage?: string | null;
  cfCountry?: string;
  globalLaunch?: boolean;
}

export async function entryResponseForTest(input: EntryRequestInput): Promise<Response | "pass"> {
  void input.url;
  void input.acceptLanguage;
  void input.globalLaunch;
  return isBlockedCountry(input.cfCountry) ? blockedResponse() : "pass";
}

export function hangulCount(text: string, exclude?: readonly string[]): number {
  const remaining = (exclude ?? []).reduce((rest, phrase) => (phrase ? rest.split(phrase).join("") : rest), text);
  return remaining.match(/[ᄀ-ᇿ㄰-㆏가-힯]/g)?.length ?? 0;
}

export function visibleText(root: ParentNode): string {
  void root;
  return "";
}
