/**
 * 광고 열기 요청·상태 API 를 부르는 브라우저 쪽 함수다 (ADR-0037 2.6·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 상수·타입·`rememberFreshGrant`·`takeFreshGrant` 는 실제 값이고 fetch 함수 셋은 스텁이다. TASK-2 가 채운다.
 */

import type { AppLocale } from "@/i18n/config";
import type { AdRequestStatus } from "@/server/ad-unlock/store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export const AD_GRANT_CONFIRM_TIMEOUT_MS = 20_000;

export const AD_GRANT_POLL_INTERVAL_MS = 1_000;

export type PostAdRequestResult =
  | { kind: "created"; requestId: string }
  | { kind: "already_open" }
  | { kind: "server_failed" }
  | { kind: "network_failed" };

/** 스텁이다. 늘 `server_failed` 다. */
export async function postAdRequest(
  input: { product: PremiumProduct; subjectId: string; locale: AppLocale },
  fetchImpl?: typeof fetch,
): Promise<PostAdRequestResult> {
  void input;
  void fetchImpl;
  return { kind: "server_failed" };
}

/** 스텁이다. 늘 `server_failed` 다. */
export async function getAdRequestStatus(
  requestId: string,
  fetchImpl?: typeof fetch,
): Promise<AdRequestStatus | "network_failed" | "server_failed"> {
  void requestId;
  void fetchImpl;
  return "server_failed";
}

export type WaitResult = "granted" | "not_confirmed" | "offline";

/** 스텁이다. 늘 `not_confirmed` 다. */
export async function waitForGrant(
  requestId: string,
  deps?: {
    fetchImpl?: typeof fetch;
    sleep?: (ms: number) => Promise<void>;
    now?: () => number;
    timeoutMs?: number;
    intervalMs?: number;
  },
): Promise<WaitResult> {
  void requestId;
  void deps;
  return "not_confirmed";
}

export const FRESH_GRANT_KEY = "ad-unlock:fresh";

/** sessionStorage 에 둔다. 실패해도 던지지 않는다. */
export function rememberFreshGrant(entry: { product: PremiumProduct; subjectId: string }, storage?: Storage): void {
  try {
    (storage ?? window.sessionStorage).setItem(FRESH_GRANT_KEY, JSON.stringify(entry));
  } catch {
    // 사생활 보호 모드처럼 저장소를 못 쓰면 확정 이벤트 없이 상세 화면으로 간다.
  }
}

/** 꺼내며 지운다. 상품과 결과 ID 가 둘 다 맞을 때만 true 다. */
export function takeFreshGrant(product: PremiumProduct, subjectId: string, storage?: Storage): boolean {
  try {
    const store = storage ?? window.sessionStorage;
    const raw = store.getItem(FRESH_GRANT_KEY);
    if (raw === null) return false;
    store.removeItem(FRESH_GRANT_KEY);
    const entry: unknown = JSON.parse(raw);
    if (typeof entry !== "object" || entry === null) return false;
    const fields = entry as Record<string, unknown>;
    return fields.product === product && fields.subjectId === subjectId;
  } catch {
    return false;
  }
}
