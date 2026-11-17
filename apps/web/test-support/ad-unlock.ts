/**
 * 광고 열기 시험 대역이다 (ADR-0037 6절). 인수 시험과 비인수 시험이 함께 쓴다.
 *
 * `adUnlockScreenElement` 만 스텁이다(빈 `<div />`). TASK-3 이 운영 route 렌더로 채운다.
 * SSV 쿼리 꼴은 `context/TASK-0a.md` 4절 S4a 주를 따른다. 실제 Google 꼴과 다르면 TASK-1 이 이 대역과 함께 맞춘다.
 */

import { createPrivateKey, sign } from "node:crypto";

import { createElement, type JSX } from "react";

import { GPT_SCRIPT_SRC, type RewardedAdDriver, type RewardedAdOutcome } from "@/components/ad-unlock/rewarded-ad";
import type { AppLocale } from "@/i18n/config";
import { AD_REWARDED_UNIT_PATH_ENV, MONETIZATION_MODE_ENV } from "@/server/ad-unlock/mode";
import type { SsvKeySource } from "@/server/ad-unlock/ssv";
import { getAdUnlockStore, type AdUnlockStore } from "@/server/ad-unlock/store";
import { newAdRequestId } from "@/server/ad-unlock/token";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";

/** 시험 광고 단위 경로다. */
const TEST_UNIT_PATH = "/1234567/crossfate_test_rewarded";
const TEST_AD_NETWORK = "5450213213286189855";
const TEST_KEY_ID = "3335741209";
/** 서명 대상 `timestamp` 기본값이다. 실행 시각에 따라 쿼리가 바뀌지 않게 고정한다. */
const DEFAULT_TIMESTAMP_MS = Date.UTC(2026, 11, 1, 3, 0, 0);

export interface TestSsvSigner {
  keySource: SsvKeySource;
  keyId: string;
  /** `?` 없는 쿼리 문자열이다. 끝 두 칸이 `signature`·`key_id` 다. */
  signedQuery(input: { customData: string; transactionId: string; adUnit?: string; timestampMs?: number }): string;
  badSignatureQuery(input: { customData: string; transactionId: string }): string;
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

/** 배열이면 호출마다 차례로 쓰고 끝 값을 되풀이한다. 받은 입력은 `calls` 에 쌓인다. */
export function fakeRewardedAdDriver(
  script: FakeAdScript | readonly FakeAdScript[],
): RewardedAdDriver & { calls: { unitPath: string; customData: string }[] } {
  const scripts: readonly FakeAdScript[] = typeof script === "string" ? [script] : script;
  const calls: { unitPath: string; customData: string }[] = [];
  return {
    calls,
    async show(input) {
      const index = Math.min(calls.length, scripts.length - 1);
      calls.push({ unitPath: input.unitPath, customData: input.customData });
      const next = scripts[index];
      if (next === undefined) throw new Error("fakeRewardedAdDriver 에 결과를 하나 이상 넘겨야 한다");
      return outcomeOf(next);
    },
  };
}

/** `ad` 는 시험 광고 단위 경로를 함께 넣는다. `pay` 는 스위치만, `unset` 은 빈 환경이다. */
export function adModeEnv(mode: "pay" | "ad" | "unset"): Readonly<Record<string, string | undefined>> {
  if (mode === "ad") return { [MONETIZATION_MODE_ENV]: "ad", [AD_REWARDED_UNIT_PATH_ENV]: TEST_UNIT_PATH };
  if (mode === "pay") return { [MONETIZATION_MODE_ENV]: "pay" };
  return {};
}

export interface AdUnlockScreenInput {
  screen: "result" | "match" | "detail";
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  country?: string | null;
  salesOpen?: boolean;
  mode: "pay" | "ad" | "unset";
  adUnlockToken?: string | null;
  now?: Date;
  stores?: { adUnlock?: AdUnlockStore; purchases?: PurchaseStore };
  driver?: RewardedAdDriver;
}

/** 스텁이다. 빈 `<div />` 를 낸다. */
export async function adUnlockScreenElement(input: AdUnlockScreenInput): Promise<JSX.Element> {
  void input;
  return createElement("div");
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

export const GPT_SCRIPT_SELECTOR = `script[src="${GPT_SCRIPT_SRC}"]`;
