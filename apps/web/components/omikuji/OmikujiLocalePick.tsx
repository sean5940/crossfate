"use client";

import type { ReactNode } from "react";

import { useOptionalI18nLocale } from "@/i18n/client";
import { isOmikujiLocale, type OmikujiLocale } from "@/server/omikuji/paths";

/**
 * 404 화면과 불러오는 화면을 요청 언어로 고른다. Next 는 이 두 파일에 `params` 를 주지 않아
 * 서버 쪽이 언어마다 그려 넘기고 레이아웃이 둔 언어로 하나만 보인다. 산통 화면이 없는 언어면 한국어다.
 */
export function OmikujiLocalePick({ screens }: { screens: Readonly<Record<OmikujiLocale, ReactNode>> }): ReactNode {
  const locale = useOptionalI18nLocale() ?? "ko";
  return screens[isOmikujiLocale(locale) ? locale : "ko"];
}
