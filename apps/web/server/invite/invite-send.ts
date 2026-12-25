/** 초대 링크를 카카오톡으로 보낼 때 쓰는 값이다. 초대 화면과 궁합 화면이 함께 쓴다. */
import type { SupportedLocale } from "@/i18n/config";
import { kakaoJsKey } from "@/server/kakao-key";
import { defaultShareCard, shareCardHash, shareCardPath } from "@/server/seo/share-card";

/** 카카오톡으로 보내는 길은 한국어 화면에만 둔다. */
export function kakaoKeyFor(locale: SupportedLocale): string | null {
  return locale === "ko" ? kakaoJsKey() : null;
}

/** 초대 화면은 제 그림이 없어 미리보기 카드가 서비스 그림을 쓴다. 말풍선도 같은 그림이다. */
export function inviteShareImage(locale: SupportedLocale): string {
  const card = defaultShareCard(locale);
  return `${shareCardPath(card, locale)}?v=${shareCardHash(card, locale)}`;
}
