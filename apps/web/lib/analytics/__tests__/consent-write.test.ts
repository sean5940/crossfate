// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cookieDomainCandidates,
  getConsent,
  resetConsentForTest,
  setConsent,
  withdrawAnalytics,
} from "../consent-client";

const TEST_ID = "G-TEST1234";
const DISABLE_KEY = `ga-disable-${TEST_ID}`;

function disableFlag(): unknown {
  return (window as unknown as Record<string, unknown>)[DISABLE_KEY];
}

function expireEverywhere(name: string): void {
  document.cookie = `${name}=; Path=/; Max-Age=0`;
  document.cookie = `${name}=; Path=/; Max-Age=0; Domain=crossfate.app`;
}

beforeEach(() => {
  process.env.GA4_MEASUREMENT_ID = TEST_ID;
});

afterEach(() => {
  vi.restoreAllMocks();
  resetConsentForTest();
  delete process.env.GA4_MEASUREMENT_ID;
  delete (window as unknown as Record<string, unknown>)[DISABLE_KEY];
  for (const name of ["analytics_consent", "_ga", `_ga_${TEST_ID.slice(2)}`]) expireEverywhere(name);
  window.history.pushState({}, "", "/");
});

describe("setConsent 저장", () => {
  it("허용을 저장하면 180일 쿠키를 쓰고 저장됐다고 돌려준다", () => {
    const written = vi.spyOn(document, "cookie", "set");
    const result = setConsent("granted");
    expect(result).toEqual({ persisted: true });
    expect(written).toHaveBeenCalledWith(expect.stringContaining("analytics_consent=granted"));
    expect(written).toHaveBeenCalledWith(expect.stringContaining("Max-Age=15552000"));
  });

  it("쿠키 쓰기가 막힌 브라우저에서 저장하면 저장 못 했다고 돌려주고 같은 경로에서는 그 값을 쓴다", () => {
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    const result = setConsent("granted");
    expect(result).toEqual({ persisted: false });
    expect(getConsent()).toBe("granted");
  });

  it("쿠키 쓰기가 막힌 브라우저에서 다른 경로로 옮기면 저장 못 한 동의는 없는 것으로 읽는다", () => {
    vi.spyOn(document, "cookie", "set").mockImplementation(() => {});
    setConsent("granted");
    window.history.pushState({}, "", "/other");
    expect(getConsent()).toBeNull();
  });
});

describe("setConsent 거부로 거두기", () => {
  function seedGrantedWithGaCookies(): void {
    document.cookie = "analytics_consent=granted; Path=/";
    document.cookie = "_ga=host-only; Path=/";
    document.cookie = "_ga=parent; Path=/; Domain=crossfate.app";
    document.cookie = `_ga_${TEST_ID.slice(2)}=parent; Path=/; Domain=crossfate.app`;
  }

  it("허용 뒤 거부하면 거부 쿠키를 쓰는 시점에 이미 수집 끄기 표지가 켜져 있다", () => {
    seedGrantedWithGaCookies();
    let flagWhenDeniedWritten: unknown = "쓰지 않음";
    const original = Object.getOwnPropertyDescriptor(Document.prototype, "cookie")!;
    vi.spyOn(document, "cookie", "set").mockImplementation((text: string) => {
      if (text.startsWith("analytics_consent=denied")) flagWhenDeniedWritten = disableFlag();
      original.set!.call(document, text);
    });
    setConsent("denied");
    expect(flagWhenDeniedWritten).toBe(true);
  });

  it("허용 뒤 거부하면 호스트 전용과 상위 도메인의 _ga 쿠키가 지워지고 거부 쿠키는 남는다", () => {
    seedGrantedWithGaCookies();
    setConsent("denied");
    expect(document.cookie).not.toContain("_ga");
    expect(getConsent()).toBe("denied");
  });

  it("동의한 적 없이 거부하면 수집 끄기 표지를 켜지 않는다", () => {
    setConsent("denied");
    expect(disableFlag()).toBeUndefined();
  });

  it("측정 ID 가 없으면 거두어도 수집 끄기 표지를 만들지 않고 오류도 던지지 않는다", () => {
    const before = Object.keys(window).filter((key) => key.startsWith("ga-disable"));
    expect(() => withdrawAnalytics(null)).not.toThrow();
    const after = Object.keys(window).filter((key) => key.startsWith("ga-disable"));
    expect(after).toEqual(before);
  });
});

describe("cookieDomainCandidates", () => {
  it("서브도메인 호스트는 자신과 라벨이 둘 이상인 상위 도메인을 모두 돌려준다", () => {
    expect(cookieDomainCandidates("a.b.crossfate.app")).toEqual([
      "a.b.crossfate.app",
      "b.crossfate.app",
      "crossfate.app",
    ]);
  });

  it("localhost 와 IP 주소 호스트는 후보가 없다", () => {
    expect(cookieDomainCandidates("localhost")).toEqual([]);
    expect(cookieDomainCandidates("127.0.0.1")).toEqual([]);
  });
});
