/**
 * gtag 대역 시험 도움 모듈이다 (ADR-0024 6절 `installGtagProbe`). 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 집지 않는다.
 *
 * jsdom 환경에서 동의 쿠키와 `window.gtag` 대역을 놓는다. window 가 없는 node 환경에서는 던진다.
 * 기본값은 이 파일이 정했다: `consent` 생략은 쿠키 없음, `measurementId` 생략은 "G-TEST0000"(null 이면 환경 값을 지움),
 * `callbackDelayMs` 생략은 0(null 이면 `event_callback` 을 부르지 않아 GA4 차단을 흉내), `blockCookieWrites` 생략은 거짓.
 * `blockCookieWrites` 가 참이면 `document.cookie` 쓰기를 버려 저장 실패를 흉내 낸다.
 * 버리는 것은 앱 코드가 `document.cookie` 로 하는 쓰기뿐이다. 이 대역의 `grantConsent`·`denyConsent`·`restore` 는
 * 원래 접근자로 직접 쓰므로 막는 동안에도 쿠키가 바뀐다. 저장 실패를 보는 시험은 이 셋으로 동의를 올리지 않는다.
 */

import { ANALYTICS_CONSENT_COOKIE, ANALYTICS_CONSENT_EVENT, type AnalyticsConsent } from "@/lib/analytics/consent";
import { GA4_MEASUREMENT_ENV } from "@/lib/analytics/measurement-id";

export interface GtagCall {
  command: string;
  name?: string;
  params?: Record<string, unknown>;
}

interface GtagProbeOptions {
  consent?: AnalyticsConsent;
  measurementId?: string | null;
  callbackDelayMs?: number | null;
  blockCookieWrites?: boolean;
}

interface GtagProbe {
  calls: GtagCall[];
  grantConsent(): void;
  denyConsent(): void;
  restore(): void;
}

const DEFAULT_MEASUREMENT_ID = "G-TEST0000";

function cookieDescriptor(): PropertyDescriptor {
  const descriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  if (!descriptor?.get || !descriptor.set) throw new Error("document.cookie 접근자를 찾지 못했습니다");
  return descriptor;
}

export function installGtagProbe(options: GtagProbeOptions = {}): GtagProbe {
  if (typeof window === "undefined") throw new Error("installGtagProbe 는 jsdom 환경에서만 쓴다");

  const { consent = null, measurementId = DEFAULT_MEASUREMENT_ID, callbackDelayMs = 0, blockCookieWrites = false } = options;
  const native = cookieDescriptor();
  const writeCookie = (cookie: string) => native.set!.call(document, cookie);
  const calls: GtagCall[] = [];
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const previousEnv = process.env[GA4_MEASUREMENT_ENV];
  if (measurementId === null) delete process.env[GA4_MEASUREMENT_ENV];
  else process.env[GA4_MEASUREMENT_ENV] = measurementId;

  const saveConsent = (value: "granted" | "denied") => writeCookie(`${ANALYTICS_CONSENT_COOKIE}=${value}; Path=/`);
  if (consent !== null) saveConsent(consent);

  if (blockCookieWrites) {
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get: () => native.get!.call(document) as string,
      set: () => undefined,
    });
  }

  (window as unknown as { gtag: (...args: unknown[]) => void }).gtag = (command: unknown, name?: unknown, params?: unknown) => {
    const call: GtagCall = { command: String(command) };
    if (typeof name === "string") call.name = name;
    if (params !== undefined && typeof params === "object" && params !== null) call.params = params as Record<string, unknown>;
    calls.push(call);

    const callback = call.params?.event_callback;
    if (typeof callback === "function" && callbackDelayMs !== null) {
      const timer = setTimeout(() => {
        timers.delete(timer);
        (callback as () => void)();
      }, callbackDelayMs);
      timers.add(timer);
    }
  };

  const announce = (value: "granted" | "denied") => {
    saveConsent(value);
    window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: value }));
  };

  return {
    calls,
    grantConsent: () => announce("granted"),
    denyConsent: () => announce("denied"),
    restore() {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      delete (window as unknown as { gtag?: unknown }).gtag;
      if (blockCookieWrites) delete (document as unknown as { cookie?: unknown }).cookie;
      writeCookie(`${ANALYTICS_CONSENT_COOKIE}=; Path=/; Max-Age=0`);
      if (previousEnv === undefined) delete process.env[GA4_MEASUREMENT_ENV];
      else process.env[GA4_MEASUREMENT_ENV] = previousEnv;
    },
  };
}
