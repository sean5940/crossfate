/**
 * 광고로 열기 요청 처리다 (ADR-0037 2.5·6절).
 *
 * `handleAdRequest` 의 순서는 형식이 값싼 것부터다. (1) content-type (2) 본문 꼴 (3) 모드 (4) 접근·존재
 * (5) 이미 열림 (6) 요청 발급. 415·400·409 는 저장소·구매 저장소·접근 판정을 부르기 전에 끝난다.
 * 쿠키는 `created` 응답에만 쓴다. `handleSsvCallback` 은 TASK-1 이 채울 스텁이다.
 */

import { isLocaleEnabled } from "@/i18n/config";
import { store } from "@/lib/db";
import { targetExists } from "@/lib/payment/confirm";
import { getReportAccess } from "@/server/open-step/report-access";
import { isPremiumProduct } from "@/server/purchases/purchase-rules";
import { getPurchaseStore, type PremiumProduct, type PurchaseStore } from "@/server/purchases/purchase-store";
import { systemClock, type Clock } from "@/server/time";

import { getMonetizationConfig, type MonetizationConfig } from "./mode";
import { hasSettledPurchase } from "./slot";
import { createFetchSsvKeySource, type SsvKeySource } from "./ssv";
import {
  AD_REQUEST_RETENTION_HOURS,
  getAdUnlockStore,
  type AdLocale,
  type AdRequestStatus,
  type AdUnlockStore,
} from "./store";
import { HEX32_PATTERN, adUnlockCookieString, newAdRequestId, newAdUnlockToken, readAdUnlockToken } from "./token";

export const AD_REQUESTS_ENDPOINT = "/api/ad-unlock/requests";
export const AD_SSV_ENDPOINT = "/api/ad-unlock/ssv";

export type AdRequestErrorCode =
  | "invalid_input"
  | "unsupported_media_type"
  | "ad_mode_off"
  | "forbidden"
  | "not_found"
  | "store_failed";

export type AdRequestResponse =
  | { status: "created"; requestId: string }
  | { status: "already_open" }
  | { status: "error"; code: AdRequestErrorCode };

export type AdRequestStatusResponse =
  | { status: AdRequestStatus }
  | { status: "error"; code: "invalid_input" | "store_failed" };

export type SsvResponse =
  | { status: "granted" | "ignored" }
  | { status: "error"; code: "invalid_input" | "bad_signature" | "store_failed" };

export interface AdUnlockDeps {
  store: AdUnlockStore;
  purchases: PurchaseStore;
  clock: Clock;
  config: MonetizationConfig;
  access: { canView(product: PremiumProduct, subjectId: string, request: Request): Promise<boolean> };
  subjectExists(product: PremiumProduct, subjectId: string): Promise<boolean>;
  keys: SsvKeySource;
  newRequestId(): string;
  newToken(): string;
  newGrantId(): string;
}

/** 결과·궁합 ID 로 받는 문자 집합이다. 옛 ID 길이를 좁히지 않는다. */
const SUBJECT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

const MS_PER_HOUR = 3_600_000;

type AdRequestHandled = {
  body: AdRequestResponse;
  status: 200 | 400 | 403 | 404 | 409 | 415 | 500;
  setCookie: string | null;
};

const requestFailure = (status: 400 | 403 | 404 | 409 | 415 | 500, code: AdRequestErrorCode): AdRequestHandled => ({
  body: { status: "error", code },
  status,
  setCookie: null,
});

/** 본문의 product·subjectId·locale 만 읽는다. 하나라도 틀리면 null 이다. */
function parseAdRequest(body: unknown): { product: PremiumProduct; subjectId: string; locale: AdLocale } | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const { product, subjectId, locale } = body as Record<string, unknown>;
  if (!isPremiumProduct(product)) return null;
  if (typeof locale !== "string" || !isLocaleEnabled(locale)) return null;
  if (typeof subjectId !== "string" || !SUBJECT_ID_PATTERN.test(subjectId)) return null;
  return { product, subjectId, locale };
}

export async function handleAdRequest(request: Request, deps: Partial<AdUnlockDeps> = {}): Promise<AdRequestHandled> {
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") return requestFailure(415, "unsupported_media_type");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return requestFailure(400, "invalid_input");
  }
  const parsed = parseAdRequest(body);
  if (parsed === null) return requestFailure(400, "invalid_input");

  const config = deps.config ?? getMonetizationConfig();
  if (config.mode !== "ad") return requestFailure(409, "ad_mode_off");

  const { product, subjectId, locale } = parsed;
  try {
    const access = deps.access ?? getReportAccess();
    if (!(await access.canView(product, subjectId, request))) return requestFailure(403, "forbidden");
    const subjectExists = deps.subjectExists ?? ((p, id) => targetExists(store(), p, id));
    if (!(await subjectExists(product, subjectId))) return requestFailure(404, "not_found");

    const adStore = deps.store ?? getAdUnlockStore();
    const clock = deps.clock ?? systemClock;
    const now = clock.now();
    const cookieToken = readAdUnlockToken(request.headers.get("cookie"));

    const purchases = deps.purchases ?? getPurchaseStore();
    const alreadyOpen =
      hasSettledPurchase(await purchases.findBySubject(product, subjectId)) ||
      (cookieToken !== null && (await adStore.findActiveUnlock(cookieToken, product, subjectId, now)) !== null);
    if (alreadyOpen) return { body: { status: "already_open" }, status: 200, setCookie: null };

    const token = cookieToken ?? (deps.newToken ?? newAdUnlockToken)();
    const requestId = (deps.newRequestId ?? newAdRequestId)();
    await adStore.createRequest({ requestId, token, product, subjectId, locale, createdAt: now });
    await purgeExpiredRequests(adStore, now);
    return {
      body: { status: "created", requestId },
      status: 200,
      setCookie: adUnlockCookieString(token, new URL(request.url).protocol === "https:"),
    };
  } catch {
    return requestFailure(500, "store_failed");
  }
}

/** 보관 기간이 지난 요청 행을 지운다. 실패해도 발급 응답은 그대로 두고 로그 한 줄만 남긴다. */
async function purgeExpiredRequests(adStore: AdUnlockStore, now: Date): Promise<void> {
  try {
    await adStore.purgeRequestsCreatedBefore(new Date(now.getTime() - AD_REQUEST_RETENTION_HOURS * MS_PER_HOUR));
  } catch (error) {
    console.warn("ad-unlock: 보관 기간이 지난 요청 기록을 지우지 못했습니다", error);
  }
}

export async function handleAdRequestStatus(
  request: Request,
  requestId: string,
  deps: Partial<AdUnlockDeps> = {},
): Promise<{ body: AdRequestStatusResponse; status: 200 | 400 | 500 }> {
  if (!HEX32_PATTERN.test(requestId)) return { body: { status: "error", code: "invalid_input" }, status: 400 };

  const token = readAdUnlockToken(request.headers.get("cookie"));
  if (token === null) return { body: { status: "not_found" }, status: 200 };

  try {
    const adStore = deps.store ?? getAdUnlockStore();
    const clock = deps.clock ?? systemClock;
    return { body: { status: await adStore.requestStatus(requestId, token, clock.now()) }, status: 200 };
  } catch {
    return { body: { status: "error", code: "store_failed" }, status: 500 };
  }
}

/** 스텁이다. TASK-1 이 서명 확인과 확정을 채운다. */
export async function handleSsvCallback(
  request: Request,
  deps: Partial<AdUnlockDeps> = {},
): Promise<{ body: SsvResponse; status: 200 | 400 | 403 | 500 }> {
  void request;
  void deps;
  return { body: { status: "error", code: "store_failed" }, status: 500 };
}

/** JSON 본문에 Cache-Control no-store 와 Set-Cookie 를 단다. */
export function jsonNoStore(result: { body: unknown; status: number; setCookie?: string | null }): Response {
  const headers = new Headers({ "cache-control": "no-store", "content-type": "application/json" });
  if (result.setCookie !== undefined && result.setCookie !== null) headers.append("set-cookie", result.setCookie);
  return new Response(JSON.stringify(result.body), { status: result.status, headers });
}
