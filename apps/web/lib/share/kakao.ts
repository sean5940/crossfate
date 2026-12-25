/**
 * 카카오톡 공유 도우미다(ADR-0060·ADR-0077 6절·ADR-0132). 카카오 JavaScript SDK 는 보내기를 누를 때 받는다.
 * 쪽을 열기만 한 사람의 브라우저는 카카오에 접속하지 않는다.
 */
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** `ready` 는 눌러서 보낼 수 있다는 뜻이다. `unavailable` 은 키가 없거나 누른 뒤 SDK 를 받지 못한 상태다. */
export type KakaoShareStatus = "not_ready" | "ready" | "unavailable";

/** 카카오 SDK 가운데 이 도우미가 부르는 것만 적는다. `Share` 는 `init` 을 부른 뒤에야 붙는다(2.8.5 원본에서 확인). */
interface KakaoSdk {
  init(key: string): void;
  isInitialized(): boolean;
  Share: { sendDefault(args: KakaoShareArgs): unknown };
}

/** 공개 문서의 CDN 주소다. 문서 본문에 무결성 값이 없어 `integrity` 는 달지 않는다. */
const KAKAO_SDK_SRC = "https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js";

/** 이보다 오래 걸리면 다른 길로 보낸다. 누른 지 몇 초가 지나면 브라우저가 공유 창을 열어 주지 않는다. */
export const KAKAO_SDK_WAIT_MS = 3000;

/** 떠 있는 보내기 단추들이다. SDK 를 받지 못하면 모두 다른 길로 바꾼다. */
const openButtons = new Set<() => void>();

const never = () => () => {};

/** SDK 가 실렸는지만 본다. 초기화하기 전이라 `Share` 는 아직 없을 수 있다. */
function loadedSdk(): KakaoSdk | null {
  const sdk = (window as unknown as { Kakao?: Partial<KakaoSdk> }).Kakao;
  return typeof sdk?.init === "function" ? (sdk as KakaoSdk) : null;
}

/** 이미 있는 SDK 나 받는 중인 스크립트를 다시 쓴다. 받지 못하거나 오래 걸리면 null 을 낸다. */
function loadSdk(): Promise<KakaoSdk | null> {
  const present = loadedSdk();
  if (present !== null) return Promise.resolve(present);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${KAKAO_SDK_SRC}"]`);
    const script = existing ?? document.createElement("script");
    setTimeout(() => resolve(null), KAKAO_SDK_WAIT_MS);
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
    // SDK 가 받지 않는 브라우저다. 등록되지 않은 키나 도메인은 여기서 걸리지 않고 카카오 화면이 오류를 보인다.
    return false;
  }
}

/** 키가 있으면 화면이 붙은 뒤 바로 `ready` 다. 여기서는 SDK 를 받지 않는다. */
export function useKakaoShare(kakaoKey: string | null): KakaoShareStatus {
  const onDevice = useSyncExternalStore(never, () => true, () => false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const close = () => setBlocked(true);
    openButtons.add(close);
    return () => void openButtons.delete(close);
  }, []);

  if (kakaoKey === null || blocked) return "unavailable";
  return onDevice ? "ready" : "not_ready";
}

export type KakaoShareArgs = ReturnType<typeof kakaoShareArgs>;

/** `Kakao.Share.sendDefault` 에 넘기는 피드 인자다. 두 링크는 같은 주소다. */
export function kakaoShareArgs({ url, title, imageUrl }: { url: string; title: string; imageUrl: string }) {
  const link = { mobileWebUrl: url, webUrl: url };
  return { objectType: "feed" as const, content: { title, imageUrl, link } };
}

/** SDK 를 받아 카카오톡 공유 창을 부른다. 열지 못하면 거짓이고 떠 있는 단추들을 다른 길로 바꾼다. */
export async function sendKakaoShare(kakaoKey: string | null, args: KakaoShareArgs): Promise<boolean> {
  if (kakaoKey === null) return false;
  const sdk = await loadSdk();
  try {
    if (sdk !== null && initSdk(sdk, kakaoKey)) {
      sdk.Share.sendDefault(args);
      return true;
    }
  } catch {
    // SDK 가 던졌다. 아래에서 다른 길로 바꾼다.
  }
  openButtons.forEach((close) => close());
  return false;
}
