// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { GET as getRequestStatusRoute } from "@/app/api/ad-unlock/requests/[requestId]/route";
import { POST as postRequestRoute } from "@/app/api/ad-unlock/requests/route";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import { handleAdRequest, handleAdRequestStatus, jsonNoStore, type AdUnlockDeps } from "../handlers";
import {
  AD_REWARDED_UNIT_PATH_ENV,
  AD_UNIT_PATH_PATTERN,
  MONETIZATION_MODE_ENV,
  monetizationConfig,
} from "../mode";
import { createMemoryAdUnlockStore } from "../memory-store";
import { AD_UNLOCK_REOPEN_DAYS, hasSettledPurchase, resolveMonetizationSlot, unlockExpiresAt } from "../slot";
import {
  AD_REQUEST_GRANT_WINDOW_MINUTES,
  AD_REQUEST_RETENTION_HOURS,
  AD_REWARD_COUNT_COLUMNS,
  AD_REWARD_COUNT_RETENTION_DAYS,
  type AdUnlockRecord,
  type AdUnlockRequestRow,
} from "../store";
import {
  AD_UNLOCK_COOKIE,
  AD_UNLOCK_COOKIE_MAX_AGE_S,
  HEX32_PATTERN,
  adUnlockCookieString,
  newAdRequestId,
  newAdUnlockToken,
  readAdUnlockToken,
} from "../token";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const UNIT_PATH = "/1234567/crossfate_test_rewarded";
const TOKEN = "0123456789abcdef0123456789abcdef";
const REQUEST_ID = "fedcba9876543210fedcba9876543210";
const NOW = new Date("2026-12-01T03:00:00.000Z");
const MINUTE_MS = 60_000;

const minutesBefore = (at: Date, minutes: number): Date => new Date(at.getTime() - minutes * MINUTE_MS);

const adConfig = monetizationConfig({ [MONETIZATION_MODE_ENV]: "ad", [AD_REWARDED_UNIT_PATH_ENV]: UNIT_PATH });
const payConfig = monetizationConfig({});

function unlockRecord(overrides: Partial<AdUnlockRecord> = {}): AdUnlockRecord {
  return {
    token: TOKEN,
    product: "luck-deep",
    subjectId: "abcd1234",
    unlockedAt: NOW,
    expiresAt: unlockExpiresAt(NOW),
    ...overrides,
  };
}

function newRequest(overrides: Partial<Parameters<ReturnType<typeof createMemoryAdUnlockStore>["createRequest"]>[0]> = {}) {
  return {
    requestId: REQUEST_ID,
    token: TOKEN,
    product: "luck-deep" as const,
    subjectId: "abcd1234",
    locale: "ko" as const,
    createdAt: NOW,
    ...overrides,
  };
}

describe("모드 스위치", () => {
  it("monetization config defaults to pay", () => {
    expect(monetizationConfig({})).toEqual({ mode: "pay", unitPath: null });
    expect(monetizationConfig({ [MONETIZATION_MODE_ENV]: "pay", [AD_REWARDED_UNIT_PATH_ENV]: UNIT_PATH })).toEqual({
      mode: "pay",
      unitPath: null,
    });
    expect(monetizationConfig({ [MONETIZATION_MODE_ENV]: "ad" })).toEqual({ mode: "pay", unitPath: null });
    expect(monetizationConfig({ [MONETIZATION_MODE_ENV]: "ad", [AD_REWARDED_UNIT_PATH_ENV]: "crossfate_rewarded" })).toEqual({
      mode: "pay",
      unitPath: null,
    });
    expect(monetizationConfig({ [MONETIZATION_MODE_ENV]: "AD", [AD_REWARDED_UNIT_PATH_ENV]: UNIT_PATH })).toEqual({
      mode: "pay",
      unitPath: null,
    });
  });

  it("스위치가 ad 이고 단위 경로 꼴이 맞으면 광고 모드로 읽는다", () => {
    expect(adConfig).toEqual({ mode: "ad", unitPath: UNIT_PATH });
    expect(AD_UNIT_PATH_PATTERN.test("/1234567/a/b.c-d_e")).toBe(true);
    expect(AD_UNIT_PATH_PATTERN.test("/1234567")).toBe(false);
  });
});

describe("화면 갈래 판정", () => {
  const settled = purchaseRecord();
  const refunded = purchaseRecord({ refundedAt: new Date("2026-11-03T00:00:00.000Z") });
  const unsettled = purchaseRecord({ paymentConfirmedAt: null });
  const active = unlockRecord();

  it("확정 구매가 있으면 광고 모드이고 유효한 열기 기록이 있어도 지금 그대로다", () => {
    expect(resolveMonetizationSlot({ config: adConfig, purchase: settled, unlock: active, now: NOW })).toEqual({ kind: "unchanged" });
    expect(hasSettledPurchase(settled)).toBe(true);
  });

  it("환불된 구매나 결제 확인 전 구매는 확정 구매로 세지 않아 광고 모드에서 광고 열기를 제안한다", () => {
    expect(hasSettledPurchase(refunded)).toBe(false);
    expect(hasSettledPurchase(unsettled)).toBe(false);
    expect(hasSettledPurchase(null)).toBe(false);
    expect(resolveMonetizationSlot({ config: adConfig, purchase: refunded, unlock: null, now: NOW })).toEqual({
      kind: "ad_offer",
      unitPath: UNIT_PATH,
    });
  });

  it("유효한 열기 기록이 있으면 결제 모드에서도 열림으로 판정한다", () => {
    expect(resolveMonetizationSlot({ config: payConfig, purchase: null, unlock: active, now: NOW })).toEqual({
      kind: "ad_unlocked",
      expiresAt: active.expiresAt,
    });
  });

  it("열기 기록이 만료 시각과 같은 순간부터는 유효하지 않아 결제 모드는 지금 그대로이고 광고 모드는 광고 열기를 제안한다", () => {
    const atExpiry = active.expiresAt;
    const justBefore = new Date(active.expiresAt.getTime() - 1);
    expect(resolveMonetizationSlot({ config: payConfig, purchase: null, unlock: active, now: justBefore }).kind).toBe("ad_unlocked");
    expect(resolveMonetizationSlot({ config: payConfig, purchase: null, unlock: active, now: atExpiry })).toEqual({ kind: "unchanged" });
    expect(resolveMonetizationSlot({ config: adConfig, purchase: null, unlock: active, now: atExpiry })).toEqual({
      kind: "ad_offer",
      unitPath: UNIT_PATH,
    });
  });

  it("기록이 없는 결제 모드는 지금 그대로이고 기록이 없는 광고 모드는 광고 열기를 제안한다", () => {
    expect(resolveMonetizationSlot({ config: payConfig, purchase: null, unlock: null, now: NOW })).toEqual({ kind: "unchanged" });
    expect(resolveMonetizationSlot({ config: adConfig, purchase: null, unlock: null, now: NOW })).toEqual({
      kind: "ad_offer",
      unitPath: UNIT_PATH,
    });
  });

  it("열기 만료는 연 시각에서 30일(24시간 단위) 뒤다", () => {
    expect(AD_UNLOCK_REOPEN_DAYS).toBe(30);
    expect(unlockExpiresAt(new Date("2026-12-01T03:00:00.000Z")).toISOString()).toBe("2026-12-31T03:00:00.000Z");
  });
});

describe("토큰과 쿠키", () => {
  it("토큰과 요청 ID 는 소문자 hex 32자이고 매번 다르다", () => {
    const token = newAdUnlockToken();
    const requestId = newAdRequestId();
    expect(HEX32_PATTERN.test(token)).toBe(true);
    expect(HEX32_PATTERN.test(requestId)).toBe(true);
    expect(newAdUnlockToken()).not.toBe(token);
  });

  it("Cookie 헤더에서 32자 소문자 hex 값만 토큰으로 읽는다", () => {
    expect(readAdUnlockToken(null)).toBeNull();
    expect(readAdUnlockToken(`a=1; ${AD_UNLOCK_COOKIE}=${TOKEN}; b=2`)).toBe(TOKEN);
    expect(readAdUnlockToken(`${AD_UNLOCK_COOKIE}=${TOKEN.toUpperCase()}`)).toBeNull();
    expect(readAdUnlockToken(`${AD_UNLOCK_COOKIE}=${TOKEN}0`)).toBeNull();
    expect(readAdUnlockToken("other=1")).toBeNull();
  });

  it("https 요청에만 Secure 를 붙인 30일 HttpOnly 쿠키 문자열을 낸다", () => {
    expect(AD_UNLOCK_COOKIE_MAX_AGE_S).toBe(2_592_000);
    expect(adUnlockCookieString(TOKEN, false)).toBe(`ad_unlock_token=${TOKEN}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax`);
    expect(adUnlockCookieString(TOKEN, true)).toBe(`ad_unlock_token=${TOKEN}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax; Secure`);
  });
});

describe("저장소 상수", () => {
  it("확정 창·보관 기간·건수 표 칸이 ADR 원문 값과 같다", () => {
    expect(AD_REQUEST_GRANT_WINDOW_MINUTES).toBe(60);
    expect(AD_REQUEST_RETENTION_HOURS).toBe(24);
    expect(AD_REWARD_COUNT_RETENTION_DAYS).toBe(240);
    expect(AD_REWARD_COUNT_COLUMNS).toEqual(["kst_day", "product", "locale", "reward_count"]);
  });
});

describe("메모리 저장소 grant", () => {
  async function storeWithRequest(createdAt: Date = NOW) {
    const store = createMemoryAdUnlockStore();
    await store.createRequest(newRequest({ createdAt }));
    return store;
  }

  it("처음 확정하면 granted 이고 열기 행 하나와 그날 건수 행 하나가 생긴다", async () => {
    const store = await storeWithRequest();
    const result = await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW });
    expect(result).toBe("granted");
    expect(await store.listUnlockRows()).toEqual([unlockRecord()]);
    expect(await store.listRewardCounts()).toEqual([{ kstDay: "2026-12-01", product: "luck-deep", locale: "ko", count: 1 }]);
    const [row] = await store.listRequestRows();
    expect(row?.transactionId).toBe("tx-1");
    expect(row?.grantedAt?.toISOString()).toBe(NOW.toISOString());
  });

  it("같은 요청을 다시 확정하면 duplicate 이고 열기 행·건수 행은 늘지 않는다", async () => {
    const store = await storeWithRequest();
    await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW });
    const again = await store.grant({ requestId: REQUEST_ID, transactionId: "tx-2", grantId: "g-2", now: NOW });
    expect(again).toBe("duplicate");
    expect(await store.listUnlockRows()).toHaveLength(1);
    expect((await store.listRewardCounts())[0]?.count).toBe(1);
  });

  it("같은 transactionId 를 다른 요청에 쓰면 duplicate 이고 그 요청은 확정되지 않는다", async () => {
    const store = await storeWithRequest();
    const otherId = "0000000000000000000000000000000a";
    await store.createRequest(newRequest({ requestId: otherId, subjectId: "efgh5678" }));
    await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW });
    const result = await store.grant({ requestId: otherId, transactionId: "tx-1", grantId: "g-2", now: NOW });
    expect(result).toBe("duplicate");
    expect(await store.requestStatus(otherId, TOKEN, NOW)).toBe("pending");
    expect(await store.listUnlockRows()).toHaveLength(1);
  });

  it("만든 지 정확히 60분이면 확정되고 61분이면 expired_request 이며 아무 행도 늘지 않는다", async () => {
    const onEdge = await storeWithRequest(minutesBefore(NOW, 60));
    expect(await onEdge.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW })).toBe("granted");

    const late = await storeWithRequest(minutesBefore(NOW, 61));
    expect(await late.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW })).toBe("expired_request");
    expect(await late.listUnlockRows()).toEqual([]);
    expect(await late.listRewardCounts()).toEqual([]);
  });

  it("없는 요청 ID 는 unknown_request 이고 아무 행도 늘지 않는다", async () => {
    const store = createMemoryAdUnlockStore();
    expect(await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW })).toBe("unknown_request");
    expect(await store.listUnlockRows()).toEqual([]);
    expect(await store.listRewardCounts()).toEqual([]);
  });

  it("같은 브라우저가 같은 결과를 다시 확정하면 열기 행은 하나로 두고 만료를 새로 쓰며 건수는 둘이 된다", async () => {
    const store = await storeWithRequest();
    const second = "0000000000000000000000000000000b";
    await store.createRequest(newRequest({ requestId: second, createdAt: new Date(NOW.getTime() + 10 * MINUTE_MS) }));
    await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW });
    const later = new Date(NOW.getTime() + 20 * MINUTE_MS);
    await store.grant({ requestId: second, transactionId: "tx-2", grantId: "g-2", now: later });
    expect(await store.listUnlockRows()).toEqual([unlockRecord({ unlockedAt: later, expiresAt: unlockExpiresAt(later) })]);
    expect((await store.listRewardCounts())[0]?.count).toBe(2);
  });

  it("한국 날짜가 바뀌는 순간 전후의 확정은 서로 다른 날짜의 건수 행으로 센다", async () => {
    const store = createMemoryAdUnlockStore();
    const beforeMidnight = new Date("2026-12-01T14:59:59.000Z");
    const afterMidnight = new Date("2026-12-01T15:00:00.000Z");
    await store.createRequest(newRequest({ createdAt: beforeMidnight }));
    await store.createRequest(newRequest({ requestId: "0000000000000000000000000000000c", createdAt: beforeMidnight }));
    await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: beforeMidnight });
    await store.grant({ requestId: "0000000000000000000000000000000c", transactionId: "tx-2", grantId: "g-2", now: afterMidnight });
    expect((await store.listRewardCounts()).map((row) => row.kstDay)).toEqual(["2026-12-01", "2026-12-02"]);
  });
});

describe("메모리 저장소 조회·정리", () => {
  it("요청 상태는 토큰이 다르거나 없는 ID 면 not_found, 확정 전 60분 안은 pending, 60분을 넘으면 expired, 확정 뒤는 granted 다", async () => {
    const store = createMemoryAdUnlockStore();
    await store.createRequest(newRequest());
    expect(await store.requestStatus(REQUEST_ID, "f".repeat(32), NOW)).toBe("not_found");
    expect(await store.requestStatus("0".repeat(32), TOKEN, NOW)).toBe("not_found");
    expect(await store.requestStatus(REQUEST_ID, TOKEN, new Date(NOW.getTime() + 60 * MINUTE_MS))).toBe("pending");
    expect(await store.requestStatus(REQUEST_ID, TOKEN, new Date(NOW.getTime() + 61 * MINUTE_MS))).toBe("expired");
    await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW });
    expect(await store.requestStatus(REQUEST_ID, TOKEN, new Date(NOW.getTime() + 90 * MINUTE_MS))).toBe("granted");
  });

  it("열기 기록 조회는 만료 시각과 같은 순간에 null 이고 1밀리초 앞에는 기록을 낸다", async () => {
    const record = unlockRecord();
    const store = createMemoryAdUnlockStore({ unlocks: [record] });
    const justBefore = new Date(record.expiresAt.getTime() - 1);
    expect(await store.findActiveUnlock(TOKEN, "luck-deep", "abcd1234", justBefore)).toEqual(record);
    expect(await store.findActiveUnlock(TOKEN, "luck-deep", "abcd1234", record.expiresAt)).toBeNull();
    expect(await store.findActiveUnlock("f".repeat(32), "luck-deep", "abcd1234", justBefore)).toBeNull();
    expect(await store.findActiveUnlock(TOKEN, "match-deep", "abcd1234", justBefore)).toBeNull();
  });

  it("지우기는 기준 시각과 같은 행을 남기고 그보다 앞선 행만 지우며 지운 수를 돌려준다", async () => {
    const cutoff = new Date("2026-12-02T00:00:00.000Z");
    const old = newRequest({ requestId: "0".repeat(31) + "1", createdAt: new Date(cutoff.getTime() - 1) });
    const edge = newRequest({ requestId: "0".repeat(31) + "2", createdAt: cutoff });
    const rows: AdUnlockRequestRow[] = [old, edge].map((row) => ({ ...row, grantedAt: null, transactionId: null }));
    const store = createMemoryAdUnlockStore({
      requests: rows,
      unlocks: [
        unlockRecord({ subjectId: "old00001", expiresAt: new Date(cutoff.getTime() - 1) }),
        unlockRecord({ subjectId: "edge0001", expiresAt: cutoff }),
      ],
      counts: [
        { kstDay: "2026-12-01", product: "luck-deep", locale: "ko", count: 3 },
        { kstDay: "2026-12-02", product: "luck-deep", locale: "ko", count: 4 },
      ],
    });
    expect(await store.purgeRequestsCreatedBefore(cutoff)).toBe(1);
    expect((await store.listRequestRows()).map((row) => row.requestId)).toEqual([edge.requestId]);
    expect(await store.purgeUnlocksExpiredBefore(cutoff)).toBe(1);
    expect((await store.listUnlockRows()).map((row) => row.subjectId)).toEqual(["edge0001"]);
    expect(await store.purgeCountsBefore("2026-12-02")).toBe(1);
    expect((await store.listRewardCounts()).map((row) => row.kstDay)).toEqual(["2026-12-02"]);
  });
});

const REQUEST_URL = "http://localhost:3000/api/ad-unlock/requests";
const SUBJECT_ID = "abcd1234";

function postRequest(options: { body?: unknown; raw?: string; contentType?: string; cookie?: string; url?: string } = {}): Request {
  const headers: Record<string, string> = { "content-type": options.contentType ?? "application/json" };
  if (options.cookie !== undefined) headers.cookie = options.cookie;
  const body = options.raw ?? JSON.stringify(options.body ?? { product: "luck-deep", subjectId: SUBJECT_ID, locale: "ko" });
  return new Request(options.url ?? REQUEST_URL, { method: "POST", headers, body });
}

const tokenCookie = (token: string): string => `${AD_UNLOCK_COOKIE}=${token}`;

/** 접근 판정과 존재 확인은 호출 수를 세는 대체 함수이고 저장소 둘은 메모리 구현이다. */
function adDeps(overrides: Partial<AdUnlockDeps> = {}) {
  const calls = { canView: 0, subjectExists: 0 };
  const store = createMemoryAdUnlockStore();
  const deps: Partial<AdUnlockDeps> = {
    store,
    purchases: createMemoryPurchaseStore([]),
    clock: { now: () => NOW },
    config: adConfig,
    access: {
      canView: async () => {
        calls.canView += 1;
        return true;
      },
    },
    subjectExists: async () => {
      calls.subjectExists += 1;
      return true;
    },
    ...overrides,
  };
  return { deps, store, calls };
}

describe("광고 열기 요청 처리기", () => {
  it("content-type 이 JSON 이 아니면 415 이고 저장소·접근 판정을 부르지 않으며 쿠키를 쓰지 않는다", async () => {
    const { deps, store, calls } = adDeps();
    const result = await handleAdRequest(postRequest({ contentType: "text/plain" }), deps);
    expect(result).toEqual({ body: { status: "error", code: "unsupported_media_type" }, status: 415, setCookie: null });
    expect(calls).toEqual({ canView: 0, subjectExists: 0 });
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("본문이 JSON 이 아니거나 상품·언어·결과 ID 꼴이 틀리면 400 invalid_input 이다", async () => {
    const { deps, calls } = adDeps();
    const good = { product: "luck-deep", subjectId: SUBJECT_ID, locale: "ko" };
    const bodies: Array<{ body?: unknown; raw?: string }> = [
      { raw: "{" },
      { body: [good] },
      { body: { ...good, product: "week-deep" } },
      { body: { ...good, locale: "en" } },
      { body: { ...good, locale: "ja" } },
      { body: { ...good, subjectId: "../etc" } },
      { body: { ...good, subjectId: "" } },
    ];
    for (const input of bodies) {
      const result = await handleAdRequest(postRequest(input), deps);
      expect(result).toEqual({ body: { status: "error", code: "invalid_input" }, status: 400, setCookie: null });
    }
    expect(calls.canView).toBe(0);
  });

  it("결제 모드면 409 ad_mode_off 이고 쿠키를 쓰지 않으며 저장소·접근 판정을 부르지 않는다", async () => {
    const { deps, store, calls } = adDeps({ config: payConfig });
    const result = await handleAdRequest(postRequest(), deps);
    expect(result).toEqual({ body: { status: "error", code: "ad_mode_off" }, status: 409, setCookie: null });
    expect(calls).toEqual({ canView: 0, subjectExists: 0 });
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("볼 수 없는 결과는 403 forbidden 이고 존재 확인보다 먼저 막는다", async () => {
    const { deps, store, calls } = adDeps({ access: { canView: async () => false } });
    const result = await handleAdRequest(postRequest(), deps);
    expect(result).toEqual({ body: { status: "error", code: "forbidden" }, status: 403, setCookie: null });
    expect(calls.subjectExists).toBe(0);
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("볼 수 있어도 결과가 없으면 404 not_found 이고 요청을 만들지 않는다", async () => {
    const { deps, store } = adDeps({ subjectExists: async () => false });
    const result = await handleAdRequest(postRequest(), deps);
    expect(result).toEqual({ body: { status: "error", code: "not_found" }, status: 404, setCookie: null });
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("광고 모드에서 열린 기록이 없으면 200 created 와 hex 32자 요청 ID 와 토큰 쿠키를 내고 요청 행을 하나 만든다", async () => {
    const { deps, store } = adDeps();
    const result = await handleAdRequest(postRequest(), deps);
    expect(result.status).toBe(200);
    expect(result.body.status).toBe("created");
    const requestId = result.body.status === "created" ? result.body.requestId : "";
    expect(HEX32_PATTERN.test(requestId)).toBe(true);
    expect(result.setCookie?.startsWith(`${AD_UNLOCK_COOKIE}=`)).toBe(true);
    expect(result.setCookie).not.toContain("Secure");
    const [row] = await store.listRequestRows();
    expect(row).toMatchObject({ requestId, product: "luck-deep", subjectId: SUBJECT_ID, locale: "ko", grantedAt: null });
    expect(result.setCookie).toContain(`=${row?.token}`);
    expect(row?.createdAt.toISOString()).toBe(NOW.toISOString());
  });

  it("https 요청이면 쿠키에 Secure 를 붙이고 쿠키로 받은 토큰을 새로 만들지 않고 이어 쓴다", async () => {
    const { deps, store } = adDeps();
    const result = await handleAdRequest(
      postRequest({ url: "https://crossfate.app/api/ad-unlock/requests", cookie: tokenCookie(TOKEN) }),
      deps,
    );
    expect(result.setCookie).toBe(adUnlockCookieString(TOKEN, true));
    expect((await store.listRequestRows())[0]?.token).toBe(TOKEN);
  });

  it("영어가 켜진 환경에서 locale en 요청은 200 created 이고 요청 행에 en 이 남는다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    try {
      const { deps, store } = adDeps();
      const result = await handleAdRequest(postRequest({ body: { product: "match-deep", subjectId: SUBJECT_ID, locale: "en" } }), deps);
      expect(result.body.status).toBe("created");
      expect((await store.listRequestRows())[0]).toMatchObject({ product: "match-deep", locale: "en" });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("확정 구매가 있으면 200 already_open 이고 쿠키도 요청 행도 만들지 않는다", async () => {
    const purchases = createMemoryPurchaseStore([purchaseRecord({ subjectId: SUBJECT_ID })]);
    const { deps, store } = adDeps({ purchases });
    const result = await handleAdRequest(postRequest(), deps);
    expect(result).toEqual({ body: { status: "already_open" }, status: 200, setCookie: null });
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("환불된 구매는 열린 것으로 세지 않아 새 요청을 만든다", async () => {
    const refunded = purchaseRecord({ subjectId: SUBJECT_ID, refundedAt: new Date("2026-11-03T00:00:00.000Z") });
    const { deps } = adDeps({ purchases: createMemoryPurchaseStore([refunded]) });
    const result = await handleAdRequest(postRequest(), deps);
    expect(result.body.status).toBe("created");
  });

  it("이 브라우저의 유효한 열기 기록이 있으면 200 already_open 이고 다른 브라우저 토큰에는 새 요청을 만든다", async () => {
    const store = createMemoryAdUnlockStore({ unlocks: [unlockRecord({ subjectId: SUBJECT_ID })] });
    const { deps } = adDeps({ store });
    const opened = await handleAdRequest(postRequest({ cookie: tokenCookie(TOKEN) }), deps);
    expect(opened).toEqual({ body: { status: "already_open" }, status: 200, setCookie: null });
    const other = await handleAdRequest(postRequest({ cookie: tokenCookie("f".repeat(32)) }), deps);
    expect(other.body.status).toBe("created");
  });

  it("요청을 만들 때 24시간이 지난 요청 행을 지우고 정확히 24시간 된 행은 남긴다", async () => {
    const dayMs = 24 * 60 * MINUTE_MS;
    const old = { ...newRequest({ requestId: "1".repeat(32), createdAt: new Date(NOW.getTime() - dayMs - 1) }), grantedAt: null, transactionId: null };
    const edge = { ...newRequest({ requestId: "2".repeat(32), createdAt: new Date(NOW.getTime() - dayMs) }), grantedAt: null, transactionId: null };
    const store = createMemoryAdUnlockStore({ requests: [old, edge] });
    const { deps } = adDeps({ store });
    await handleAdRequest(postRequest(), deps);
    const ids = (await store.listRequestRows()).map((row) => row.requestId);
    expect(ids).toContain(edge.requestId);
    expect(ids).not.toContain(old.requestId);
    expect(ids).toHaveLength(2);
  });

  it("오래된 요청 행을 지우다 실패해도 200 created 를 그대로 낸다", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const { deps, store } = adDeps();
      store.failNext("purgeRequestsCreatedBefore");
      const result = await handleAdRequest(postRequest(), deps);
      expect(result.status).toBe(200);
      expect(result.body.status).toBe("created");
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      warn.mockRestore();
    }
  });

  it("저장소가 던지면 500 store_failed 이고 쿠키를 쓰지 않는다", async () => {
    const { deps, store } = adDeps();
    store.failNext("createRequest");
    const result = await handleAdRequest(postRequest(), deps);
    expect(result).toEqual({ body: { status: "error", code: "store_failed" }, status: 500, setCookie: null });
  });
});

describe("광고 열기 상태 처리기", () => {
  const statusRequest = (cookie?: string): Request =>
    new Request(`${REQUEST_URL}/${REQUEST_ID}`, cookie === undefined ? undefined : { headers: { cookie } });

  it("요청 ID 가 hex 32자가 아니면 400 invalid_input 이다", async () => {
    const { deps } = adDeps();
    const result = await handleAdRequestStatus(statusRequest(tokenCookie(TOKEN)), "XYZ", deps);
    expect(result).toEqual({ body: { status: "error", code: "invalid_input" }, status: 400 });
  });

  it("쿠키가 없으면 저장소를 부르지 않고 not_found 이고 쿠키가 있으면 저장소를 부른다", async () => {
    const { deps, store } = adDeps();
    store.failNext("requestStatus");
    const without = await handleAdRequestStatus(statusRequest(), REQUEST_ID, deps);
    expect(without).toEqual({ body: { status: "not_found" }, status: 200 });
    const withCookie = await handleAdRequestStatus(statusRequest(tokenCookie(TOKEN)), REQUEST_ID, deps);
    expect(withCookie).toEqual({ body: { status: "error", code: "store_failed" }, status: 500 });
  });

  it("다른 브라우저 토큰으로 물으면 not_found 이고 본인 토큰은 pending 에서 granted 로 바뀐다", async () => {
    const { deps, store } = adDeps();
    await store.createRequest(newRequest());
    const other = await handleAdRequestStatus(statusRequest(tokenCookie("f".repeat(32))), REQUEST_ID, deps);
    expect(other.body).toEqual({ status: "not_found" });
    const pending = await handleAdRequestStatus(statusRequest(tokenCookie(TOKEN)), REQUEST_ID, deps);
    expect(pending).toEqual({ body: { status: "pending" }, status: 200 });
    await store.grant({ requestId: REQUEST_ID, transactionId: "tx-1", grantId: "g-1", now: NOW });
    const granted = await handleAdRequestStatus(statusRequest(tokenCookie(TOKEN)), REQUEST_ID, deps);
    expect(granted.body).toEqual({ status: "granted" });
  });

  it("확정 전에 60분이 지난 요청은 expired 다", async () => {
    const { deps, store } = adDeps({ clock: { now: () => new Date(NOW.getTime() + 61 * MINUTE_MS) } });
    await store.createRequest(newRequest());
    const result = await handleAdRequestStatus(statusRequest(tokenCookie(TOKEN)), REQUEST_ID, deps);
    expect(result.body).toEqual({ status: "expired" });
  });
});

describe("JSON 응답과 라우트", () => {
  it("jsonNoStore 는 no-store 와 JSON 헤더를 달고 setCookie 가 있을 때만 set-cookie 를 단다", async () => {
    const plain = jsonNoStore({ body: { status: "x" }, status: 409 });
    expect(plain.status).toBe(409);
    expect(plain.headers.get("cache-control")).toBe("no-store");
    expect(plain.headers.get("content-type")).toBe("application/json");
    expect(plain.headers.get("set-cookie")).toBeNull();
    expect(await plain.json()).toEqual({ status: "x" });

    const withCookie = jsonNoStore({ body: {}, status: 200, setCookie: adUnlockCookieString(TOKEN, false) });
    expect(withCookie.headers.get("set-cookie")).toBe(adUnlockCookieString(TOKEN, false));
    expect(jsonNoStore({ body: {}, status: 200, setCookie: null }).headers.get("set-cookie")).toBeNull();
  });

  it("환경값이 없을 때 요청 라우트 POST 는 409 ad_mode_off 와 no-store 를 내고 쿠키를 쓰지 않는다", async () => {
    vi.stubEnv(MONETIZATION_MODE_ENV, "pay");
    try {
      const response = await postRequestRoute(postRequest());
      expect(response.status).toBe(409);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(await response.json()).toEqual({ status: "error", code: "ad_mode_off" });
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("쿠키 없이 부른 상태 라우트 GET 은 params 를 풀어 200 not_found 와 no-store 를 낸다", async () => {
    const response = await getRequestStatusRoute(new Request(`${REQUEST_URL}/${REQUEST_ID}`), {
      params: Promise.resolve({ requestId: REQUEST_ID }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ status: "not_found" });
  });
});
