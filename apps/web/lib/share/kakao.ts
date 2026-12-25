/** 카카오톡 공유 도우미다(ADR-0060·ADR-0077 6절). 키가 있는 화면에서만 카카오 JavaScript SDK 를 받는다. */
"use client";

import { useEffect, useState } from "react";

/** `unavailable` 은 키가 없거나 SDK 를 받지 못해 더 기다려도 열리지 않는 상태다. */
export type KakaoShareStatus = "not_ready" | "ready" | "unavailable";

/** 카카오 SDK 가운데 이 도우미가 부르는 것만 적는다. */
interface KakaoSdk {
  init(key: string): void;
  isInitialized(): boolean;
  Share: { sendDefault(args: KakaoShareArgs): unknown };
}

/** 공개 문서의 CDN 주소다. 문서 본문에 무결성 값이 없어 `integrity` 는 달지 않는다. */
const KAKAO_SDK_SRC = "https://t1.kakaocdn.net/kakao_js_sdk/2.7.9/kakao.min.js";

function loadedSdk(): KakaoSdk | null {
  const sdk = (window as unknown as { Kakao?: Partial<KakaoSdk> }).Kakao;
  return typeof sdk?.init === "function" && typeof sdk.Share?.sendDefault === "function" ? (sdk as KakaoSdk) : null;
}

/** 이미 있는 SDK 나 받는 중인 스크립트를 다시 쓴다. 받지 못하면 스크립트를 떼고 null 을 낸다. */
function loadSdk(): Promise<KakaoSdk | null> {
  const present = loadedSdk();
  if (present !== null) return Promise.resolve(present);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${KAKAO_SDK_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(loadedSdk()), { once: true });
    script.addEventListener(
      "error",
      () => {
        script.remove();
        resolve(null);
      },
      { once: true },
    );
    if (existing === null) {
      script.src = KAKAO_SDK_SRC;
      script.async = true;
      script.crossOrigin = "anonymous";
      document.head.append(script);
    }
  });
}

function initSdk(sdk: KakaoSdk, key: string): boolean {
  try {
    if (!sdk.isInitialized()) sdk.init(key);
    return sdk.isInitialized();
  } catch {
    // 등록되지 않은 키나 도메인이다. 화면은 다른 공유 수단을 쓴다.
    return false;
  }
}

/** SDK 를 받아 `Kakao.init` 까지 끝나면 `ready` 다. 키가 null 이거나 받지 못하면 `unavailable` 이다. */
export function useKakaoShare(kakaoKey: string | null): KakaoShareStatus {
  const [status, setStatus] = useState<KakaoShareStatus>("not_ready");

  useEffect(() => {
    if (kakaoKey === null) return;
    let live = true;
    void loadSdk().then((sdk) => {
      if (live) setStatus(sdk !== null && initSdk(sdk, kakaoKey) ? "ready" : "unavailable");
    });
    return () => {
      live = false;
    };
  }, [kakaoKey]);

  return kakaoKey === null ? "unavailable" : status;
}

export type KakaoShareArgs = ReturnType<typeof kakaoShareArgs>;

/** `Kakao.Share.sendDefault` 에 넘기는 피드 인자다. 두 링크는 같은 주소다. */
export function kakaoShareArgs({ url, title, imageUrl }: { url: string; title: string; imageUrl: string }) {
  const link = { mobileWebUrl: url, webUrl: url };
  return { objectType: "feed" as const, content: { title, imageUrl, link } };
}

/** 카카오톡 공유 창을 부른다. SDK 가 없거나 던지면 false 다. */
export function sendKakaoShare(args: KakaoShareArgs): boolean {
  try {
    const sdk = loadedSdk();
    if (sdk === null) return false;
    sdk.Share.sendDefault(args);
    return true;
  } catch {
    return false;
  }
}
