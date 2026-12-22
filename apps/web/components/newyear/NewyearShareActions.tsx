"use client";

import type { KakaoShareStatus } from "@/lib/share/kakao";
import type { NewyearLocale } from "@/server/newyear/texts";

export type NewyearShareMethod = "kakao" | "web_share" | "copy";

/** 주 버튼이 쓸 공유 길을 고른다. 아직 늘 주소 복사다. */
export function pickShareMethod(kakaoStatus: KakaoShareStatus, hasWebShare: boolean): NewyearShareMethod {
  void kakaoStatus;
  void hasWebShare;
  return "copy";
}

/** 공유 버튼 두 개의 자리다(ADR-0077 6절). */
export function NewyearShareActions(props: {
  locale: NewyearLocale;
  kind: "tojeong" | "ddi";
  shareUrl: string;
  title: string;
  imageUrl: string;
  kakaoKey: string | null;
}) {
  void props;
  return <div />;
}
