// @vitest-environment node
import { createPublicKey, generateKeyPairSync, sign, verify } from "node:crypto";

import { describe, expect, it, vi } from "vitest";

import * as requestStatusRouteModule from "@/app/api/ad-unlock/requests/[requestId]/route";
import { GET as getRequestStatusRoute } from "@/app/api/ad-unlock/requests/[requestId]/route";
import * as requestsRouteModule from "@/app/api/ad-unlock/requests/route";
import { POST as postRequestRoute } from "@/app/api/ad-unlock/requests/route";
import * as ssvRouteModule from "@/app/api/ad-unlock/ssv/route";
import * as adGrantTrackerModule from "@/components/ad-unlock/AdGrantTracker";
import * as adOpenedDetailModule from "@/components/ad-unlock/AdOpenedDetail";
import * as rewardCardModule from "@/components/ad-unlock/RewardCard";
import * as rewardUnlockPanelModule from "@/components/ad-unlock/RewardUnlockPanel";
import * as rewardUnlockScreenModule from "@/components/ad-unlock/RewardUnlockScreen";
import * as messagesModule from "@/components/ad-unlock/messages";
import * as rewardedAdModule from "@/components/ad-unlock/rewarded-ad";
import * as unlockClientModule from "@/components/ad-unlock/unlock-client";
import * as unlockStateModule from "@/components/ad-unlock/unlock-state";
import * as uxKeyModule from "@/components/ad-unlock/ux-key";
import * as testSupportModule from "@/test-support/ad-unlock";
import {
  GPT_SCRIPT_SELECTOR,
  adModeEnv,
  createTestSsvSigner,
  fakeRewardedAdDriver,
  seedAdUnlockForTest,
} from "@/test-support/ad-unlock";
import * as d1StoreModule from "../d1-store";
import * as fileStoreModule from "../file-store";
import * as handlersModule from "../handlers";
import * as memoryStoreModule from "../memory-store";
import * as modeModule from "../mode";
import * as pageStateModule from "../page-state";
import * as slotModule from "../slot";
import * as ssvModule from "../ssv";
import { derToP1363 } from "../ssv";
import * as storeModule from "../store";
import * as tokenModule from "../token";
import {
  AD_UNLOCK_MESSAGES_EN,
  AD_UNLOCK_MESSAGES_KO,
  formatUnlockUntil,
  getAdUnlockMessages,
  unavailableText,
  unlockedNoteText,
} from "@/components/ad-unlock/messages";
import { AD_READY_TIMEOUT_MS } from "@/components/ad-unlock/rewarded-ad";
import {
  AD_GRANT_CONFIRM_TIMEOUT_MS,
  AD_GRANT_POLL_INTERVAL_MS,
  rememberFreshGrant,
  takeFreshGrant,
} from "@/components/ad-unlock/unlock-client";
import { AD_UNAVAILABLE_REASON_ATTR, uxKeyAd, uxKeyRedo } from "@/components/ad-unlock/ux-key";
import { findFormalEndings, listKoreanScreenSentences } from "@/lib/copy/haeyo";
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

/** 객체의 메서드를 부를 때마다 이름을 calls 에 쌓는 대역을 낸다. 원래 메서드는 그대로 돈다. */
function countingProxy<T extends object>(target: T, calls: string[]): T {
  return new Proxy(target, {
    get(obj, key, receiver) {
      const value: unknown = Reflect.get(obj, key, receiver);
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        calls.push(String(key));
        return (value as (...a: unknown[]) => unknown).apply(obj, args);
      };
    },
  });
}

/** 접근 판정과 존재 확인은 호출 수를 세는 대체 함수이고 저장소 둘은 호출을 세는 메모리 구현이다. */
function adDeps(overrides: Partial<AdUnlockDeps> = {}) {
  const calls = { canView: 0, subjectExists: 0 };
  const storeCalls: string[] = [];
  const purchaseCalls: string[] = [];
  const store = createMemoryAdUnlockStore();
  const deps: Partial<AdUnlockDeps> = {
    store: countingProxy(store, storeCalls),
    purchases: countingProxy(createMemoryPurchaseStore([]), purchaseCalls),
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
  return { deps, store, calls, storeCalls, purchaseCalls };
}

describe("광고 열기 요청 처리기", () => {
  it("content-type 이 JSON 이 아니면 415 이고 저장소·접근 판정을 부르지 않으며 쿠키를 쓰지 않는다", async () => {
    const { deps, store, calls, storeCalls, purchaseCalls } = adDeps();
    const result = await handleAdRequest(postRequest({ contentType: "text/plain" }), deps);
    expect(result).toEqual({ body: { status: "error", code: "unsupported_media_type" }, status: 415, setCookie: null });
    expect(calls).toEqual({ canView: 0, subjectExists: 0 });
    expect(storeCalls).toEqual([]);
    expect(purchaseCalls).toEqual([]);
    expect(await store.listRequestRows()).toEqual([]);
  });

  it("본문이 JSON 이 아니거나 상품·언어·결과 ID 꼴이 틀리면 400 invalid_input 이고 저장소를 부르지 않는다", async () => {
    // 개발자 셸이나 CI 가 영어를 켜 두어도 en 이 꺼진 판으로 본다.
    vi.stubEnv("ENABLED_LOCALES", "ko");
    try {
      await expectInvalidInputs();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  async function expectInvalidInputs(): Promise<void> {
    const { deps, calls, storeCalls, purchaseCalls } = adDeps();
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
    expect(storeCalls).toEqual([]);
    expect(purchaseCalls).toEqual([]);
  }

  it("결제 모드면 409 ad_mode_off 이고 쿠키를 쓰지 않으며 저장소·구매 기록·접근 판정을 부르지 않는다", async () => {
    const { deps, store, calls, storeCalls, purchaseCalls } = adDeps({ config: payConfig });
    const result = await handleAdRequest(postRequest({ cookie: tokenCookie(TOKEN) }), deps);
    expect(result).toEqual({ body: { status: "error", code: "ad_mode_off" }, status: 409, setCookie: null });
    expect(calls).toEqual({ canView: 0, subjectExists: 0 });
    expect(storeCalls).toEqual([]);
    expect(purchaseCalls).toEqual([]);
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

  it("결제 모드일 때 요청 라우트 POST 는 409 ad_mode_off 와 no-store 를 내고 쿠키를 쓰지 않는다", async () => {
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

/** brief.md 4.1·4.2 「보이는 문구 절 원문」 표를 옮겨 적은 값이다. 열린 안내는 날짜 자리를 `{date}` 로 바꿨다. */
const SPEC_MESSAGES_KO = {
  rewardNotice: "광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열려요. 광고를 보지 않아도 기본 풀이는 그대로 볼 수 있어요.",
  watchButton: "광고 보고 열기",
  browserNote: "링크로 이 화면을 연 다른 브라우저는 광고를 따로 봐야 열려요.",
  checking: "광고 시청을 확인하고 있어요",
  failNotConfirmed: "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.",
  failNotFinished: "광고를 끝까지 보지 않아 열지 못했어요. 다시 시도해 주세요.",
  failOffline: "인터넷 연결이 끊겨 광고 시청을 확인하지 못했어요. 연결된 뒤 다시 시도해 주세요.",
  unavailable: "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.",
  retry: "다시 시도",
  unlockedNote: "이 브라우저에서 광고로 연 상세 풀이예요. {date}까지 광고 없이 볼 수 있어요.",
  viewDetail: "상세 풀이 보기",
  // ad-mode-global-redo 테스트 계획 1절 고정 문구 표(UX-ad-mode-global-redo-01·02 3절)
  unavailableUnsupported: "광고를 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.",
  unavailableNoConsent: "광고 동의를 하지 않아 광고로 열 수 없어요. 동의를 바꾸면 바로 광고를 볼 수 있어요.",
  changeConsent: "동의 바꾸기",
  endNotice: "끝까지 봐야 열려요. 중간에 닫으면 열리지 않아요.",
  preparing: "광고를 준비하고 있어요",
  earlyClose: "광고를 끝까지 보지 않아 열리지 않았어요. 다시 보면 열 수 있어요.",
  rewatch: "다시 보기",
};

const SPEC_MESSAGES_EN = {
  rewardNotice:
    "Watch one ad to the end and this detailed reading unlocks in this browser for 30 days. You can still see your basic reading without watching.",
  watchButton: "Watch an ad to unlock",
  browserNote: "Other browsers that open this link need to watch their own ad.",
  checking: "Confirming your ad view",
  failNotConfirmed: "We couldn't confirm your ad view. Please try again.",
  failNotFinished: "The ad was closed before the end, so the reading didn't unlock. Please try again.",
  failOffline: "Your connection dropped, so we couldn't confirm your ad view. Please try again once you're back online.",
  unavailable: "No ad is available right now. Please try again in a moment.",
  retry: "Try again",
  unlockedNote: "Unlocked with an ad in this browser. You can see it without ads until {date}.",
  viewDetail: "View detailed reading",
  unavailableUnsupported: "We couldn't load the ad. Check your connection and try again.",
  unavailableNoConsent: "You haven't agreed to ads, so this can't be unlocked with an ad. Change your consent to watch one right away.",
  changeConsent: "Change consent",
  endNotice: "It only unlocks if you watch to the end. Closing it early won't unlock it.",
  preparing: "Getting an ad ready",
  earlyClose: "The ad was closed before the end, so it didn't unlock. Watch it again to unlock.",
  rewatch: "Watch again",
};

describe("광고 열기 문구", () => {
  it("ad unlock messages match spec", () => {
    expect(AD_UNLOCK_MESSAGES_KO).toEqual(SPEC_MESSAGES_KO);
    expect(AD_UNLOCK_MESSAGES_EN).toEqual(SPEC_MESSAGES_EN);
    expect(getAdUnlockMessages("ko")).toEqual(SPEC_MESSAGES_KO);
    expect(getAdUnlockMessages("en")).toEqual(SPEC_MESSAGES_EN);
  });

  it("열린 안내는 만료 시각의 한국 날짜를 ko·en 날짜 꼴로 넣은 문장이다", () => {
    const expiresAt = new Date("2026-12-31T03:00:00.000Z");
    expect(unlockedNoteText(AD_UNLOCK_MESSAGES_KO, expiresAt, "ko")).toBe(
      "이 브라우저에서 광고로 연 상세 풀이예요. 2026년 12월 31일까지 광고 없이 볼 수 있어요.",
    );
    expect(unlockedNoteText(AD_UNLOCK_MESSAGES_EN, expiresAt, "en")).toBe(
      "Unlocked with an ad in this browser. You can see it without ads until December 31, 2026.",
    );
  });

  it("만료 날짜는 UTC 가 아니라 한국 시각으로 자정을 넘긴 순간부터 다음 날이다", () => {
    expect(formatUnlockUntil(new Date("2026-12-31T14:59:59.999Z"), "ko")).toBe("2026년 12월 31일");
    expect(formatUnlockUntil(new Date("2026-12-31T15:00:00.000Z"), "ko")).toBe("2027년 1월 1일");
    expect(formatUnlockUntil(new Date("2026-12-31T15:00:00.000Z"), "en")).toBe("January 1, 2027");
  });

  it("까닭마다 알맞은 못 여는 문구를 고른다", () => {
    for (const [messages, spec] of [
      [AD_UNLOCK_MESSAGES_KO, SPEC_MESSAGES_KO],
      [AD_UNLOCK_MESSAGES_EN, SPEC_MESSAGES_EN],
    ] as const) {
      expect(unavailableText(messages, "no_fill")).toBe(spec.unavailable);
      expect(unavailableText(messages, "unsupported")).toBe(spec.unavailableUnsupported);
      expect(unavailableText(messages, "no_consent")).toBe(spec.unavailableNoConsent);
    }
  });

  it("한국어 문구 열여덟 칸이 해요체 점검 목록에 들고 합쇼체 끝맺음이 없다", async () => {
    const sentences = (await listKoreanScreenSentences()).filter(
      (sentence) => sentence.source === "apps/web/components/ad-unlock/messages.ts",
    );
    expect(sentences.map((sentence) => sentence.key).sort()).toEqual(
      Object.keys(SPEC_MESSAGES_KO)
        .map((name) => `AD_UNLOCK_MESSAGES_KO.${name}`)
        .sort(),
    );
    expect(sentences.flatMap((sentence) => findFormalEndings(sentence.text))).toEqual([]);
  });
});

describe("광고 열기 화면 Key 와 시간 상수", () => {
  it("화면 번호와 요소 이름을 brief 의 UX Key 열아홉 글자 그대로 잇는다", () => {
    const pairs = [
      ["01", "reward_card"],
      ["01", "reward_notice"],
      ["01", "watch_button"],
      ["01", "checking_message"],
      ["01", "fail_message"],
      ["01", "retry_button"],
      ["01", "unavailable_message"],
      ["01", "unlocked_note"],
      ["01", "view_detail"],
      ["02", "reward_block"],
      ["02", "reward_notice"],
      ["02", "watch_button"],
      ["02", "browser_note"],
      ["02", "checking_message"],
      ["02", "fail_message"],
      ["02", "retry_button"],
      ["02", "unavailable_message"],
      ["02", "unlocked_note"],
      ["02", "detail_body"],
    ] as const;
    expect(pairs.map(([screen, element]) => uxKeyAd(screen, element))).toEqual([
      "ux.ad_open_global.01.reward_card",
      "ux.ad_open_global.01.reward_notice",
      "ux.ad_open_global.01.watch_button",
      "ux.ad_open_global.01.checking_message",
      "ux.ad_open_global.01.fail_message",
      "ux.ad_open_global.01.retry_button",
      "ux.ad_open_global.01.unavailable_message",
      "ux.ad_open_global.01.unlocked_note",
      "ux.ad_open_global.01.view_detail",
      "ux.ad_open_global.02.reward_block",
      "ux.ad_open_global.02.reward_notice",
      "ux.ad_open_global.02.watch_button",
      "ux.ad_open_global.02.browser_note",
      "ux.ad_open_global.02.checking_message",
      "ux.ad_open_global.02.fail_message",
      "ux.ad_open_global.02.retry_button",
      "ux.ad_open_global.02.unavailable_message",
      "ux.ad_open_global.02.unlocked_note",
      "ux.ad_open_global.02.detail_body",
    ]);
  });

  it("새 요소 다섯은 ux.ad_mode_global_redo 꼴 Key 를 받고 까닭 표지 속성 이름은 data-ad-unavailable-reason 이다", () => {
    const elements = ["end_notice", "preparing_message", "early_close_message", "rewatch_button", "consent_change"] as const;
    expect(elements.map((element) => uxKeyRedo("01", element))).toEqual([
      "ux.ad_mode_global_redo.01.end_notice",
      "ux.ad_mode_global_redo.01.preparing_message",
      "ux.ad_mode_global_redo.01.early_close_message",
      "ux.ad_mode_global_redo.01.rewatch_button",
      "ux.ad_mode_global_redo.01.consent_change",
    ]);
    expect(uxKeyRedo("02", "end_notice")).toBe("ux.ad_mode_global_redo.02.end_notice");
    expect(AD_UNAVAILABLE_REASON_ATTR).toBe("data-ad-unavailable-reason");
  });

  it("확인 대기 20초·묻는 간격 1초·광고 준비 8초를 밀리초로 둔다", () => {
    expect(AD_GRANT_CONFIRM_TIMEOUT_MS).toBe(20_000);
    expect(AD_GRANT_POLL_INTERVAL_MS).toBe(1_000);
    expect(AD_READY_TIMEOUT_MS).toBe(8_000);
  });
});

/** sessionStorage 대신 넘기는 메모리 저장소다. 시험 환경이 node 라 window 가 없다. */
function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => {
      map.delete(key);
    },
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe("막 연 상세 표시", () => {
  it("남긴 상품·결과와 같으면 한 번만 true 이고 꺼낸 뒤에는 false 다", () => {
    const storage = memoryStorage();
    rememberFreshGrant({ product: "luck-deep", subjectId: SUBJECT_ID }, storage);
    expect(takeFreshGrant("luck-deep", SUBJECT_ID, storage)).toBe(true);
    expect(takeFreshGrant("luck-deep", SUBJECT_ID, storage)).toBe(false);
  });

  it("상품이나 결과가 다르면 false 이고 남긴 값은 그때 지워진다", () => {
    const storage = memoryStorage();
    rememberFreshGrant({ product: "luck-deep", subjectId: SUBJECT_ID }, storage);
    expect(takeFreshGrant("match-deep", SUBJECT_ID, storage)).toBe(false);
    expect(takeFreshGrant("luck-deep", SUBJECT_ID, storage)).toBe(false);

    rememberFreshGrant({ product: "luck-deep", subjectId: SUBJECT_ID }, storage);
    expect(takeFreshGrant("luck-deep", "zzzz9999", storage)).toBe(false);
    expect(storage.length).toBe(0);
  });
});

describe("시험 대역", () => {
  it("광고 모드 환경은 시험 단위 경로와 함께 광고 모드로 읽히고 결제·빈 환경·단위 경로 없는 광고 스위치는 결제 모드다", () => {
    expect(monetizationConfig(adModeEnv("ad"))).toEqual({ mode: "ad", unitPath: "/1234567/crossfate_test_rewarded" });
    expect(monetizationConfig(adModeEnv("unset"))).toEqual({ mode: "pay", unitPath: null });
    expect(monetizationConfig(adModeEnv("pay"))).toEqual({ mode: "pay", unitPath: null });
    expect(monetizationConfig({ MONETIZATION_MODE: "ad" })).toEqual({ mode: "pay", unitPath: null });
  });

  it("SSV 서명 쿼리는 signature·key_id 로 끝나고 그 앞 내용이 시험 공개 키의 DER 서명과 맞는다", async () => {
    const signer = await createTestSsvSigner();
    const query = signer.signedQuery({ customData: REQUEST_ID, transactionId: "tx-1" });
    const pairs = query.split("&").map((pair) => pair.split("="));
    expect(pairs.slice(-2).map(([name]) => name)).toEqual(["signature", "key_id"]);
    expect(pairs.at(-1)?.[1]).toBe(signer.keyId);
    expect(pairs.map(([name]) => name).slice(0, -2)).toEqual([
      "ad_network",
      "ad_unit",
      "custom_data",
      "reward_amount",
      "reward_item",
      "timestamp",
      "transaction_id",
    ]);
    expect(query).toContain(`custom_data=${REQUEST_ID}`);
    expect(query).toContain(`ad_unit=${encodeURIComponent(UNIT_PATH)}`);

    const [key] = await signer.keySource.keys();
    expect(key?.keyId).toBe(signer.keyId);
    expect(verifiesWith(key?.spkiBase64 ?? "", query)).toBe(true);
  });

  it("틀린 서명 쿼리는 같은 내용이지만 시험 공개 키로 확인되지 않는다", async () => {
    const signer = await createTestSsvSigner();
    const input = { customData: REQUEST_ID, transactionId: "tx-1" };
    const good = signer.signedQuery(input);
    const bad = signer.badSignatureQuery(input);
    expect(bad.split("&signature=")[0]).toBe(good.split("&signature=")[0]);
    const [key] = await signer.keySource.keys();
    expect(verifiesWith(key?.spkiBase64 ?? "", bad)).toBe(false);
  });

  it("가짜 광고 드라이버에 결과 목록을 주면 부를 때마다 차례로 내고 끝 값을 되풀이하며 받은 입력을 쌓는다", async () => {
    const driver = fakeRewardedAdDriver(["no_fill", "closed_after_grant"]);
    const input = { unitPath: UNIT_PATH, customData: REQUEST_ID };
    expect(await driver.show?.(input)).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(await driver.show?.(input)).toEqual({ kind: "closed_after_grant" });
    expect(await driver.show?.(input)).toEqual({ kind: "closed_after_grant" });
    expect(driver.calls).toEqual([input, input, input]);
  });

  it("가짜 광고 드라이버에 결과 하나를 주면 부를 때마다 그 결과를 낸다", async () => {
    const driver = fakeRewardedAdDriver("closed_early");
    const input = { unitPath: UNIT_PATH, customData: REQUEST_ID };
    expect(await driver.show?.(input)).toEqual({ kind: "closed_early" });
    expect(await driver.show?.(input)).toEqual({ kind: "closed_early" });
  });

  it("가짜 광고 드라이버의 prepare 는 각본을 차례로 쓰고 빈 재고·미지원은 준비에서 끝내며 calls 와 shows 를 따로 센다", async () => {
    const driver = fakeRewardedAdDriver(["no_fill", "unsupported", "closed_early", "closed_after_grant"]);
    const input = { unitPath: UNIT_PATH, customData: REQUEST_ID };
    expect(await driver.prepare(input)).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(await driver.prepare(input)).toEqual({ kind: "unavailable", reason: "unsupported" });
    expect(driver.shows).toBe(0);

    const early = await driver.prepare(input);
    if (early.kind !== "prepared") throw new Error("closed_early 는 준비된 광고여야 한다");
    expect(driver.shows).toBe(0);
    expect(await early.show()).toEqual({ kind: "closed_early" });
    expect(driver.shows).toBe(1);

    const granted = await driver.prepare(input);
    const again = await driver.prepare(input);
    if (granted.kind !== "prepared" || again.kind !== "prepared") throw new Error("끝 값은 준비된 광고를 되풀이해야 한다");
    expect(await granted.show()).toEqual({ kind: "closed_after_grant" });
    expect(await again.show()).toEqual({ kind: "closed_after_grant" });
    granted.dispose();
    expect(driver.shows).toBe(3);
    expect(driver.calls).toEqual([input, input, input, input, input]);
  });

  it("가짜 광고 드라이버의 옛 show 와 prepare 는 같은 각본 줄을 나눠 쓰고 둘 다 calls 에 한 줄씩 쌓는다", async () => {
    const driver = fakeRewardedAdDriver(["no_fill", "closed_after_grant"]);
    const input = { unitPath: UNIT_PATH, customData: REQUEST_ID };
    expect(await driver.prepare(input)).toEqual({ kind: "unavailable", reason: "no_fill" });
    expect(await driver.show?.(input)).toEqual({ kind: "closed_after_grant" });
    expect(driver.calls).toEqual([input, input]);
    expect(driver.shows).toBe(1);
  });

  it("열기 기록 시드는 확정을 거쳐 연 시각부터 30일 기록과 그날 건수 하나를 남긴다", async () => {
    const store = createMemoryAdUnlockStore();
    await seedAdUnlockForTest({ token: TOKEN, product: "match-deep", subjectId: SUBJECT_ID, unlockedAt: NOW }, store);
    expect(await store.findActiveUnlock(TOKEN, "match-deep", SUBJECT_ID, NOW)).toEqual({
      token: TOKEN,
      product: "match-deep",
      subjectId: SUBJECT_ID,
      unlockedAt: NOW,
      expiresAt: new Date("2026-12-31T03:00:00.000Z"),
    });
    expect(await store.listRewardCounts()).toEqual([{ kstDay: "2026-12-01", product: "match-deep", locale: "ko", count: 1 }]);
  });

  it("ADR-0037 6절의 값 심볼이 모두 그 경로에서 export 된다", () => {
    const expected: ReadonlyArray<readonly [Record<string, unknown>, readonly string[]]> = [
      [modeModule, ["MONETIZATION_MODE_ENV", "AD_REWARDED_UNIT_PATH_ENV", "AD_UNIT_PATH_PATTERN", "monetizationConfig", "getMonetizationConfig"]],
      [slotModule, ["AD_UNLOCK_REOPEN_DAYS", "hasSettledPurchase", "resolveMonetizationSlot", "unlockExpiresAt"]],
      [
        tokenModule,
        ["AD_UNLOCK_COOKIE", "AD_UNLOCK_COOKIE_MAX_AGE_S", "newAdUnlockToken", "newAdRequestId", "HEX32_PATTERN", "readAdUnlockToken", "adUnlockCookieString"],
      ],
      [
        storeModule,
        ["AD_REQUEST_GRANT_WINDOW_MINUTES", "AD_REQUEST_RETENTION_HOURS", "AD_REWARD_COUNT_RETENTION_DAYS", "AD_REWARD_COUNT_COLUMNS", "getAdUnlockStore"],
      ],
      [d1StoreModule, ["createD1AdUnlockStore"]],
      [fileStoreModule, ["createFileAdUnlockStore"]],
      [memoryStoreModule, ["createMemoryAdUnlockStore"]],
      [ssvModule, ["SSV_VERIFIER_KEYS_URL", "createFetchSsvKeySource", "parseSsvQuery", "derToP1363", "verifySsvCallback"]],
      [
        handlersModule,
        ["AD_REQUESTS_ENDPOINT", "AD_SSV_ENDPOINT", "handleAdRequest", "handleAdRequestStatus", "handleSsvCallback", "jsonNoStore"],
      ],
      [requestsRouteModule, ["POST"]],
      [requestStatusRouteModule, ["GET"]],
      [ssvRouteModule, ["GET"]],
      [pageStateModule, ["loadMonetizationSlot", "loadAdOpenedDetail"]],
      [uxKeyModule, ["uxKeyAd", "uxKeyRedo", "AD_UNAVAILABLE_REASON_ATTR"]],
      [
        messagesModule,
        ["AD_UNLOCK_MESSAGES_KO", "AD_UNLOCK_MESSAGES_EN", "getAdUnlockMessages", "formatUnlockUntil", "unlockedNoteText", "unavailableText"],
      ],
      [rewardedAdModule, ["GPT_SCRIPT_SRC", "AD_READY_TIMEOUT_MS", "loadGpt", "gptRewardedAdDriver"]],
      [
        unlockClientModule,
        [
          "AD_GRANT_CONFIRM_TIMEOUT_MS",
          "AD_GRANT_POLL_INTERVAL_MS",
          "postAdRequest",
          "getAdRequestStatus",
          "waitForGrant",
          "FRESH_GRANT_KEY",
          "rememberFreshGrant",
          "takeFreshGrant",
        ],
      ],
      [unlockStateModule, ["INITIAL_REWARD_UNLOCK", "rewardUnlockReducer", "retryPlan"]],
      [rewardUnlockPanelModule, ["RewardUnlockPanel"]],
      [rewardCardModule, ["RewardCard"]],
      [rewardUnlockScreenModule, ["RewardUnlockScreen"]],
      [adOpenedDetailModule, ["AdOpenedDetail"]],
      [adGrantTrackerModule, ["AdGrantTracker"]],
      [
        testSupportModule,
        [
          "createTestSsvSigner",
          "fakeRewardedAdDriver",
          "adModeEnv",
          "adUnlockScreenElement",
          "seedAdUnlockForTest",
          "GPT_SCRIPT_SELECTOR",
          "seedAdConsentForTest",
          "resetAdConsentForTest",
        ],
      ],
    ];
    expect(expected).toHaveLength(24);
    const missing = expected.flatMap(([module, names]) => names.filter((name) => module[name] === undefined));
    expect(missing).toEqual([]);
    expect(GPT_SCRIPT_SELECTOR).toBe('script[src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"]');
  });
});

/** `30 len 02 len r 02 len s` 꼴의 짧은 형식 DER 서명을 바이트로 만든다. 길이 칸은 인자 길이를 그대로 쓴다. */
function derOf(r: readonly number[], s: readonly number[]): Uint8Array {
  const body = [0x02, r.length, ...r, 0x02, s.length, ...s];
  return Uint8Array.from([0x30, body.length, ...body]);
}

describe("DER 서명 변환", () => {
  it("ad unlock der to p1363", () => {
    const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" });
    for (let index = 0; index < 200; index += 1) {
      const message = Buffer.from(`ssv-message-${index}`);
      const der = sign("sha256", message, { key: privateKey, dsaEncoding: "der" });

      const p1363 = derToP1363(new Uint8Array(der));

      expect(p1363).toHaveLength(64);
      expect(verify("sha256", message, { key: publicKey, dsaEncoding: "ieee-p1363" }, p1363)).toBe(true);
    }
  });

  it("앞 0x00 은 떼고 짧은 정수는 왼쪽을 0 으로 채워 r 과 s 를 각각 32바이트로 이어 붙인다", () => {
    const der = derOf([0x05], [0x00, 0x80, 0x01]);

    const p1363 = derToP1363(der);

    expect([...p1363.subarray(0, 32)]).toEqual([...new Array<number>(31).fill(0), 0x05]);
    expect([...p1363.subarray(32)]).toEqual([...new Array<number>(30).fill(0), 0x80, 0x01]);
  });

  it("앞 0x00 을 떼면 32바이트가 되는 33바이트 정수는 받는다", () => {
    const r = [0x00, 0x80, ...new Array<number>(31).fill(0x11)];

    const p1363 = derToP1363(derOf(r, [0x01]));

    expect([...p1363.subarray(0, 32)]).toEqual(r.slice(1));
  });

  const broken: Array<[string, Uint8Array]> = [
    ["빈 바이트열", new Uint8Array()],
    ["시퀀스 태그가 0x30 이 아님", Uint8Array.from([0x31, 0x06, 0x02, 0x01, 0x05, 0x02, 0x01, 0x05])],
    ["시퀀스 길이가 실제보다 큼", Uint8Array.from([0x30, 0x07, 0x02, 0x01, 0x05, 0x02, 0x01, 0x05])],
    ["시퀀스 길이가 긴 형식(0x81)", Uint8Array.from([0x30, 0x81, 0x06, 0x02, 0x01, 0x05, 0x02, 0x01, 0x05])],
    ["r 의 태그가 0x02 가 아님", Uint8Array.from([0x30, 0x06, 0x03, 0x01, 0x05, 0x02, 0x01, 0x05])],
    ["s 뒤에 바이트가 남음", Uint8Array.from([0x30, 0x07, 0x02, 0x01, 0x05, 0x02, 0x01, 0x05, 0xff])],
    ["정수 길이가 0", Uint8Array.from([0x30, 0x04, 0x02, 0x00, 0x02, 0x00])],
    ["정수가 시퀀스 끝을 넘음", Uint8Array.from([0x30, 0x05, 0x02, 0x05, 0x01, 0x02, 0x01])],
    ["r 이 음수 꼴(앞 0x00 없이 최상위 비트 1)", derOf([0x80], [0x01])],
    ["r 이 32바이트를 넘음", derOf(new Array<number>(33).fill(0x01), [0x01])],
  ];

  it.each(broken)("꼴이 틀린 서명은 던진다: %s", (_label, der) => {
    expect(() => derToP1363(der)).toThrow();
  });
});

/** `&signature=` 앞 내용을 SPKI 공개 키와 DER 서명으로 확인한다. 시험 대역의 서명 길과 따로 node:crypto 로 본다. */
function verifiesWith(spkiBase64: string, query: string): boolean {
  const [signed, rest] = query.split("&signature=");
  const signature = rest?.split("&key_id=")[0] ?? "";
  const publicKey = createPublicKey({ key: Buffer.from(spkiBase64, "base64"), format: "der", type: "spki" });
  return verify("sha256", Buffer.from(signed ?? "", "utf8"), { key: publicKey, dsaEncoding: "der" }, Buffer.from(signature, "base64url"));
}
