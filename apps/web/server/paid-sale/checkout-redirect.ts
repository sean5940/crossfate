/**
 * 무료 열기 동안 결제 화면 주소가 보낼 곳을 정한다 (ADR-0069 2.8).
 *
 * 결과 결제 화면은 그 결과 주소로, 궁합 결제 화면은 그 궁합 주소로 보낸다. `?product=week-deep|year-deep` 도 같은 리포트 주소다.
 * 아이디가 저장소에 없거나 그룹 결제 화면이면 리포트 주소를 정할 수 없어 첫 화면으로 보낸다.
 * 이동 주소는 `/<언어>/result/<id>`·`/<언어>/match/<id>`·`/<언어>` 세 모양뿐이라 열린 리다이렉트가 되지 않는다.
 *
 * 결제 화면 page 는 `loading.tsx` 아래라 응답이 먼저 흘러 나가 307 을 낼 수 없다.
 * 그래서 `next.config.ts` 가 렌더 전에 결제 화면 주소를 이 판정을 쓰는 라우트 핸들러로 돌린다(`checkoutRedirectRewrites`).
 */

// next.config.ts 가 읽으므로 `@/` 별칭 대신 상대 경로로 가져온다.
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, isSupportedLocale } from "../../i18n/config";

export const CHECKOUT_REDIRECT_KINDS = ["result", "match", "group"] as const;
export type CheckoutRedirectKind = (typeof CHECKOUT_REDIRECT_KINDS)[number];

/** 결제 화면 주소를 돌려받는 라우트 핸들러 주소다. */
export const CHECKOUT_REDIRECT_ENDPOINT = "/api/paid-sale/checkout-redirect";

export interface CheckoutRedirectInput {
  kind: string | null;
  id: string | null;
  locale: string | null;
}

export interface CheckoutRedirectLookup {
  readingExists(id: string): Promise<boolean>;
  matchExists(id: string): Promise<boolean>;
}

function isKind(raw: string | null): raw is CheckoutRedirectKind {
  return raw !== null && (CHECKOUT_REDIRECT_KINDS as readonly string[]).includes(raw);
}

/**
 * 라우트 핸들러가 받은 주소에서 판정 입력을 읽는다.
 * `next start` 의 라우트 핸들러는 rewrite 전 원래 주소(`/ko/result/<id>/checkout`)를 `request.url` 로 받는다.
 * 그래서 rewrite 가 붙인 질의(`kind`·`id`·`locale`)가 있으면 그것을, 없으면 원래 경로를 읽는다.
 */
export function checkoutRedirectInputOf(url: URL): CheckoutRedirectInput {
  const query = url.searchParams;
  if (query.get("kind") !== null) return { kind: query.get("kind"), id: query.get("id"), locale: query.get("locale") };
  const parts = url.pathname.split("/").filter((part) => part !== "");
  if (parts.at(-1) !== "checkout") return { kind: null, id: null, locale: null };
  const [kind, rawId] = parts.slice(-3, -1);
  const locale = parts.length === 4 ? (parts[0] ?? null) : parts.length === 3 ? DEFAULT_LOCALE : null;
  if (locale === null || kind === undefined || rawId === undefined) return { kind: null, id: null, locale: null };
  let id: string;
  try {
    id = decodeURIComponent(rawId);
  } catch {
    return { kind: null, id: null, locale };
  }
  return { kind, id, locale };
}

/** 결제 화면 주소가 보낼 경로를 돌려준다. 언어가 모르는 값이면 한국어로 본다. */
export async function checkoutRedirectPath(input: CheckoutRedirectInput, lookup: CheckoutRedirectLookup): Promise<string> {
  const locale = input.locale !== null && isSupportedLocale(input.locale) ? input.locale : DEFAULT_LOCALE;
  const home = `/${locale}`;
  const id = input.id ?? "";
  if (id === "" || !isKind(input.kind)) return home;

  if (input.kind === "result" && (await lookup.readingExists(id))) return `/${locale}/result/${encodeURIComponent(id)}`;
  if (input.kind === "match" && (await lookup.matchExists(id))) return `/${locale}/match/${encodeURIComponent(id)}`;
  return home;
}

/**
 * 결제 화면 주소 셋을 렌더 전에 라우트 핸들러로 돌리는 rewrite 규칙이다. `next.config.ts` 의 `beforeFiles` 에 들어간다.
 * 언어 접두어가 있는 주소와 없는 한국어 주소를 함께 받는다. 원래 질의(`?product=`)는 Next 가 이어 붙인다.
 */
export function checkoutRedirectRewrites(): { source: string; destination: string }[] {
  const kinds = CHECKOUT_REDIRECT_KINDS.join("|");
  const locales = SUPPORTED_LOCALES.join("|");
  return [
    {
      source: `/:locale(${locales})/:kind(${kinds})/:id/checkout`,
      destination: `${CHECKOUT_REDIRECT_ENDPOINT}?kind=:kind&id=:id&locale=:locale`,
    },
    {
      source: `/:kind(${kinds})/:id/checkout`,
      destination: `${CHECKOUT_REDIRECT_ENDPOINT}?kind=:kind&id=:id&locale=${DEFAULT_LOCALE}`,
    },
  ];
}
