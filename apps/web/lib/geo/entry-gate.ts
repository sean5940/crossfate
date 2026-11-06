/**
 * Worker 진입점이 요청마다 거치는 순서: 막는 나라 -> 나라 헤더 -> 첫 진입 이동.
 *
 * worker.ts 는 tsconfig 밖이라 시험이 닿지 못한다. 순서를 이 함수로 빼서 시험과 Worker 가
 * 같은 코드를 부르게 한다. Worker 진입점이 쓰므로 `@/` 별칭 없이 상대 경로로만 가져온다.
 */
import { EnabledLocalesError, isGlobalLaunchEnabled, type SwitchEnv } from "../../i18n/config";
import { ENTRY_REDIRECT_HEADERS, entryRedirectLocation } from "../../i18n/entry-locale";
import { ACCESS_COUNTRY_HEADER, withAccessCountryHeader, type AccessCountryEnv } from "./access-country";
import {
  ACCESS_COUNTRY_RELAY_HEADER,
  readAccessCountryRelay,
  signAccessCountryRelay,
  type AccessCountryRelayEnv,
} from "./access-country-relay";
import { blockedResponse, isBlockedCountry } from "./blocked";

export interface EntryGateEnv extends AccessCountryEnv, AccessCountryRelayEnv {
  ENABLED_LOCALES?: string;
  GLOBAL_LAUNCH?: string;
  GLOBAL_SALES?: string;
}

export type EntryDecision =
  | { kind: "respond"; response: Response }
  | { kind: "forward"; request: Request };

/** 페이지 이동이 아닌 요청(RSC 조각·서버 액션·프리패치)을 가르는 머리. */
const NON_DOCUMENT_HEADERS = ["rsc", "next-action", "next-router-prefetch", "next-router-state-tree"];

function isDocumentRequest(request: Request): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  return NON_DOCUMENT_HEADERS.every((name) => !request.headers.has(name));
}

/**
 * 요청 처리 중에는 틀린 값을 던지지 않고 꺼짐으로 읽는다(ADR-0014 2절).
 * 빌드 검사는 빌드 셸 값만 거르므로 Worker 대시보드의 ENABLED_LOCALES 오타가 모든 문서 요청을 500 으로 만들지 않게 한다.
 */
function launchSwitchOn(env: SwitchEnv): boolean {
  try {
    return isGlobalLaunchEnabled(env);
  } catch (error) {
    if (error instanceof EnabledLocalesError) return false;
    throw error;
  }
}

export function decideEntry(
  request: Request,
  cfCountry: string | undefined,
  env: EntryGateEnv,
): EntryDecision {
  if (isBlockedCountry(cfCountry)) return { kind: "respond", response: blockedResponse() };

  // Next 로 넘기는 요청에는 접속 나라 헤더를 늘 다시 써서 손님이 보낸 값을 버린다.
  const forwarded = withAccessCountryHeader(request, cfCountry, env);
  // Worker 는 process.env 로 vars 를 읽지 못해 판정에 쓰는 세 칸을 env 에서 뽑아 넘긴다.
  const switchEnv = {
    ENABLED_LOCALES: env.ENABLED_LOCALES,
    GLOBAL_LAUNCH: env.GLOBAL_LAUNCH,
    GLOBAL_SALES: env.GLOBAL_SALES,
  };
  if (launchSwitchOn(switchEnv) && isDocumentRequest(request)) {
    const location = entryRedirectLocation(new URL(request.url), request.headers.get("accept-language"), true, switchEnv);
    if (location !== null) {
      const headers = new Headers(ENTRY_REDIRECT_HEADERS);
      headers.set("Location", new URL(location, request.url).toString());
      return { kind: "respond", response: new Response(null, { status: 307, headers }) };
    }
  }
  return { kind: "forward", request: forwarded };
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
  return { kind: "forward", request: new Request(decision.request, { headers }) };
}
