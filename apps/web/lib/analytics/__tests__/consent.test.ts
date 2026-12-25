import { describe, expect, it } from "vitest";
import { consentCookieString, gaCookieNames, readAnalyticsConsent } from "../consent";

describe("예전 이름의 동의 쿠키", () => {
  it("예전에 허용한 값은 고르지 않은 것으로 읽고 거부한 값은 그대로 따른다", () => {
    expect(readAnalyticsConsent("analytics_consent=granted")).toBeNull();
    expect(readAnalyticsConsent("analytics_consent=denied")).toBe("denied");
  });

  it("새 쿠키가 있으면 예전 쿠키를 보지 않는다", () => {
    expect(readAnalyticsConsent("analytics_consent=denied; analytics_consent_2=granted")).toBe("granted");
  });
});

describe("readAnalyticsConsent", () => {
  it("여러 쿠키 가운데 동의 쿠키 값을 읽는다", () => {
    expect(readAnalyticsConsent("a=1; analytics_consent_2=granted; b=2")).toBe("granted");
    expect(readAnalyticsConsent("analytics_consent_2=denied")).toBe("denied");
  });

  it("이름만 비슷한 쿠키와 알 수 없는 값은 받지 않는다", () => {
    expect(readAnalyticsConsent("xanalytics_consent_2=granted")).toBeNull();
    expect(readAnalyticsConsent("analytics_consent_2=maybe")).toBeNull();
  });

  it("쿠키 문자열이 비어 있으면 null 을 돌려준다", () => {
    expect(readAnalyticsConsent("")).toBeNull();
  });
});

describe("consentCookieString", () => {
  it("보안 연결이 아니면 Secure 없이 180일 유효 쿠키 문자열을 만든다", () => {
    expect(consentCookieString("granted", false)).toBe(
      "analytics_consent_2=granted; Path=/; Max-Age=15552000; SameSite=Lax",
    );
  });

  it("보안 연결이면 끝에 Secure 를 붙인다", () => {
    expect(consentCookieString("denied", true)).toBe(
      "analytics_consent_2=denied; Path=/; Max-Age=15552000; SameSite=Lax; Secure",
    );
  });
});

describe("gaCookieNames", () => {
  it("이름이 _ga 로 시작하는 쿠키 이름만 돌려준다", () => {
    expect(gaCookieNames("_ga=1; _ga_ABC123=2; ga_x=3; analytics_consent_2=granted")).toEqual(["_ga", "_ga_ABC123"]);
  });

  it("쿠키 문자열이 비어 있으면 빈 배열을 돌려준다", () => {
    expect(gaCookieNames("")).toEqual([]);
  });
});
