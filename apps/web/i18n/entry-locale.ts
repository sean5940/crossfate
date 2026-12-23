// 시그니처는 ADR-0014 6절 그대로.
// Worker 진입점(worker.ts)이 쓰므로 `@/` 별칭 없이 상대 경로로만 가져온다.
import { koreanOnlyPath } from "../lib/date-tools/entries";
import { NON_LOCALE_FIRST_SEGMENTS, enabledLocales, type AppLocale, type SwitchEnv } from "./config";

/** q 값은 0 이상 1 이하, 소수점 아래 셋째 자리까지만 인정한다(RFC 9110). */
const QVALUE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

/**
 * Accept-Language 에서 첫 진입 언어를 고른다.
 * q 가 가장 큰 항목을 따르고 동점이면 먼저 나온 항목이다. q=0 이거나 q 꼴이 틀린 항목은 버린다.
 * 한국어(ko)면 ko, 그 밖의 언어와 `*` 는 en 이다. 고를 항목이 없으면 ko 다.
 */
export function pickEntryLocale(acceptLanguage: string | null | undefined): AppLocale {
  let bestQ = 0;
  let bestLocale: AppLocale = "ko";
  for (const item of (acceptLanguage ?? "").split(",")) {
    const [tagRaw = "", ...params] = item.split(";");
    const tag = tagRaw.trim().toLowerCase();
    if (!tag) continue;
    let q = 1;
    let valid = true;
    for (const param of params) {
      const match = /^\s*q\s*=\s*(.*?)\s*$/i.exec(param);
      if (!match) continue;
      const raw = match[1] ?? "";
      if (!QVALUE.test(raw)) {
        valid = false;
        break;
      }
      q = Number(raw);
    }
    if (!valid || q <= 0 || q <= bestQ) continue;
    bestQ = q;
    bestLocale = tag === "ko" || tag.startsWith("ko-") ? "ko" : "en";
  }
  return bestLocale;
}

/**
 * 로케일 없는 문서 주소의 첫 진입 이동 위치(경로와 질의). 이동할 필요가 없으면 null.
 * 스위치가 꺼졌거나, 첫 조각이 켜진 로케일·Next 내부 경로·정적 파일 이름이면 이동하지 않는다.
 * 마지막 조각에 점이 있는 주소는 정적 자산으로 본다.
 * 켜진 로케일 목록은 env 로 받는다. Worker 는 process.env 로 ENABLED_LOCALES 를 읽지 못해 진입 판정이 자기 env 를 넘긴다.
 */
export function entryRedirectLocation(
  url: URL,
  acceptLanguage: string | null | undefined,
  globalLaunch: boolean,
  env?: SwitchEnv,
): string | null {
  if (!globalLaunch) return null;
  const segments = url.pathname.split("/");
  const first = segments[1] ?? "";
  const last = segments[segments.length - 1] ?? "";
  if ((enabledLocales(env) as readonly string[]).includes(first)) return null;
  if (NON_LOCALE_FIRST_SEGMENTS.includes(first)) return null;
  // 다른 언어판이 없는 화면이라 옮기면 404 다.
  if (koreanOnlyPath(url.pathname)) return null;
  if (last.includes(".")) return null;
  // 한국어로 고른 접속은 이동하지 않고 접두어 없는 주소에서 그대로 그린다(next.config 의 기본 언어 rewrite).
  // 사이트맵·대표 주소가 접두어 없는 한국어 주소라서 /ko 로 보내면 검색 로봇이 대표 주소에서 307 을 받는다(2026-11-01 운영).
  const locale = pickEntryLocale(acceptLanguage);
  if (locale === "ko") return null;
  const rest = url.pathname === "/" ? "" : url.pathname;
  return `/${locale}${rest}${url.search}`;
}

export const ENTRY_REDIRECT_HEADERS: Readonly<Record<string, string>> = {
  Vary: "Accept-Language",
  "Cache-Control": "private, no-store",
};
