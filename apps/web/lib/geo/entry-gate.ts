/**
 * Worker 진입점이 요청마다 거치는 순서: 막는 나라 -> https 이동 -> 나라 헤더 -> 언어 판정(이동·고른 언어 쿠키·측정 신호).
 *
 * worker.ts 는 tsconfig 밖이라 시험이 닿지 못한다. 순서를 이 함수로 빼서 시험과 Worker 가
 * 같은 코드를 부르게 한다. Worker 진입점이 쓰므로 `@/` 별칭 없이 상대 경로로만 가져온다.
 */
import { EnabledLocalesError, isGlobalLaunchEnabled, type SwitchEnv } from "../../i18n/config";
import {
  classifyRequest,
  openLocales,
  resolveLocaleRoute,
  type LocaleSignal,
  type OperatorLocale,
} from "../../i18n/locale-route";
import { isContentCrawler } from "../../server/landing/decide";
import { moveToHttps } from "../hostPolicy";
import { ACCESS_COUNTRY_HEADER, withAccessCountryHeader, type AccessCountryEnv } from "./access-country";
import {
  ACCESS_COUNTRY_RELAY_HEADER,
  readAccessCountryRelay,
  signAccessCountryRelay,
  type AccessCountryRelayEnv,
} from "./access-country-relay";
import { blockedResponse, isBlockedCountry } from "./blocked";
import { injectLocaleSignalMeta } from "./locale-signal-meta";

export interface EntryGateEnv extends AccessCountryEnv, AccessCountryRelayEnv {
  ENABLED_LOCALES?: string;
  GLOBAL_LAUNCH?: string;
  GLOBAL_SALES?: string;
}

export type EntryDecision =
  | { kind: "respond"; response: Response }
  | {
      kind: "forward";
      request: Request;
      /** Next 응답에 더할 고른 언어 쿠키 한 줄. `withLocaleOutcome` 이 붙인다. */
      setCookie?: string;
      /** Next 응답의 HTML 에 실을 언어 신호. */
      signal?: LocaleSignal;
    };

/** Next 라우터가 화면 조각을 받을 때(RSC·프리패치) 붙이는 머리. */
const ROUTER_HEADERS = ["rsc", "next-router-prefetch", "next-router-state-tree"];

/** 화면을 읽는 요청만 언어를 판정한다. 서버 액션과 GET·HEAD 밖 요청은 그대로 넘긴다. */
function readsPage(request: Request): boolean {
  return (request.method === "GET" || request.method === "HEAD") && !request.headers.has("next-action");
}

/**
 * 이동을 정할 브라우저 언어다. 로봇은 언어를 밝혀도 적힌 주소를 그대로 읽어야 색인과 미리보기가 맞는다(ADR-0086).
 * `*` 하나는 아무 언어나 좋다는 뜻이라 밝히지 않은 것으로 본다.
 */
function languageHintOf(request: Request): string | null {
  if (isContentCrawler(request)) return null;
  const value = request.headers.get("accept-language");
  return value?.trim() === "*" ? null : value;
}

/**
 * 요청 처리 중에는 틀린 값을 던지지 않고 꺼짐으로 읽는다(ADR-0014 2절).
 * 빌드 검사는 빌드 셸 값만 거르므로 Worker 대시보드의 ENABLED_LOCALES 오타가 모든 문서 요청을 500 으로 만들지 않게 한다.
 */
function readSwitches(env: SwitchEnv): { globalLaunch: boolean; open: readonly OperatorLocale[] } {
  try {
    return { globalLaunch: isGlobalLaunchEnabled(env), open: openLocales(env) };
  } catch (error) {
    if (error instanceof EnabledLocalesError) return { globalLaunch: false, open: [] };
    throw error;
  }
}

/** `testOnly` 는 시험만 넘긴다. `ignorePref` 를 켜면 고른 언어 쿠키를 무시해 무시 신호를 볼 수 있다(ADR-0074 2.5). */
export function decideEntry(
  request: Request,
  cfCountry: string | undefined,
  env: EntryGateEnv,
  testOnly?: { ignorePref?: boolean },
): EntryDecision {
  if (isBlockedCountry(cfCountry)) return { kind: "respond", response: blockedResponse() };

  const secure = moveToHttps(request);
  if (secure) return { kind: "respond", response: secure };

  // Next 로 넘기는 요청에는 접속 나라 헤더를 늘 다시 써서 손님이 보낸 값을 버린다.
  const forwarded = withAccessCountryHeader(request, cfCountry, env);
  // Worker 는 process.env 로 vars 를 읽지 못해 판정에 쓰는 세 칸을 env 에서 뽑아 넘긴다.
  const switchEnv = {
    ENABLED_LOCALES: env.ENABLED_LOCALES,
    GLOBAL_LAUNCH: env.GLOBAL_LAUNCH,
    GLOBAL_SALES: env.GLOBAL_SALES,
  };
  if (!readsPage(request)) return { kind: "forward", request: forwarded };

  const url = new URL(request.url);
  const route = resolveLocaleRoute({
    ...readSwitches(switchEnv),
    url,
    acceptLanguage: languageHintOf(request),
    cookieHeader: request.headers.get("cookie"),
    requestKind: classifyRequest(request.headers, url),
    secure: url.protocol === "https:",
    ignorePref: testOnly?.ignorePref,
  });
  if (route.kind === "redirect") {
    // 뿌리 밖 주소의 화면 조각 요청은 이동시키지 않는다. 뿌리는 문서 요청과 같은 곳으로 보내 언어가 흔들리지 않게 한다.
    if (url.pathname !== "/" && ROUTER_HEADERS.some((name) => request.headers.has(name))) {
      return { kind: "forward", request: forwarded };
    }
    const headers = new Headers(route.headers);
    headers.set("Location", new URL(route.location, url).toString());
    return { kind: "respond", response: new Response(null, { status: route.status, headers }) };
  }
  return {
    kind: "forward",
    request: forwarded,
    ...(route.setCookie !== null && { setCookie: route.setCookie }),
    ...(route.signal !== null && { signal: route.signal }),
  };
}

/** 넘긴 요청의 Next 응답에 고른 언어 쿠키와 언어 신호를 더한다. 진입점이 바로 답했거나 더할 것이 없으면 받은 응답 그대로다. */
export function withLocaleOutcome(response: Response, decision: EntryDecision): Response {
  if (decision.kind === "respond") return response;
  const signaled = injectLocaleSignalMeta(response, decision.signal ?? null);
  if (decision.setCookie === undefined) return signaled;
  // Next 나 fetch 가 준 응답은 머리를 못 고칠 수 있어 새 응답으로 감싼다.
  const result = new Response(signaled.body, signaled);
  result.headers.append("Set-Cookie", decision.setCookie);
  return result;
}

/**
 * Worker 진입점이 부르는 순서다. `decideEntry` 앞뒤로 접속 나라 서명을 읽고 붙인다(`access-country-relay.ts`).
 *
 * 1. 서명이 맞는 나라 머리가 있으면 Next 의 내부 요청(서버 액션 redirect 뒤 렌더)이다. 그 나라를 이 요청의 나라로 쓴다.
 * 2. 없으면 이 요청의 `cf.country`(와 시험 나라 머리)로 지금처럼 정한다.
 * 3. Next 로 넘기는 요청에는 정한 나라의 새 서명을 붙인다. 손님이 보낸 서명 머리는 늘 지운다.
 * 열쇠(`OWNER_SECRET`)가 없으면 1·3 을 건너뛰어 `decideEntry` 와 같다.
 */
export async function decideEntryWithRelay(
  request: Request,
  cfCountry: string | undefined,
  env: EntryGateEnv,
  nowMs: number = Date.now(),
): Promise<EntryDecision> {
  const secret = env.OWNER_SECRET;
  const relayed = secret
    ? await readAccessCountryRelay(request.headers.get(ACCESS_COUNTRY_RELAY_HEADER), secret, nowMs)
    : null;
  const decision = decideEntry(request, relayed ? (relayed.country ?? undefined) : cfCountry, env);
  if (decision.kind !== "forward") return decision;

  const headers = new Headers(decision.request.headers);
  headers.delete(ACCESS_COUNTRY_RELAY_HEADER);
  if (secret) {
    headers.set(
      ACCESS_COUNTRY_RELAY_HEADER,
      await signAccessCountryRelay(headers.get(ACCESS_COUNTRY_HEADER), secret, nowMs),
    );
  }
  return { ...decision, request: new Request(decision.request, { headers }) };
}
