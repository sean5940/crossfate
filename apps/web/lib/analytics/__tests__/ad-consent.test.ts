// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";

import { AD_CONSENT_COOKIE, AD_CONSENT_EVENT, adConsentCookieString, readAdConsent } from "../ad-consent";
import { getAdConsent, resetAdConsentForTest, setAdConsent, subscribeAdConsent } from "../ad-consent-client";
import { seedAdConsentForTest } from "@/test-support/ad-unlock";

afterEach(() => {
  seedAdConsentForTest(null);
  resetAdConsentForTest();
});

describe("광고 동의 쿠키", () => {
  it("ad consent cookie read and write", () => {
    expect(AD_CONSENT_COOKIE).toBe("ad_consent");
    expect(AD_CONSENT_EVENT).toBe("ad-consent");
    expect(readAdConsent("ad_consent=granted")).toBe("granted");
    expect(readAdConsent("a=1; ad_consent=denied; b=2")).toBe("denied");
    expect(readAdConsent("ad_consent=maybe")).toBeNull();
    expect(readAdConsent("analytics_consent_2=granted")).toBeNull();
    expect(readAdConsent("")).toBeNull();
    expect(adConsentCookieString("granted", false)).toBe("ad_consent=granted; Path=/; Max-Age=15552000; SameSite=Lax");
    expect(adConsentCookieString("denied", true)).toBe("ad_consent=denied; Path=/; Max-Age=15552000; SameSite=Lax; Secure");
  });

  it("seedAdConsentForTest 로 쓴 쿠키를 getAdConsent 가 그대로 읽고 null 이면 지운다", () => {
    expect(getAdConsent()).toBeNull();
    seedAdConsentForTest("denied");
    expect(getAdConsent()).toBe("denied");
    seedAdConsentForTest("granted");
    expect(getAdConsent()).toBe("granted");
    seedAdConsentForTest(null);
    expect(getAdConsent()).toBeNull();
  });

  it("seedAdConsentForTest 는 ad-consent 이벤트를 내지 않는다", () => {
    const received: unknown[] = [];
    subscribeAdConsent((value) => received.push(value));
    seedAdConsentForTest("granted");
    expect(received).toEqual([]);
  });

  it("setAdConsent 는 쿠키를 쓰고 구독자에게 새 값을 알리며 구독을 풀면 더 알리지 않는다", () => {
    const received: unknown[] = [];
    const unsubscribe = subscribeAdConsent((value) => received.push(value));
    expect(setAdConsent("granted")).toEqual({ persisted: true });
    expect(getAdConsent()).toBe("granted");
    unsubscribe();
    setAdConsent("denied");
    expect(getAdConsent()).toBe("denied");
    expect(received).toEqual(["granted"]);
  });

  it("resetAdConsentForTest 는 남은 구독을 모두 푼다", () => {
    const received: unknown[] = [];
    subscribeAdConsent((value) => received.push(value));
    resetAdConsentForTest();
    setAdConsent("granted");
    expect(received).toEqual([]);
  });
});
