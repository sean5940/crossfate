/**
 * 언어 신호 비콘을 jsdom 에 그리는 도우미다. 분석 이벤트는 gtag 가짜로만 받는다.
 *
 * 비콘은 앞 경로를 모듈 상태에 둘 수 있다. 루트 레이아웃이 언어를 넘을 때 다시 마운트되기 때문이다.
 * 그래서 화면을 새로 열 때마다 모듈을 다시 불러와 새 문서처럼 시작한다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, vi } from "vitest";

import type { LocaleSignalBeacon } from "@/components/analytics/LocaleSignalBeacon";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import type { AnalyticsConsent } from "@/lib/analytics/consent";

import { byKey, epicKey } from "../../../../integration_test/acceptance/epic-20261102/support/keys";
import { React } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";

export const LOCALE_EVENTS = ["locale_auto_route", "locale_switch", "locale_pref_ignored"] as const;

const MEASUREMENT_ID = "G-TEST0000";
const OPEN = ["ko", "en"] as const;
/** gtag 로 보낼 때 전송 모듈이 모든 이벤트에 붙이는 칸이다. 이벤트 매개변수를 견줄 때 뺀다. */
const TRANSPORT_PARAMS = [
  "page_location",
  "page_referrer",
  "page_title",
  "event_callback",
  "event_timeout",
  "transport_type",
];

type Probe = ReturnType<typeof installGtagProbe>;
export interface SentEvent {
  name: string;
  params: Record<string, unknown>;
}

const cleanups: Array<() => void> = [];

/** `afterEach` 에서 부른다. 다음 시험이 새 브라우저처럼 시작한다. */
export function closePages(): void {
  cleanup();
  for (const undo of cleanups.splice(0).reverse()) undo();
  for (const meta of document.querySelectorAll('meta[name="cf-locale-signal"]')) meta.remove();
  for (const script of document.querySelectorAll('script[src*="googletagmanager"]')) script.remove();
  delete (window as unknown as { dataLayer?: unknown }).dataLayer;
  document.cookie = "cf_locale=; Path=/; Max-Age=0";
  window.history.replaceState(null, "", "/");
}

export interface PageOptions {
  /** 조각까지 적은 주소다. */
  url: string;
  consent: AnalyticsConsent;
  /** 문서 머리에 둘 신호 meta 의 content 다. */
  meta?: string;
  openLocales?: readonly ("ko" | "en" | "ja")[];
  /** 동의 배너까지 그린다. */
  withBanner?: boolean;
}

export interface BeaconPage {
  probe: Probe;
  /** 같은 화면을 다시 그린다. */
  redraw(): Promise<void>;
  /** 라우터가 화면 안에서 이동한 것처럼 주소를 바꾸고 다시 그린다. */
  navigate(path: string): Promise<void>;
  /** 언어가 바뀌는 이동이다. 루트 레이아웃이 갈리므로 같은 모듈의 비콘을 떼고 새로 붙인다. */
  navigateWithRemount(path: string): Promise<void>;
  acceptOnBanner(): Promise<void>;
  /** 분석 도구로 나간 이벤트 전부다. 동의 제공자가 gtag 를 새로 깔면 dataLayer 로 나가므로 둘을 합친다. */
  events(): SentEvent[];
  /** gtag 가짜와 dataLayer 가 받은 것의 수다. 이벤트가 아닌 부름도 센다. */
  gtagCalls(): number;
}

function dataLayerItems(): ArrayLike<unknown>[] {
  return (window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? [];
}

function sentEvent(name: unknown, params: unknown): SentEvent {
  const own = Object.entries((params ?? {}) as Record<string, unknown>).filter(([key]) => !TRANSPORT_PARAMS.includes(key));
  return { name: String(name), params: Object.fromEntries(own) };
}

/** `child` 를 주면 비콘 자리에 그것을 그린다. 도구 대조 시험이 쓴다. */
export async function openPage(options: PageOptions, child?: () => ReactElement | null): Promise<BeaconPage> {
  vi.resetModules();
  window.history.replaceState(null, "", options.url);
  if (options.meta !== undefined) {
    const meta = document.createElement("meta");
    meta.setAttribute("name", "cf-locale-signal");
    meta.setAttribute("content", options.meta);
    document.head.append(meta);
  }
  const probe = installGtagProbe({ consent: options.consent, measurementId: MEASUREMENT_ID });
  cleanups.push(() => probe.restore());

  const beacon = await import("@/components/analytics/LocaleSignalBeacon");
  const provider = options.withBanner ? await import("@/components/analytics/ConsentProvider") : null;
  const tree = (): ReactElement => {
    const inner = child
      ? child()
      : React.createElement(beacon.LocaleSignalBeacon as typeof LocaleSignalBeacon, { open: options.openLocales ?? OPEN });
    if (provider === null) return React.createElement(React.Fragment, null, inner);
    return React.createElement(provider.ConsentProvider, {
      initialConsent: options.consent,
      measurementId: MEASUREMENT_ID,
      siteOrigin: "https://crossfate.app",
      locale: "ko",
      children: inner,
    });
  };

  const flush = () => act(async () => undefined);
  let view = render(tree());
  await flush();

  return {
    probe,
    async redraw() {
      view.rerender(tree());
      await flush();
    },
    async navigate(path) {
      window.history.pushState(null, "", path);
      view.rerender(tree());
      await flush();
    },
    async navigateWithRemount(path) {
      window.history.pushState(null, "", path);
      view.unmount();
      view = render(tree());
      await flush();
    },
    async acceptOnBanner() {
      const button = byKey(document, epicKey("05.accept_button"));
      expect(button, "동의 배너의 허용 단추").not.toBeNull();
      fireEvent.click(button as Element);
      await flush();
    },
    events() {
      const direct = probe.calls.filter((call) => call.command === "event").map((call) => sentEvent(call.name, call.params));
      const layered = dataLayerItems().filter((item) => item[0] === "event").map((item) => sentEvent(item[1], item[2]));
      return [...direct, ...layered];
    },
    gtagCalls: () => probe.calls.length + dataLayerItems().length,
  };
}

/** 언어 이벤트만 골라 낸다. */
export function localeEvents(page: BeaconPage): SentEvent[] {
  return page.events().filter((event) => (LOCALE_EVENTS as readonly string[]).includes(event.name));
}

export function signalMetaCount(): number {
  return document.querySelectorAll('meta[name="cf-locale-signal"]').length;
}

export function localeCookie(): string | null {
  const pair = document.cookie.split("; ").find((item) => item.startsWith("cf_locale="));
  return pair === undefined ? null : pair.slice("cf_locale=".length);
}

/** 지금부터 `document.cookie` 에 쓰는 `cf_locale` 문자열을 모은다. 쓰기는 그대로 일어난다. */
export function recordLocaleCookieWrites(): string[] {
  const native = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  if (!native?.get || !native.set) throw new Error("document.cookie 접근자를 찾지 못했습니다");
  const writes: string[] = [];
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get: () => native.get!.call(document) as string,
    set: (value: string) => {
      if (value.startsWith("cf_locale=")) writes.push(value);
      native.set!.call(document, value);
    },
  });
  cleanups.push(() => delete (document as unknown as { cookie?: unknown }).cookie);
  return writes;
}
