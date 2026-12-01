"use client";

/**
 * 카카오 SDK 를 불러와 초기화하고 공유를 보내는 훅 (ADR-0060 6절).
 *
 * 첫 렌더는 늘 `pending` 이라 서버가 그린 마크업과 같다. 판정은 효과 안에서 한다.
 * - 키가 없으면 SDK 를 부르지 않고 `unavailable` 이다.
 * - `window.Kakao` 가 이미 있으면 그것을 쓰고 없으면 SDK 스크립트를 문서에 한 번만 붙인다.
 *   같은 문서의 다른 상자가 이미 붙인 스크립트가 있으면 새로 붙이지 않고 그 스크립트를 기다린다.
 * - 스크립트 오류·시간 초과·초기화 예외·`sendDefault` 없음은 모두 `unavailable` 이다.
 * 실패를 모듈 전역에 기억하지 않는다. 오류가 난 스크립트는 문서에서 떼어 다음 화면이 다시 부를 수 있게 한다.
 */
import { useEffect, useState } from "react";

import { KAKAO_SDK_INTEGRITY, KAKAO_SDK_TIMEOUT_MS, kakaoSdkSrc, type KakaoShareArgs } from "./kakao-sdk";

export type KakaoShareStatus = "pending" | "ready" | "unavailable";

/** 이 훅이 쓰는 SDK 부분만 추린 모양이다. */
interface KakaoSdk {
  isInitialized?: () => boolean;
  init?: (key: string) => void;
  Share?: { sendDefault?: (args: KakaoShareArgs) => void };
}

function currentSdk(): KakaoSdk | null {
  const sdk = (window as unknown as { Kakao?: KakaoSdk }).Kakao;
  return sdk ?? null;
}

/** SDK 스크립트를 기다려 `window.Kakao` 를 낸다. 오류·시간 초과면 null 이다. */
function loadSdk(): Promise<KakaoSdk | null> {
  const ready = currentSdk();
  if (ready) return Promise.resolve(ready);

  const src = kakaoSdkSrc();
  let script = Array.from(document.querySelectorAll<HTMLScriptElement>("script")).find((element) => element.src === src) ?? null;
  const fresh = script === null;
  if (script === null) {
    script = document.createElement("script");
    script.src = src;
    script.integrity = KAKAO_SDK_INTEGRITY;
    script.crossOrigin = "anonymous";
    script.async = true;
  }
  const element = script;

  return new Promise((resolve) => {
    let done = false;
    const finish = (sdk: KakaoSdk | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      element.removeEventListener("load", onLoad);
      element.removeEventListener("error", onError);
      resolve(sdk);
    };
    const onLoad = () => finish(currentSdk());
    const onError = () => {
      element.remove();
      finish(null);
    };
    const timer = setTimeout(() => finish(currentSdk()), KAKAO_SDK_TIMEOUT_MS);
    // 붙이기 전에 듣는다. 붙자마자 오류가 나도 놓치지 않는다.
    element.addEventListener("load", onLoad);
    element.addEventListener("error", onError);
    if (fresh) document.head.appendChild(element);
  });
}

/** SDK 를 초기화하고 공유를 보낼 수 있는지 본다. */
function initialize(sdk: KakaoSdk | null, appKey: string): boolean {
  if (sdk === null) return false;
  try {
    if (sdk.isInitialized?.() !== true) sdk.init?.(appKey);
  } catch {
    return false;
  }
  return typeof sdk.Share?.sendDefault === "function";
}

export function useKakaoShare(appKey: string | null): { status: KakaoShareStatus; send: (args: KakaoShareArgs) => void } {
  const [status, setStatus] = useState<KakaoShareStatus>("pending");

  useEffect(() => {
    let cancelled = false;
    const decide = appKey === null ? Promise.resolve(false) : loadSdk().then((sdk) => initialize(sdk, appKey));
    void decide.then((ok) => {
      if (!cancelled) setStatus(ok ? "ready" : "unavailable");
    });
    return () => {
      cancelled = true;
    };
  }, [appKey]);

  const send = (args: KakaoShareArgs) => {
    try {
      currentSdk()?.Share?.sendDefault?.(args);
    } catch (error) {
      // 콘솔에 도메인을 등록하지 않았으면 SDK 가 여기서 던진다. 누름 처리기 밖으로 새지 않게 로그만 남긴다.
      console.error("카카오 공유를 보내지 못했습니다", error);
    }
  };
  return { status, send };
}
