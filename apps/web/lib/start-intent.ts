/**
 * 메인 카드에서 넘어온 시작 의도(start 인자). 서버·클라이언트 공용이다.
 * 주소 문자열을 URL 로 정규화하지 않고 쿼리 조각만 다룬다(상대·절대 주소 모두 형태를 지킨다).
 */
import { isAppLocale, type AppLocale } from "@/i18n/config";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { publicPath } from "@/i18n/public-path";

export type StartIntent = "group" | "match";

export const START_INTENT_PARAM = "start";

/** 화면이 있는 여섯 언어면 그 값이고 아니면 null. 페이지와 처리기가 쥔 로캘은 아홉 개 전체라 좁히는 데 쓴다. */
export function asAppLocale(locale: string): AppLocale | null {
  return isAppLocale(locale) ? locale : null;
}

export function parseStartIntent(raw: unknown, locale: AppLocale): StartIntent | null {
  if (raw === "match") return "match";
  // 그룹 화면이 없는 언어는 시작 표시를 받아도 갈 자리가 없다.
  if (raw === "group" && isFortuneCalendarLocale(locale)) return "group";
  return null;
}

export function withStartIntent(path: string, intent: StartIntent | null): string {
  if (intent === null) return path;
  const hashAt = path.indexOf("#");
  const base = hashAt === -1 ? path : path.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : path.slice(hashAt);
  return `${base}${base.includes("?") ? "&" : "?"}${START_INTENT_PARAM}=${intent}${hash}`;
}

/**
 * 생년월일 입력 화면 아래 「궁합 보러 가기」 링크 주소. 같은 입력 화면에 궁합 시작 표시를 붙인다.
 * 이미 궁합으로 시작했거나 시작 표시를 받지 않는 로캘이면 null 이라 링크를 그리지 않는다.
 * 표시 없이 같은 주소로 보내면 누른 사람에게는 아무 일도 안 일어난 것처럼 보인다(2026-11-04 운영에서 확인).
 */
export function birthMatchLinkHref(
  birthPath: string,
  locale: AppLocale | null,
  intent: StartIntent | null,
): string | null {
  if (locale === null || intent === "match") return null;
  return withStartIntent(birthPath, "match");
}

export function stripStartIntent(url: string): string {
  const hashAt = url.indexOf("#");
  const beforeHash = hashAt === -1 ? url : url.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : url.slice(hashAt);
  const queryAt = beforeHash.indexOf("?");
  if (queryAt === -1) return url;
  const path = beforeHash.slice(0, queryAt);
  const kept = beforeHash
    .slice(queryAt + 1)
    .split("&")
    .filter((pair) => pair !== "" && pair.split("=")[0] !== START_INTENT_PARAM);
  return `${path}${kept.length > 0 ? `?${kept.join("&")}` : ""}${hash}`;
}

export function resultPathAfterBirth(
  locale: AppLocale,
  resultId: string,
  intent: StartIntent | null,
): string {
  return withStartIntent(publicPath(locale, `/result/${resultId}`), intent);
}

export function resolveStartSlot(input: {
  intent: StartIntent | null;
  hasGroupSlot: boolean;
  hasMatchInviteSlot: boolean;
}): StartIntent | null {
  if (input.intent === "group" && input.hasGroupSlot) return "group";
  if (input.intent === "match" && input.hasMatchInviteSlot) return "match";
  return null;
}
