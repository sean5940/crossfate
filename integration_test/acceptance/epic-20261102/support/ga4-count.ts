/**
 * GA4 요청 세기와 「새 문서처럼 초기화」 도우미다 (테스트 계획 1절 「동의 문맥」·4절).
 *
 * jsdom 은 바깥 스크립트를 내려받지 않아 gtag.js 가 돌지 않는다. 그래서 GA4 요청은 아래 셋의 합으로 센다.
 * - (ㄱ) `src` 가 `https://www.googletagmanager.com/gtag/js` 로 시작하는 `script` 요소 수
 * - (ㄴ) `window.dataLayer` 에 쌓인 항목 가운데 첫 값이 `config`·`event` 인 것의 수
 * - (ㄷ) 주소에 GA4 호스트가 든 `fetch`·`sendBeacon`·`XMLHttpRequest.prototype.open`·`Image.src` 호출 수
 *
 * (ㄷ) 대역은 원래 함수를 부르지 않는다. 외부 호출을 하지 않으려는 것이다.
 * 이 모듈은 `window` 가 있는 jsdom 파일에서만 부른다.
 */

import { cleanup } from "@testing-library/react";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";

const GTAG_SCRIPT_PREFIX = "https://www.googletagmanager.com/gtag/js";
const GA4_HOSTS = ["googletagmanager.com", "google-analytics.com", "analytics.google.com"] as const;

type GlobalBag = Record<string, unknown>;

function globals(): GlobalBag {
  return window as unknown as GlobalBag;
}

function isGtagScript(script: Element): boolean {
  return (script.getAttribute("src") ?? "").startsWith(GTAG_SCRIPT_PREFIX);
}

/** (ㄱ) gtag.js 를 부르는 `script` 요소 수다. */
export function countGa4Scripts(): number {
  return Array.from(document.querySelectorAll("script")).filter(isGtagScript).length;
}

function dataLayerItems(): unknown[][] {
  const layer = globals().dataLayer;
  if (!Array.isArray(layer)) return [];
  return layer.map((item) => Array.from(item as ArrayLike<unknown>));
}

/** (ㄴ) `dataLayer` 항목 수다. `dataLayer` 가 없으면 모두 0 이다. */
export function dataLayerCounts(): { config: number; event: number; total: number } {
  const items = dataLayerItems();
  const config = items.filter((item) => item[0] === "config").length;
  const event = items.filter((item) => item[0] === "event").length;
  return { config, event, total: config + event };
}

/** 보기 이벤트 n건이다. (ㄴ) 항목 가운데 둘째 값이 그 이름인 수를 센다. */
export function viewEventCount(name: string): number {
  return dataLayerItems().filter((item) => (item[0] === "config" || item[0] === "event") && item[1] === name).length;
}

function urlOf(arg: unknown): string {
  if (typeof arg === "string") return arg;
  if (arg instanceof URL) return arg.href;
  if (typeof arg === "object" && arg !== null && "url" in arg) return String((arg as { url: unknown }).url);
  return "";
}

function isGa4Url(arg: unknown): boolean {
  const url = urlOf(arg);
  return GA4_HOSTS.some((host) => url.includes(host));
}

export interface RequestCounter {
  /** 지금까지 센 GA4 주소 호출 수다. */
  count(): number;
  /** 센 수만 0 으로 되돌린다. 대역은 그대로 둔다. */
  reset(): void;
  /** 대역을 걷어 원래 함수로 되돌린다. */
  restore(): void;
}

let active: RequestCounter | null = null;

function replaceProperty(target: object, key: string, descriptor: PropertyDescriptor): () => void {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, ...descriptor });
  return () => {
    if (original) Object.defineProperty(target, key, original);
    else delete (target as GlobalBag)[key];
  };
}

/** (ㄷ) 대역을 놓는다. 이미 놓인 것이 있으면 먼저 걷는다. 걷는 것은 반환값의 `restore` 다. */
export function installRequestCounters(): RequestCounter {
  active?.restore();

  let calls = 0;
  const hit = (args: readonly unknown[]) => {
    if (args.some(isGa4Url)) calls += 1;
  };
  const restores: Array<() => void> = [];

  restores.push(
    replaceProperty(globalThis, "fetch", {
      writable: true,
      value: (...args: unknown[]) => {
        hit(args);
        return Promise.resolve(new Response(null, { status: 204 }));
      },
    }),
  );
  restores.push(
    replaceProperty(navigator, "sendBeacon", {
      writable: true,
      value: (...args: unknown[]) => {
        hit(args);
        return true;
      },
    }),
  );
  restores.push(
    replaceProperty(XMLHttpRequest.prototype, "open", {
      writable: true,
      value: (...args: unknown[]) => {
        hit(args);
      },
    }),
  );
  const nativeSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  restores.push(
    replaceProperty(HTMLImageElement.prototype, "src", {
      get: nativeSrc?.get,
      set(value: unknown) {
        hit([value]);
      },
    }),
  );

  // `img.setAttribute("src", …)` 도 세려고 `Element.prototype.setAttribute` 를 감싼다. img 의 src 는 세기만 하고 속성은 쓰지 않는다.
  // 한계: `img.src = …` 와 `setAttribute` 만 본다. `new Image()` 의 `src` 대입은 위 setter 가 세고, `srcset`·`<img>` 를 문자열로 넣는 innerHTML 은 보지 않는다.
  const nativeSetAttribute = Element.prototype.setAttribute;
  restores.push(
    replaceProperty(Element.prototype, "setAttribute", {
      writable: true,
      value(this: Element, name: string, value: string) {
        if (this instanceof HTMLImageElement && name.toLowerCase() === "src") {
          hit([value]);
          return;
        }
        nativeSetAttribute.call(this, name, value);
      },
    }),
  );

  let restored = false;
  const counter: RequestCounter = {
    count: () => calls,
    reset: () => {
      calls = 0;
    },
    restore: () => {
      if (restored) return;
      restored = true;
      for (const restore of restores.slice().reverse()) restore();
      if (active === counter) active = null;
    },
  };
  active = counter;
  return counter;
}

/** (ㄷ) 놓인 대역이 센 수다. 놓은 것이 없으면 0 이다. */
export function requestCount(): number {
  return active?.count() ?? 0;
}

/** (ㄱ)+(ㄴ)+(ㄷ) 이다. GA4 요청이 하나도 없었는지 볼 때 쓴다. */
export function ga4Total(): number {
  return countGa4Scripts() + dataLayerCounts().total + requestCount();
}

/**
 * 새 문서처럼 초기화한다. 쿠키는 남긴다.
 * 순서는 렌더 언마운트 → 앱 쪽 분석·동의 상태 비우기 → gtag `script`·`window.gtag`·`window.dataLayer`·`ga-disable-*` 지우기다.
 * 놓인 (ㄷ) 대역은 센 수만 0 으로 되돌린다.
 */
export function freshDocument(): void {
  cleanup();
  resetAnalyticsForTest();
  resetConsentForTest();
  for (const script of Array.from(document.querySelectorAll("script")).filter(isGtagScript)) script.remove();
  const bag = globals();
  delete bag.gtag;
  delete bag.dataLayer;
  for (const key of Object.keys(bag)) {
    if (key.startsWith("ga-disable-")) delete bag[key];
  }
  active?.reset();
}

/** 현재 주소에서 읽히는 쿠키를 모두 만료시킨다. 파일 끝에서 부른다. */
export function clearAllCookies(): void {
  const host = window.location.hostname;
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0]?.trim();
    if (!name) continue;
    const expired = `${name}=; Max-Age=0; Path=/`;
    document.cookie = expired;
    document.cookie = `${expired}; Domain=${host}`;
    document.cookie = `${expired}; Domain=.${host}`;
  }
}

/** 놓인 (ㄷ) 대역을 걷는다. 파일 끝에서 부른다. */
export function resetAnalyticsDoubles(): void {
  active?.restore();
  active = null;
}
