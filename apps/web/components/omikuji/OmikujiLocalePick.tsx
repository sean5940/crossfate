"use client";

import type { ReactNode } from "react";

import { useOptionalI18nLocale } from "@/i18n/client";

/**
 * 404 화면과 불러오는 화면을 요청 언어로 고른다. Next 는 이 두 파일에 `params` 를 주지 않아
 * 서버 쪽이 두 언어를 모두 그려 넘기고 레이아웃이 둔 언어로 하나만 보인다. 영어가 아니면 한국어다.
 */
export function OmikujiLocalePick({ ko, en }: { ko: ReactNode; en: ReactNode }): ReactNode {
  return useOptionalI18nLocale() === "en" ? en : ko;
}
