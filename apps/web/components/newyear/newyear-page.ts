import { notFound } from "next/navigation";

import { isNewyearLocale, type NewyearLocale } from "@/i18n/newyear-locales";
import { pageContext } from "@/i18n/server";
import { kakaoJsKey } from "@/server/kakao-key";
// 이 모듈이 서버 쪽 `newyear-copy` 에 한국어·영어 밖 언어의 문구를 채운다.
import "@/server/newyear/locale-packs";

/** 신년 쪽의 언어를 꺼낸다. 꺼진 언어와 신년 글이 없는 언어는 404 다. */
export async function newyearPageLocale(params: Promise<{ locale: string }>): Promise<NewyearLocale> {
  const { locale } = await pageContext(params);
  if (!isNewyearLocale(locale)) notFound();
  return locale;
}

/** 한국어 화면에만 카카오톡을 둔다. 다른 언어에서는 기기의 공유 창이나 주소 복사가 주 버튼이 된다(ADR-0132). */
export function newyearKakaoKey(locale: NewyearLocale): string | null {
  return locale === "ko" ? kakaoJsKey() : null;
}
