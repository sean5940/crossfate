/**
 * 광고 열기 요청·상태 API 를 부르는 브라우저 쪽 함수다 (ADR-0037 2.6·6절). 클라이언트 컴포넌트에서만 쓴다.
 *
 * 요청 발급·상태 조회·확인 대기와 열림 표시(`rememberFreshGrant`·`takeFreshGrant`)를 둔다.
 */

import type { CopyLocale } from "@/i18n/config";
import type { AdRequestStatus } from "@/server/ad-unlock/store";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export const AD_GRANT_CONFIRM_TIMEOUT_MS = 20_000;

export const AD_GRANT_POLL_INTERVAL_MS = 1_000;

export type PostAdRequestResult =
  | { kind: "created"; requestId: string }
  | { kind: "already_open" }
  | { kind: "server_failed" }
  | { kind: "network_failed" };

/** 서버 저장소 모듈(`handlers.ts`)을 클라이언트 번들로 끌고 오지 않으려고 같은 문자열을 따로 둔다. 단위 시험이 두 값을 견준다. */
const AD_REQUESTS_PATH = "/api/ad-unlock/requests";

const AD_REQUEST_STATUSES: readonly string[] = ["pending", "granted", "expired", "not_found"];

/** `fetchImpl` 이 없으면 부를 때마다 전역 `fetch` 를 읽는다. 시험이 전역 `fetch` 를 바꿔 끼워도 따라가게 하려는 것이다. */
function callFetch(fetchImpl: typeof fetch | undefined, input: string, init: RequestInit): Promise<Response> {
  return (fetchImpl ?? globalThis.fetch)(input, init);
}

/** 응답 본문이 JSON 객체가 아니면 null 이다. */
async function readJsonObject(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await response.json();
    return typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function postAdRequest(
  input: { product: PremiumProduct; subjectId: string; locale: CopyLocale },
  fetchImpl?: typeof fetch,
): Promise<PostAdRequestResult> {
  let response: Response;
  try {
    response = await callFetch(fetchImpl, AD_REQUESTS_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: input.product, subjectId: input.subjectId, locale: input.locale }),
    });
  } catch {
    return { kind: "network_failed" };
  }
  const body = await readJsonObject(response);
  if (body?.status === "created" && typeof body.requestId === "string") return { kind: "created", requestId: body.requestId };
  if (body?.status === "already_open") return { kind: "already_open" };
  return { kind: "server_failed" };
}

export async function getAdRequestStatus(
  requestId: string,
  fetchImpl?: typeof fetch,
): Promise<AdRequestStatus | "network_failed" | "server_failed"> {
  let response: Response;
  try {
    response = await callFetch(fetchImpl, `${AD_REQUESTS_PATH}/${encodeURIComponent(requestId)}`, { cache: "no-store" });
  } catch {
    return "network_failed";
  }
  const body = await readJsonObject(response);
  const status = body?.status;
  return typeof status === "string" && AD_REQUEST_STATUSES.includes(status) ? (status as AdRequestStatus) : "server_failed";
}

export type WaitResult = "granted" | "not_confirmed" | "offline";

/** 연결이 연속으로 이만큼 끊기면 확인을 포기하고 연결 끊김으로 본다. */
const MAX_CONSECUTIVE_NETWORK_FAILURES = 3;

/**
 * 서버가 시청을 확인할 때까지 간격마다 요청 상태를 묻는다.
 * 먼저 묻고 그다음 시한을 보므로 시한이 된 시각에도 마지막으로 한 번 묻는다.
 */
export async function waitForGrant(
  requestId: string,
  deps: {
    fetchImpl?: typeof fetch;
    sleep?: (ms: number) => Promise<void>;
    now?: () => number;
    timeoutMs?: number;
    intervalMs?: number;
  } = {},
): Promise<WaitResult> {
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const now = deps.now ?? (() => Date.now());
  const timeoutMs = deps.timeoutMs ?? AD_GRANT_CONFIRM_TIMEOUT_MS;
  const intervalMs = deps.intervalMs ?? AD_GRANT_POLL_INTERVAL_MS;
  const startedAt = now();
  let networkFailures = 0;

  for (;;) {
    const status = await getAdRequestStatus(requestId, deps.fetchImpl);
    if (status === "granted") return "granted";
    if (status === "expired" || status === "not_found") return "not_confirmed";
    networkFailures = status === "network_failed" ? networkFailures + 1 : 0;
    if (networkFailures >= MAX_CONSECUTIVE_NETWORK_FAILURES) return "offline";
    if (now() - startedAt >= timeoutMs) return "not_confirmed";
    await sleep(intervalMs);
  }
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
