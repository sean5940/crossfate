// 시험 도움 모듈이라 운영 코드가 import 하지 않는다 (ADR-0034 6절).
// captureOutgoingShares 는 브라우저가 밖으로 내보내는 공유 링크를 대역으로 받아 모은다.
import type { ShareMethod } from "@/lib/traffic/share-tag";

interface SentShare {
  method: ShareMethod;
  urls: string[];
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
 * - `share({ url })` 은 native, `clipboard.writeText(글)` 은 글 속의 주소만 copy, `Kakao.Share.sendScrap`·`sendDefault` 는 kakao 로 센다.
 * - 대역을 달기 전 자기 속성 설명자를 저장해 두고 `restore()` 가 되돌린다. 없던 속성은 지운다.
 * - 카카오 대역이 있어야 궁합 상자의 카카오 버튼이 그려지므로 컴포넌트를 그리기 전에 부른다.
 * - `opts.kakao` 가 false 면 `win.Kakao` 를 건드리지 않는다. 카카오가 없는 브라우저를 볼 때 쓴다.
 */
export function captureOutgoingShares(
  win: Window,
  opts?: { kakao?: boolean },
): { sent(): SentShare[]; restore(): void } {
  const sent: SentShare[] = [];
  const restores: (() => void)[] = [];

  const override = (target: object, name: string, value: unknown): void => {
    const previous = Object.getOwnPropertyDescriptor(target, name);
    Object.defineProperty(target, name, { configurable: true, writable: true, value });
    restores.push(() => {
      if (previous === undefined) delete (target as Record<string, unknown>)[name];
      else Object.defineProperty(target, name, previous);
    });
  };

  override(win.navigator, "share", (data?: ShareData) => {
    sent.push({ method: "native", urls: typeof data?.url === "string" ? [data.url] : [] });
    return Promise.resolve();
  });
  override(win.navigator, "clipboard", {
    writeText: (text: string) => {
      sent.push({ method: "copy", urls: text.match(/https?:\/\/\S+/g) ?? [] });
      return Promise.resolve();
    },
  });
  if (opts?.kakao !== false) {
    override(win, "Kakao", {
      Share: {
        sendScrap: (options: { requestUrl?: string }) => {
          sent.push({ method: "kakao", urls: typeof options?.requestUrl === "string" ? [options.requestUrl] : [] });
        },
        sendDefault: (options: unknown) => {
          sent.push({ method: "kakao", urls: collectKakaoUrls(options, []) });
        },
      },
    });
  }

  return {
    sent: () => sent.map((entry) => ({ method: entry.method, urls: [...entry.urls] })),
    restore: () => {
      for (const restore of restores.splice(0).reverse()) restore();
    },
  };
}
