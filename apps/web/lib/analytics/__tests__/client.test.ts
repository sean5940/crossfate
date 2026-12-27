// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushQueuedEvents, resetAnalyticsForTest, trackEvent, trackEventThen } from "../client";
import { resetConsentForTest } from "../consent-client";
import { installGtagProbe } from "./gtag-probe";

let probe: ReturnType<typeof installGtagProbe> | null = null;

function install(options: Parameters<typeof installGtagProbe>[0]) {
  probe = installGtagProbe(options);
  return probe;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  probe?.restore();
  probe = null;
  resetAnalyticsForTest();
  resetConsentForTest();
  window.history.replaceState(null, "", "/");
  vi.useRealTimers();
});

describe("trackEvent", () => {
  it("동의한 방문자는 이벤트 이름과 허용 매개변수와 정리한 주소로 한 건을 즉시 보낸다", () => {
    const { calls } = install({ consent: "granted" });
    trackEvent("home_view", { layout: "dashboard" });
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      command: "event",
      name: "home_view",
      params: { layout: "dashboard", page_title: "home" },
    });
  });

  it("허용 목록 밖 값이면 동의했어도 보내지 않는다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { calls } = install({ consent: "granted" });
    trackEvent("home_card_click", { card: "birth" } as never);
    expect(calls).toHaveLength(0);
  });

  it("동의를 거부했으면 보내지도 줄에 넣지도 않는다", () => {
    const { calls, grantConsent } = install({ consent: "denied" });
    trackEvent("home_view", { layout: "dashboard" });
    grantConsent();
    expect(calls).toHaveLength(0);
  });

  it("측정 ID 가 없으면 동의했어도 보내지 않는다", () => {
    const { calls } = install({ consent: "granted", measurementId: null });
    trackEvent("home_view", { layout: "dashboard" });
    expect(calls).toHaveLength(0);
  });

  it("동의 여부가 아직 없으면 줄에만 두었다가 허용 알림이 오면 한 건을 보낸다", () => {
    const { calls, grantConsent } = install({});
    trackEvent("home_view", { layout: "dashboard" });
    expect(calls).toHaveLength(0);
    grantConsent();
    expect(calls).toHaveLength(1);
  });

  it("동의를 고르기 전의 줄은 앱 안에서 화면을 옮기면 버린다", () => {
    const { calls, grantConsent } = install({});
    window.history.replaceState(null, "", "/ko");
    trackEvent("home_view", { layout: "dashboard" });
    trackEvent("home_card_click", { card: "group" });
    window.history.pushState(null, "", "/birth");
    grantConsent();
    expect(calls).toHaveLength(0);
  });

  it("옮긴 화면에서 쌓인 것은 허용하면 그 화면의 주소로 나간다", () => {
    const { calls, grantConsent } = install({});
    window.history.replaceState(null, "", "/ko");
    trackEvent("home_card_click", { card: "group" });
    window.history.pushState(null, "", "/birth");
    trackEvent("home_card_click", { card: "match" });
    grantConsent();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.params).toMatchObject({ card: "match", page_location: `${window.location.origin}/birth`, page_title: "birth" });
  });

  it("허용한 뒤 gtag 를 기다리던 것은 화면을 옮겨도 버리지 않고 난 화면의 주소로 보낸다", () => {
    const { calls } = install({ consent: "granted" });
    const gtag = (window as unknown as { gtag: unknown }).gtag;
    delete (window as unknown as { gtag?: unknown }).gtag;
    window.history.replaceState(null, "", "/ko");
    trackEvent("home_card_click", { card: "personal" });
    window.history.pushState(null, "", "/birth");
    (window as unknown as { gtag: unknown }).gtag = gtag;
    flushQueuedEvents();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.params).toMatchObject({ page_location: `${window.location.origin}/ko`, page_title: "home" });
  });

  it("동의 여부가 없는 채로 거부 알림이 오면 줄을 비워 이후 허용에도 보내지 않는다", () => {
    const { calls, denyConsent, grantConsent } = install({});
    trackEvent("home_view", { layout: "dashboard" });
    denyConsent();
    grantConsent();
    expect(calls).toHaveLength(0);
  });

  it("허용했지만 gtag 가 아직 없으면 줄에 두었다가 flushQueuedEvents 에서 보낸다", () => {
    const { calls } = install({ consent: "granted" });
    const gtag = (window as unknown as { gtag: unknown }).gtag;
    delete (window as unknown as { gtag?: unknown }).gtag;
    trackEvent("home_view", { layout: "dashboard" });
    (window as unknown as { gtag: unknown }).gtag = gtag;
    flushQueuedEvents();
    expect(calls).toHaveLength(1);
  });

  it("허용 뒤 gtag 를 기다리던 줄은 거두면 비워져 다시 허용해도 보내지 않는다", () => {
    const { calls, denyConsent, grantConsent } = install({ consent: "granted" });
    const gtag = (window as unknown as { gtag: unknown }).gtag;
    delete (window as unknown as { gtag?: unknown }).gtag;
    trackEvent("home_view", { layout: "dashboard" });
    denyConsent();
    (window as unknown as { gtag: unknown }).gtag = gtag;
    grantConsent();
    flushQueuedEvents();
    expect(calls).toHaveLength(0);
  });

  it("gtag 가 던져도 부른 쪽에 예외를 올리지 않는다", () => {
    install({ consent: "granted" });
    (window as unknown as { gtag: unknown }).gtag = () => {
      throw new Error("차단됨");
    };
    expect(() => trackEvent("home_view", { layout: "dashboard" })).not.toThrow();
  });
});

describe("trackEventThen", () => {
  it("전송 콜백이 먼저 오면 이동 함수를 한 번만 부르고 이어진 타이머로 다시 부르지 않는다", () => {
    const { calls } = install({ consent: "granted", callbackDelayMs: 50 });
    const next = vi.fn();
    trackEventThen("home_card_click", { card: "group" }, next);
    expect(calls[0]?.params).toMatchObject({ card: "group", event_timeout: 300, transport_type: "beacon" });
    expect(next).not.toHaveBeenCalled();
    vi.advanceTimersByTime(50);
    expect(next).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("전송 콜백이 오지 않으면 대기 시간이 지난 뒤 이동 함수를 한 번 부른다", () => {
    install({ consent: "granted", callbackDelayMs: null });
    const next = vi.fn();
    trackEventThen("home_card_click", { card: "match" }, next);
    vi.advanceTimersByTime(299);
    expect(next).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("보낼 수 없는 상태(동의 거부)면 기다리지 않고 이동 함수를 바로 한 번 부른다", () => {
    const { calls } = install({ consent: "denied" });
    const next = vi.fn();
    trackEventThen("home_card_click", { card: "personal" }, next);
    expect(next).toHaveBeenCalledTimes(1);
    expect(calls).toHaveLength(0);
  });

  it("gtag 가 던지면 이동 함수를 바로 한 번 부른다", () => {
    install({ consent: "granted" });
    (window as unknown as { gtag: unknown }).gtag = () => {
      throw new Error("차단됨");
    };
    const next = vi.fn();
    trackEventThen("home_card_click", { card: "personal" }, next);
    vi.advanceTimersByTime(1000);
    expect(next).toHaveBeenCalledTimes(1);
  });
});
