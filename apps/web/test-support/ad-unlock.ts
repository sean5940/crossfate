/**
 * 광고 열기 시험 대역이다 (ADR-0037 6절). 인수 시험과 비인수 시험이 함께 쓴다.
 *
 * `adUnlockScreenElement` 는 운영 결과·궁합 페이지와 결제 화면 본문을 그대로 렌더한다(TASK-3).
 * SSV 쿼리 꼴은 `context/TASK-0a.md` 4절 S4a 주를 따른다. 실제 Google 꼴과 다르면 TASK-1 이 이 대역과 함께 맞춘다.
 */

import { createPrivateKey, sign } from "node:crypto";

import { createElement, type JSX } from "react";
import { vi } from "vitest";

import { GPT_SCRIPT_SRC, type RewardedAdDriver, type RewardedAdOutcome } from "@/components/ad-unlock/rewarded-ad";
import type { AppLocale } from "@/i18n/config";
import type { TcfData } from "@/lib/ad-unlock/consent-message";
import type { GptPrivacySettings } from "@/lib/ad-unlock/privacy";
import { AD_CONSENT_COOKIE } from "@/lib/analytics/ad-consent";
import { resetAdConsentForTest } from "@/lib/analytics/ad-consent-client";
import { AD_REWARDED_UNIT_PATH_ENV, MONETIZATION_MODE_ENV, monetizationConfig, type MonetizationEnv } from "@/server/ad-unlock/mode";
import type { MonetizationPageDeps } from "@/server/ad-unlock/page-state";
import type { SsvKeySource } from "@/server/ad-unlock/ssv";
import { getAdUnlockStore, type AdUnlockStore } from "@/server/ad-unlock/store";
import { AD_UNLOCK_COOKIE, newAdRequestId } from "@/server/ad-unlock/token";
import type { SaleContext } from "@/server/global-launch/sale-offer";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

/** 시험 광고 단위 경로다. */
const TEST_UNIT_PATH = "/1234567/crossfate_test_rewarded";
/** SSV 콜백 `ad_unit` 의 시험 기대값이다. `signedQuery` 가 `adUnit` 을 받지 않을 때 싣는 값과 같다(ADR-0062 6절). */
export const TEST_SSV_AD_UNIT: string = TEST_UNIT_PATH;
/** `ad-check` 문맥의 운영 점검 키다. 32자 이상이다. */
const TEST_OPS_CHECK_KEY = "test-ops-check-key-0123456789abcdef";
const TEST_AD_NETWORK = "5450213213286189855";
const TEST_KEY_ID = "3335741209";
/** 서명 대상 `timestamp` 기본값이다. 실행 시각에 따라 쿼리가 바뀌지 않게 고정한다. */
const DEFAULT_TIMESTAMP_MS = Date.UTC(2026, 11, 1, 3, 0, 0);

export interface TestSsvSigner {
  keySource: SsvKeySource;
  keyId: string;
  /** `?` 없는 쿼리 문자열이다. 끝 두 칸이 `signature`·`key_id` 다. */
  signedQuery(input: { customData: string; transactionId: string; adUnit?: string; timestampMs?: number }): string;
  badSignatureQuery(input: { customData: string; transactionId: string; adUnit?: string }): string;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function toBase64UrlNoPadding(bytes: Uint8Array): string {
  return toBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * WebCrypto 로 만든 P-256 시험 키 쌍으로 서명한 SSV 콜백 쿼리를 만든다.
 * `signedQuery` 는 동기 함수라 비동기인 WebCrypto `sign` 을 쓸 수 없다. 개인 키를 PKCS#8 로 꺼내
 * 동기인 `node:crypto` `sign` 으로 DER 서명을 만든다. 이 대역은 시험(node)에서만 돈다.
 */
export async function createTestSsvSigner(): Promise<TestSsvSigner> {
  const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const spki = new Uint8Array(await crypto.subtle.exportKey("spki", pair.publicKey));
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey));
  const privateKey = createPrivateKey({ key: Buffer.from(pkcs8), format: "der", type: "pkcs8" });
  const keys = [{ keyId: TEST_KEY_ID, spkiBase64: toBase64(spki) }] as const;

  function content(input: { customData: string; transactionId: string; adUnit?: string; timestampMs?: number }): string {
    return [
      `ad_network=${encodeURIComponent(TEST_AD_NETWORK)}`,
      `ad_unit=${encodeURIComponent(input.adUnit ?? TEST_UNIT_PATH)}`,
      `custom_data=${encodeURIComponent(input.customData)}`,
      "reward_amount=1",
      "reward_item=unlock",
      `timestamp=${input.timestampMs ?? DEFAULT_TIMESTAMP_MS}`,
      `transaction_id=${encodeURIComponent(input.transactionId)}`,
    ].join("&");
  }

  function withSignature(signed: string, der: Uint8Array): string {
    return `${signed}&signature=${toBase64UrlNoPadding(der)}&key_id=${TEST_KEY_ID}`;
  }

  function derSignature(signed: string): Uint8Array {
    return new Uint8Array(sign("sha256", Buffer.from(signed, "utf8"), { key: privateKey, dsaEncoding: "der" }));
  }

  return {
    keySource: { keys: async () => keys },
    keyId: TEST_KEY_ID,
    signedQuery(input) {
      const signed = content(input);
      return withSignature(signed, derSignature(signed));
    },
    /** 서명 마지막 바이트를 뒤집는다. 글자가 아니라 바이트를 바꿔야 디코드 값이 확실히 달라진다. */
    badSignatureQuery(input) {
      const signed = content(input);
      const broken = derSignature(signed);
      broken[broken.length - 1] = (broken[broken.length - 1] ?? 0) ^ 0xff;
      return withSignature(signed, broken);
    },
  };
}

export type FakeAdScript = "closed_after_grant" | "closed_early" | "no_fill" | "unsupported";

function outcomeOf(script: FakeAdScript): RewardedAdOutcome {
  if (script === "no_fill" || script === "unsupported") return { kind: "unavailable", reason: script };
  return { kind: script };
}

export type FakeRewardedAdDriver = RewardedAdDriver & {
  calls: { unitPath: string; customData: string }[];
  shows: number;
  /** `prepare` 마다 받은 개인정보 설정을 한 원소씩 남긴다(ADR-0062 6절). `calls` 와 길이가 같다. */
  privacy: GptPrivacySettings[];
};

/** 입력에 `privacy` 가 없을 때 남기는 값이다. 지금 GPT 드라이버가 늘 거는 값과 같다. */
const DRIVER_DEFAULT_PRIVACY: GptPrivacySettings = { nonPersonalizedAds: true, restrictDataProcessing: false };

/**
 * 각본 대로 답하는 가짜 드라이버다 (ADR-0061 2.7).
 * `prepare` 호출(광고 요청)마다 각본을 차례로 쓰고 끝 값을 되풀이하며 받은 입력을 `calls` 에 한 줄 쌓는다.
 * `no_fill`·`unsupported` 는 `prepare` 에서 끝나고 나머지는 준비된 광고의 `show()` 결과다. `shows` 는 `show()` 를 부른 횟수다.
 * `privacy` 에는 같은 호출의 개인정보 설정을 쌓는다. `calls` 꼴은 앞 에픽 시험이 통째 비교하므로 바꾸지 않는다.
 */
export function fakeRewardedAdDriver(script: FakeAdScript | readonly FakeAdScript[]): FakeRewardedAdDriver {
  const scripts: readonly FakeAdScript[] = typeof script === "string" ? [script] : script;
  const calls: { unitPath: string; customData: string }[] = [];
  const privacy: GptPrivacySettings[] = [];

  function nextScript(input: { unitPath: string; customData: string; privacy?: GptPrivacySettings }): FakeAdScript {
    const index = Math.min(calls.length, scripts.length - 1);
    calls.push({ unitPath: input.unitPath, customData: input.customData });
    privacy.push({ ...(input.privacy ?? DRIVER_DEFAULT_PRIVACY) });
    const next = scripts[index];
    if (next === undefined) throw new Error("fakeRewardedAdDriver 에 결과를 하나 이상 넘겨야 한다");
    return next;
  }

  const driver: FakeRewardedAdDriver = {
    calls,
    shows: 0,
    privacy,
    async prepare(input) {
      const outcome = outcomeOf(nextScript(input));
      if (outcome.kind === "unavailable") return outcome;
      return {
        kind: "prepared",
        async show() {
          driver.shows += 1;
          return outcome;
        },
        dispose() {},
      };
    },
  };
  return driver;
}

export type AdModeContext = "pay" | "ad" | "unset" | "ad-no-unit" | "ad-no-ssv" | "ad-check";

/**
 * 시험 문맥 여섯의 환경값이다(ADR-0062 6절).
 * `ad` 는 시험 광고 단위 경로와 SSV 광고 단위 값을 함께 넣는다. `ad-no-unit`·`ad-no-ssv` 는 그중 하나를 뺀다.
 * `ad-check` 는 운영 점검 모드와 두 광고 값, 32자 이상 점검 키를 넣는다. `pay` 는 스위치만, `unset` 은 빈 환경이다.
 */
export function adModeEnv(mode: AdModeContext): MonetizationEnv {
  switch (mode) {
    case "ad":
      return { [MONETIZATION_MODE_ENV]: "ad", [AD_REWARDED_UNIT_PATH_ENV]: TEST_UNIT_PATH, AD_SSV_AD_UNIT: TEST_SSV_AD_UNIT };
    case "ad-no-unit":
      return { [MONETIZATION_MODE_ENV]: "ad", AD_SSV_AD_UNIT: TEST_SSV_AD_UNIT };
    case "ad-no-ssv":
      return { [MONETIZATION_MODE_ENV]: "ad", [AD_REWARDED_UNIT_PATH_ENV]: TEST_UNIT_PATH };
    case "ad-check":
      return {
        [MONETIZATION_MODE_ENV]: "ad_check",
        [AD_REWARDED_UNIT_PATH_ENV]: TEST_UNIT_PATH,
        AD_SSV_AD_UNIT: TEST_SSV_AD_UNIT,
        AD_OPS_CHECK_KEY: TEST_OPS_CHECK_KEY,
      };
    case "pay":
      return { [MONETIZATION_MODE_ENV]: "pay" };
    case "unset":
      return {};
  }
}

export interface AdUnlockScreenInput {
  screen: "result" | "match" | "detail";
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  country?: string | null;
  salesOpen?: boolean;
  mode: AdModeContext;
  adUnlockToken?: string | null;
  now?: Date;
  stores?: { adUnlock?: AdUnlockStore; purchases?: PurchaseStore };
  driver?: RewardedAdDriver;
  /** 브라우저의 광고 동의 쿠키다(ADR-0061 2.7). 넣지 않으면 쿠키 없음(null)이다. */
  adConsent?: "granted" | "denied" | null;
  /**
   * 아래 넷은 ADR-0062 6절 자리만 먼저 둔 것이다. 지금은 받아 두기만 하고 렌더에 쓰지 않는다.
   * 서버 컴포넌트의 지역·아동 판정을 거쳐 패널에 넘기는 연결은 TASK-2 몫이다. 그 전까지 패널은 지역 `other`, GPC 거짓, 아동 거짓을 받는다.
   */
  region?: { country: string | null; subdivision: string | null };
  gpc?: boolean;
  nowMs?: number;
  opsCheckCookie?: string;
}

/**
 * `document.cookie` 의 `ad_consent` 를 쓰거나(null 이면) 지운다. `ad-consent` 이벤트는 내지 않는다.
 * document 가 없는 node 시험 환경에서는 아무것도 하지 않는다.
 */
export function seedAdConsentForTest(value: "granted" | "denied" | null): void {
  if (typeof document === "undefined") return;
  document.cookie = value === null ? `${AD_CONSENT_COOKIE}=; Path=/; Max-Age=0` : `${AD_CONSENT_COOKIE}=${value}; Path=/`;
}

export { resetAdConsentForTest };

/**
 * 운영 화면을 그 모드·쿠키·시계·접속 나라로 렌더한다. `detail` 은 `product` 의 결제 화면 주소 본문이다.
 *
 * 모드·쿠키·저장소·시계는 `process.env` 를 바꾸지 않고 `loadMonetizationSlot` 의 `deps` 로 넘긴다(ADR-0037 7절).
 * 페이지는 `deps` 를 받지 않으므로 이 호출 동안만 그 함수를 감싸 시험 입력을 끼운다. `driver` 는 서버 렌더 HTML 에 닿지 않아 쓰지 않는다.
 * 페이지 모듈은 함수 안에서 불러온다. `server-only` 대체가 없는 비인수 시험도 이 파일을 불러오기 때문이다.
 */
export async function adUnlockScreenElement(input: AdUnlockScreenInput): Promise<JSX.Element> {
  // sale-screens 를 가장 먼저 불러온다. 그 파일의 접속 나라 대체가 그 모듈을 처음 평가하기 전에 등록돼야 걸린다.
  const screens = await import("@/components/global-launch/__tests__/sale-screens");
  const pageState = await import("@/server/ad-unlock/page-state");
  const purchaseStore = await import("@/server/purchases/purchase-store");
  const { createMemoryAdUnlockStore } = await import("@/server/ad-unlock/memory-store");

  // 광고 동의는 패널이 브라우저에서 읽는 쿠키라 서버 렌더 입력이 아니다. 렌더 전에 쿠키만 맞춰 둔다.
  seedAdConsentForTest(input.adConsent ?? null);
  const now = input.now ?? new Date();
  const deps: Partial<MonetizationPageDeps> = {
    store: input.stores?.adUnlock ?? createMemoryAdUnlockStore(),
    purchases: input.stores?.purchases,
    clock: { now: () => now },
    config: monetizationConfig(adModeEnv(input.mode)),
    cookieHeader: input.adUnlockToken ? `${AD_UNLOCK_COOKIE}=${input.adUnlockToken}` : null,
  };
  const original = pageState.loadMonetizationSlot;
  const spies: { mockRestore(): void }[] = [
    vi.spyOn(pageState, "loadMonetizationSlot").mockImplementation((product, subjectId) => original(product, subjectId, deps)),
  ];
  const purchases = input.stores?.purchases;
  // 리포트 갈래와 구매 읽기도 같은 구매 기록을 보게 한다.
  if (purchases !== undefined) spies.push(vi.spyOn(purchaseStore, "getPurchaseStore").mockReturnValue(purchases));
  try {
    if (input.screen === "detail") return await detailElement(input, now, screens.saleContextOfInput);
    const make = input.screen === "result" ? screens.resultPageElement : screens.matchPageElement;
    return await make({ locale: input.locale, country: input.country ?? null, salesOpen: input.salesOpen, id: input.subjectId });
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
}

/** 결제 화면 route 와 같은 틀로 `checkoutPageContent` 를 그린다. 판매 문맥은 결과 페이지 진입점과 같은 값을 이 호출 동안만 끼운다. */
async function detailElement(
  input: AdUnlockScreenInput,
  now: Date,
  saleContextOfInput: (input: { locale: AppLocale; country: string | null; salesOpen?: boolean }) => SaleContext,
): Promise<JSX.Element> {
  const source = await import("@/server/global-launch/access-country-source");
  const { checkoutPageContent } = await import("@/components/checkout/checkout-page");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");

  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  if (input.salesOpen !== false) vi.stubEnv("GLOBAL_LAUNCH", "on");
  const ctx = saleContextOfInput({ locale: input.locale, country: input.country ?? null, salesOpen: input.salesOpen });
  const spy = vi.spyOn(source, "getSaleContext").mockResolvedValue(ctx);
  try {
    const content = await checkoutPageContent({ product: input.product, id: input.subjectId, locale: input.locale, now });
    return withI18nProvider(input.locale, createElement("main", { className: "mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20" }, content));
  } finally {
    spy.mockRestore();
  }
}

/** 요청을 만들고 `grant` 를 거쳐 열기 기록을 남긴다. `granted` 가 아니면 던진다. */
export async function seedAdUnlockForTest(
  input: { token: string; product: PremiumProduct; subjectId: string; unlockedAt: Date },
  store: AdUnlockStore = getAdUnlockStore(),
): Promise<void> {
  const requestId = newAdRequestId();
  await store.createRequest({
    requestId,
    token: input.token,
    product: input.product,
    subjectId: input.subjectId,
    locale: "ko",
    createdAt: input.unlockedAt,
  });
  const result = await store.grant({
    requestId,
    transactionId: `seed-${requestId}`,
    grantId: crypto.randomUUID(),
    now: input.unlockedAt,
  });
  if (result !== "granted") throw new Error(`seedAdUnlockForTest: grant 결과가 ${result} 다`);
}

/**
 * 시험 저장소에 그 KST 날짜의 `ad_unit` 대조 건수를 `count` 번 센다(ADR-0062 6절).
 * 저장소를 넘기지 않으면 `getAdUnlockStore()` 다. 세는 일은 저장소의 `countAdUnitMismatch` 가 하므로 그 구현이 채워져야 읽힌다(TASK-1).
 */
export function seedAdUnitMismatchForTest(
  kstDay: string,
  count: number,
  store: Pick<AdUnlockStore, "countAdUnitMismatch"> = getAdUnlockStore(),
): Promise<void> {
  const countAll = async () => {
    for (let i = 0; i < count; i += 1) await store.countAdUnitMismatch(kstDay);
  };
  return countAll();
}

type TcfCallback = (data: TcfData, success: boolean) => void;
type TcfWindow = Window & { __tcfapi?: (command: string, version: number, callback: TcfCallback, parameter?: unknown) => void };

/** 시험 TCF 대역의 공급사 번호다. Google 의 IAB 공급사 번호와 같다. */
const TCF_GOOGLE_VENDOR_ID = 755;
const TCF_PURPOSES = [1, 3, 4] as const;

/**
 * `window.__tcfapi` 대역을 심고 정리 함수를 돌려준다(ADR-0062 6절, 테스트 계획 N절 확인 요청 6).
 * `personalized` 면 `addEventListener` 콜백에 `tcloaded` 를 한 번 보내고 목적 1·3·4 와 공급사 755 동의를 그 값으로 준다.
 * `silent` 면 함수만 심고 어떤 명령에도 응답하지 않는다. 정리 함수는 심기 전 값을 되돌린다.
 */
export function installFakeTcfApi(opts: { personalized: boolean } | { silent: true }): () => void {
  if (typeof window === "undefined") throw new Error("installFakeTcfApi 는 jsdom 환경에서만 쓴다");
  const win = window as TcfWindow;
  const had = Object.prototype.hasOwnProperty.call(win, "__tcfapi");
  const previous = win.__tcfapi;
  let listenerId = 0;

  win.__tcfapi = (command, _version, callback) => {
    if ("silent" in opts) return;
    if (command !== "addEventListener" && command !== "getTCData") return;
    const consents = Object.fromEntries(TCF_PURPOSES.map((purpose) => [purpose, opts.personalized]));
    listenerId += 1;
    callback(
      {
        eventStatus: "tcloaded",
        gdprApplies: true,
        listenerId,
        purpose: { consents },
        vendor: { consents: { [TCF_GOOGLE_VENDOR_ID]: opts.personalized } },
      },
      true,
    );
  };

  return () => {
    if (had) win.__tcfapi = previous;
    else delete win.__tcfapi;
  };
}

export const GPT_SCRIPT_SELECTOR = `script[src="${GPT_SCRIPT_SRC}"]`;
