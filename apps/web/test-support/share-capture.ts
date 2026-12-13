// 시험 도움 모듈이라 운영 코드가 import 하지 않는다 (ADR-0034 6절, ADR-0060 6절).
// captureOutgoingShares 는 브라우저가 밖으로 내보내는 공유 링크를 대역으로 받아 모은다.
import type { KakaoShareArgs } from "@/lib/share/kakao";
import type { ShareMethod } from "@/lib/traffic/share-tag";

interface SentShare {
  method: ShareMethod;
  urls: string[];
}

/** 카카오 문맥. 기본 `ready` 는 대역과 시험 키를 함께 넣는다(ADR-0060 2.3). */
export type KakaoCaptureMode = "ready" | "absent" | "init_throws" | "script_error";

export interface ShareCapture {
  sent(): SentShare[];
  /** 카카오 대역 `Share.sendDefault` 가 받은 인자를 받은 순서대로 담는다. */
  kakaoCalls: KakaoShareArgs[];
  restore(): void;
}

/** 시험이 카카오 문맥을 걸 때 쓰는 JavaScript 키다. 실제 앱 키가 아니다. */
export const KAKAO_TEST_JS_KEY: string = "crossfate-test-kakao-js-key";

/** 카카오 SDK 스크립트 요소를 고르는 선택자다. */
const KAKAO_SCRIPT_SELECTOR = 'script[src*="kakao_js_sdk"]';

/**
 * `process.env.KAKAO_JS_KEY` 를 바꾸고 되돌리기 함수를 돌려준다. null 이면 키를 지운다.
 * 시험은 Worker 밖에서 돌아 `kakaoJsKey()` 가 환경 변수를 읽는다.
 */
export function withKakaoKeyForTest(key: string | null): () => void {
  const had = Object.prototype.hasOwnProperty.call(process.env, "KAKAO_JS_KEY");
  const previous = process.env.KAKAO_JS_KEY;
  if (key === null) delete process.env.KAKAO_JS_KEY;
  else process.env.KAKAO_JS_KEY = key;
  return () => {
    if (had) process.env.KAKAO_JS_KEY = previous;
    else delete process.env.KAKAO_JS_KEY;
  };
}

/** 카카오 `sendDefault` 옵션 안에서 링크로 읽는 키다. */
const KAKAO_URL_KEYS = new Set(["webUrl", "mobileWebUrl", "requestUrl"]);

/** 옵션 객체를 깊이 훑어 링크 키의 문자열을 방문 순서대로 모두 담는다. 같은 값도 합치지 않는다. */
function collectKakaoUrls(value: unknown, urls: string[]): string[] {
  if (Array.isArray(value)) {
    for (const item of value) collectKakaoUrls(item, urls);
  } else if (value !== null && typeof value === "object") {
    for (const [key, inner] of Object.entries(value)) {
      if (KAKAO_URL_KEYS.has(key) && typeof inner === "string") urls.push(inner);
      else collectKakaoUrls(inner, urls);
    }
  }
  return urls;
}

/**
 * `win.navigator.share`·`win.navigator.clipboard`·`win.Kakao` 를 대역으로 바꿔 나간 링크를 모은다.
 *
 * - `share({ url })` 은 native, `clipboard.writeText(글)` 은 copy, `Kakao.Share.sendScrap`·`sendDefault` 는 kakao 로 센다.
 * - 대역을 달기 전 자기 속성 설명자를 저장해 두고 `restore()` 가 되돌린다. 없던 속성은 지운다.
 * - 카카오 대역이 있어야 궁합 상자의 카카오 버튼이 그려지므로 컴포넌트를 그리기 전에 부른다.
 * - `opts.kakao`(기본 `ready`)가 카카오 문맥을 정한다. 어느 갈래든 시험 키를 걸고 `restore()` 가 키도 되돌린다.
 *   `ready` 는 `isInitialized`·`init`·`Share.sendDefault`·`sendScrap` 대역을, `init_throws` 는 같은 대역에 던지는 `init` 을 넣는다.
 *   `absent`·`script_error` 는 `Kakao` 를 지운다. `script_error` 는 SDK 스크립트 요소가 문서에 붙으면 바로 `error` 이벤트를 보낸다.
 *   `restore()` 는 대역을 단 뒤에 붙은 SDK 스크립트 요소를 뗀다.
 */
export function captureOutgoingShares(win: Window, opts?: { kakao?: KakaoCaptureMode }): ShareCapture {
  const mode = opts?.kakao ?? "ready";
  const sent: SentShare[] = [];
  const kakaoCalls: KakaoShareArgs[] = [];
  const restores: (() => void)[] = [];

  const remember = (target: object, name: string): void => {
    const previous = Object.getOwnPropertyDescriptor(target, name);
    restores.push(() => {
      if (previous === undefined) delete (target as Record<string, unknown>)[name];
      else Object.defineProperty(target, name, previous);
    });
  };
  const override = (target: object, name: string, value: unknown): void => {
    remember(target, name);
    Object.defineProperty(target, name, { configurable: true, writable: true, value });
  };

  override(win.navigator, "share", (data?: ShareData) => {
    sent.push({ method: "native", urls: typeof data?.url === "string" ? [data.url] : [] });
    return Promise.resolve();
  });
  override(win.navigator, "clipboard", {
    writeText: (text: string) => {
      sent.push({ method: "copy", urls: [text] });
      return Promise.resolve();
    },
  });

  if (mode === "ready" || mode === "init_throws") {
    let initialized = false;
    override(win, "Kakao", {
      isInitialized: () => initialized,
      init: () => {
        if (mode === "init_throws") throw new Error("Kakao.init 실패(시험 대역)");
        initialized = true;
      },
      Share: {
        sendScrap: (options: { requestUrl?: string }) => {
          sent.push({ method: "kakao", urls: typeof options?.requestUrl === "string" ? [options.requestUrl] : [] });
        },
        sendDefault: (options: unknown) => {
          kakaoCalls.push(options as KakaoShareArgs);
          sent.push({ method: "kakao", urls: collectKakaoUrls(options, []) });
        },
      },
    });
  } else {
    remember(win, "Kakao");
    delete (win as unknown as Record<string, unknown>).Kakao;
  }

  restores.push(withKakaoKeyForTest(KAKAO_TEST_JS_KEY));

  // 대역을 단 뒤 붙는 SDK 스크립트 요소를 지켜본다. script_error 면 붙자마자 error 를 보낸다.
  const document = win.document;
  const existing = new Set(Array.from(document.querySelectorAll(KAKAO_SCRIPT_SELECTOR)));
  const attached = new Set<Element>();
  const ErrorEvent = (win as unknown as { Event: typeof Event }).Event;
  const watch = (element: Element): void => {
    if (existing.has(element) || attached.has(element)) return;
    attached.add(element);
    if (mode === "script_error") element.dispatchEvent(new ErrorEvent("error"));
  };
  const Observer = (win as unknown as { MutationObserver?: typeof MutationObserver }).MutationObserver;
  if (Observer !== undefined) {
    const observer = new Observer((records) => {
      for (const record of records) {
        for (const node of Array.from(record.addedNodes)) {
          if (!(node instanceof (win as unknown as { Element: typeof Element }).Element)) continue;
          if (node.matches(KAKAO_SCRIPT_SELECTOR)) watch(node);
          for (const inner of Array.from(node.querySelectorAll(KAKAO_SCRIPT_SELECTOR))) watch(inner);
        }
      }
    });
    observer.observe(document, { childList: true, subtree: true });
    restores.push(() => {
      observer.disconnect();
      for (const element of Array.from(document.querySelectorAll(KAKAO_SCRIPT_SELECTOR))) {
        if (!existing.has(element)) attached.add(element);
      }
      for (const element of attached) element.remove();
    });
  }

  return {
    sent: () => sent.map((entry) => ({ method: entry.method, urls: [...entry.urls] })),
    kakaoCalls,
    restore: () => {
      for (const restore of restores.splice(0).reverse()) restore();
    },
  };
}
