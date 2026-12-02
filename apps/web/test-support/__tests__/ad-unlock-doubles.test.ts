// @vitest-environment jsdom
/**
 * 광고 열기 시험 대역이 실제로 동작하는지 본다 (ADR-0062 6절 시험 도구, 테스트 계획 N절 확인 요청 5·6·8).
 * 인수 시험이 이 대역에 기대므로 대역이 비어 있으면 인수 시험이 엉뚱한 이유로 red 가 된다.
 */

import { afterEach, describe, expect, it } from "vitest";

import type { TcfData } from "@/lib/ad-unlock/consent-message";
import {
  AD_REWARDED_UNIT_PATH_ENV,
  AD_UNIT_PATH_PATTERN,
  MONETIZATION_MODE_ENV,
  isValidSsvAdUnit,
  networkCodeFromUnitPath,
} from "@/server/ad-unlock/mode";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import {
  TEST_SSV_AD_UNIT,
  adModeEnv,
  createTestSsvSigner,
  fakeRewardedAdDriver,
  installFakeTcfApi,
  seedAdUnitMismatchForTest,
} from "@/test-support/ad-unlock";
import { consentRootElement } from "@/test-support/consent";

type TcfWindow = Window & {
  __tcfapi?: (command: string, version: number, callback: (data: TcfData, success: boolean) => void, parameter?: unknown) => void;
};

function tcfWindow(): TcfWindow {
  return window as TcfWindow;
}

let cleanup: (() => void) | null = null;

afterEach(() => {
  cleanup?.();
  cleanup = null;
});

describe("SSV 서명 대역", () => {
  it("TEST_SSV_AD_UNIT 은 signedQuery 가 adUnit 을 받지 않을 때 쓰는 ad_unit 값이다", async () => {
    const signer = await createTestSsvSigner();
    const query = new URLSearchParams(signer.signedQuery({ customData: "req-1", transactionId: "tx-1" }));
    expect(query.get("ad_unit")).toBe(TEST_SSV_AD_UNIT);
  });

  it("badSignatureQuery 는 adUnit 을 받아 ad_unit 에 싣는다", async () => {
    const signer = await createTestSsvSigner();
    const query = new URLSearchParams(signer.badSignatureQuery({ customData: "req-1", transactionId: "tx-1", adUnit: "/9/other" }));
    expect(query.get("ad_unit")).toBe("/9/other");
    const plain = new URLSearchParams(signer.badSignatureQuery({ customData: "req-1", transactionId: "tx-1" }));
    expect(plain.get("ad_unit")).toBe(TEST_SSV_AD_UNIT);
  });
});

describe("adModeEnv", () => {
  it("'ad' 는 SSV 광고 단위 값을 TEST_SSV_AD_UNIT 으로 함께 넣는다", () => {
    const env = adModeEnv("ad");
    expect(env.MONETIZATION_MODE).toBe("ad");
    expect(env.AD_SSV_AD_UNIT).toBe(TEST_SSV_AD_UNIT);
    expect(AD_UNIT_PATH_PATTERN.test(env[AD_REWARDED_UNIT_PATH_ENV] ?? "")).toBe(true);
  });

  it("'ad-no-unit' 은 광고 단위 경로가, 'ad-no-ssv' 는 SSV 광고 단위 값이 비었다", () => {
    const noUnit = adModeEnv("ad-no-unit");
    expect(noUnit[MONETIZATION_MODE_ENV]).toBe("ad");
    expect(noUnit.AD_REWARDED_UNIT_PATH ?? "").toBe("");
    expect(noUnit.AD_SSV_AD_UNIT).toBe(TEST_SSV_AD_UNIT);

    const noSsv = adModeEnv("ad-no-ssv");
    expect(noSsv[MONETIZATION_MODE_ENV]).toBe("ad");
    expect(noSsv.AD_SSV_AD_UNIT ?? "").toBe("");
    expect(AD_UNIT_PATH_PATTERN.test(noSsv.AD_REWARDED_UNIT_PATH ?? "")).toBe(true);
  });

  it("'ad-check' 는 ad_check 모드와 두 광고 값, 32자 이상 점검 키를 넣는다", () => {
    const env = adModeEnv("ad-check");
    expect(env.MONETIZATION_MODE).toBe("ad_check");
    expect(AD_UNIT_PATH_PATTERN.test(env.AD_REWARDED_UNIT_PATH ?? "")).toBe(true);
    expect(env.AD_SSV_AD_UNIT).toBe(TEST_SSV_AD_UNIT);
    expect((env.AD_OPS_CHECK_KEY ?? "").length).toBeGreaterThanOrEqual(32);
  });

  it("'pay' 와 'unset' 은 그대로다", () => {
    expect(adModeEnv("pay")).toEqual({ MONETIZATION_MODE: "pay" });
    expect(adModeEnv("unset")).toEqual({});
  });
});

describe("fakeRewardedAdDriver", () => {
  it("prepare 마다 privacy 에 원소 하나를 남기고 calls·shows 꼴은 그대로다", async () => {
    const driver = fakeRewardedAdDriver("closed_after_grant");
    await driver.prepare({ unitPath: "/1/a", customData: "x" });
    await driver.prepare({
      unitPath: "/1/a",
      customData: "y",
      privacy: { nonPersonalizedAds: false, restrictDataProcessing: true, tagForAgeTreatment: 1 },
    });
    expect(driver.calls).toEqual([
      { unitPath: "/1/a", customData: "x" },
      { unitPath: "/1/a", customData: "y" },
    ]);
    expect(driver.privacy.length).toBe(driver.calls.length);
    expect(driver.privacy).toEqual([
      { nonPersonalizedAds: true, restrictDataProcessing: false },
      { nonPersonalizedAds: false, restrictDataProcessing: true, tagForAgeTreatment: 1 },
    ]);
    expect(driver.shows).toBe(0);
  });
});

describe("installFakeTcfApi", () => {
  it("silent 는 __tcfapi 를 심되 콜백을 부르지 않는다", () => {
    cleanup = installFakeTcfApi({ silent: true });
    const api = tcfWindow().__tcfapi;
    expect(typeof api).toBe("function");
    const received: TcfData[] = [];
    api?.("addEventListener", 2, (data) => received.push(data));
    expect(received).toEqual([]);
  });

  it("personalized 는 tcloaded 를 한 번 보내고 목적 1·3·4 와 공급사 755 를 그 값으로 준다", () => {
    cleanup = installFakeTcfApi({ personalized: true });
    const received: TcfData[] = [];
    tcfWindow().__tcfapi?.("addEventListener", 2, (data, success) => {
      expect(success).toBe(true);
      received.push(data);
    });
    expect(received).toHaveLength(1);
    const data = received[0];
    expect(data?.eventStatus).toBe("tcloaded");
    expect(data?.gdprApplies).toBe(true);
    expect([1, 3, 4].map((p) => data?.purpose.consents[p])).toEqual([true, true, true]);
    expect(data?.vendor.consents[755]).toBe(true);
  });

  it("personalized: false 면 동의 값이 거짓이고 정리 함수가 __tcfapi 를 걷는다", () => {
    const remove = installFakeTcfApi({ personalized: false });
    const received: TcfData[] = [];
    tcfWindow().__tcfapi?.("addEventListener", 2, (data) => received.push(data));
    expect(received[0]?.purpose.consents[1]).toBe(false);
    expect(received[0]?.vendor.consents[755]).toBe(false);
    remove();
    expect(tcfWindow().__tcfapi).toBeUndefined();
  });

  it("심기 전에 __tcfapi 가 있었으면 정리 함수가 그 함수로 되돌린다", () => {
    const original = () => {};
    tcfWindow().__tcfapi = original;
    const remove = installFakeTcfApi({ silent: true });
    expect(tcfWindow().__tcfapi).not.toBe(original);
    remove();
    expect(tcfWindow().__tcfapi).toBe(original);
    delete tcfWindow().__tcfapi;
  });
});

describe("mode.ts 꼴 판정", () => {
  it("isValidSsvAdUnit 은 1~200자의 영숫자·_./- 만 받는다", () => {
    expect(isValidSsvAdUnit(TEST_SSV_AD_UNIT)).toBe(true);
    expect(isValidSsvAdUnit("ca-app-pub_1.2/3")).toBe(true);
    expect(isValidSsvAdUnit("a".repeat(200))).toBe(true);
    expect(isValidSsvAdUnit("a".repeat(201))).toBe(false);
    expect(isValidSsvAdUnit("")).toBe(false);
    expect(isValidSsvAdUnit(undefined)).toBe(false);
    expect(isValidSsvAdUnit("/1/a b")).toBe(false);
    expect(isValidSsvAdUnit("/1/a?x=1")).toBe(false);
  });

  it("networkCodeFromUnitPath 는 단위 경로의 첫 조각을 낸다", () => {
    expect(networkCodeFromUnitPath("/1234567/crossfate_test_rewarded")).toBe("1234567");
    expect(networkCodeFromUnitPath("/22/a/b")).toBe("22");
  });
});

describe("consentRootElement", () => {
  it("광고 모드면 adReady 를 켜고 결제 모드면 끈다. 지역은 resolveAdRegion 값이다", () => {
    const geo = { country: "KR", subdivision: null };
    const ad = consentRootElement({ env: adModeEnv("ad"), geo, adConsent: null, analyticsConsent: null, locale: "ko" });
    expect(ad.props).toMatchObject({ adReady: true, adRegion: "other", initialAdConsent: null, measurementId: "G-TEST1234", locale: "ko" });
    const pay = consentRootElement({ env: adModeEnv("pay"), geo, adConsent: "granted", analyticsConsent: "denied", locale: "en" });
    expect(pay.props).toMatchObject({ adReady: false, initialAdConsent: "granted", initialConsent: "denied", locale: "en" });
  });
});

describe("seedAdUnitMismatchForTest", () => {
  it("넘긴 저장소에 그날 건수만큼 countAdUnitMismatch 를 부른다", async () => {
    const store = createMemoryAdUnlockStore();
    const days: string[] = [];
    const counting = { ...store, countAdUnitMismatch: async (day: string) => void days.push(day) };
    await seedAdUnitMismatchForTest("2026-12-02", 3, counting);
    expect(days).toEqual(["2026-12-02", "2026-12-02", "2026-12-02"]);
  });
});
