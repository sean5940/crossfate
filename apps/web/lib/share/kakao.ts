/** 카카오톡 공유 도우미다(ADR-0060·ADR-0077 6절). 아직 SDK 를 받지 않는다. */
"use client";

export type KakaoShareStatus = "not_ready" | "ready";

/** SDK 를 받아 `Kakao.init` 까지 끝나면 `ready` 다. 키가 null 이거나 받지 못하면 `not_ready` 에 머문다. 아직 늘 `not_ready` 다. */
export function useKakaoShare(kakaoKey: string | null): KakaoShareStatus {
  void kakaoKey;
  return "not_ready";
}

/** `Kakao.Share.sendDefault` 에 넘기는 피드 인자다. 두 링크는 같은 주소다. */
export function kakaoShareArgs({ url, title, imageUrl }: { url: string; title: string; imageUrl: string }) {
  const link = { mobileWebUrl: url, webUrl: url };
  return { objectType: "feed" as const, content: { title, imageUrl, link } };
}
