// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { ANALYTICS_CONSENT_EVENT } from "../consent";
import { getConsent, resetConsentForTest, subscribeConsent } from "../consent-client";

afterEach(() => {
  resetConsentForTest();
  document.cookie = "analytics_consent_2=; Path=/; Max-Age=0";
});

describe("getConsent", () => {
  it("동의 쿠키가 granted 이면 granted 를 돌려준다", () => {
    document.cookie = "analytics_consent_2=granted; Path=/";
    expect(getConsent()).toBe("granted");
  });

  it("동의 쿠키가 없으면 null 을 돌려준다", () => {
    expect(getConsent()).toBeNull();
  });
});

describe("subscribeConsent", () => {
  it("동의 알림이 오면 그때 읽은 동의 값으로 듣는 쪽을 부른다", () => {
    const listener = vi.fn();
    subscribeConsent(listener);
    document.cookie = "analytics_consent_2=denied; Path=/";
    window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT));
    expect(listener).toHaveBeenCalledExactlyOnceWith("denied");
  });

  it("구독을 풀면 이후 알림에 듣는 쪽을 부르지 않는다", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeConsent(listener);
    unsubscribe();
    window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT));
    expect(listener).not.toHaveBeenCalled();
  });

  it("시험 초기화를 부르면 남은 구독이 모두 풀린다", () => {
    const listener = vi.fn();
    subscribeConsent(listener);
    resetConsentForTest();
    window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT));
    expect(listener).not.toHaveBeenCalled();
  });
});
