import type { ReactNode } from "react";

import { OMIKUJI_LOCALES, type OmikujiLocale } from "@/server/omikuji/paths";

/** 산통 화면을 연 언어마다 한 번씩 그려 `OmikujiLocalePick` 에 넘길 표를 만든다. */
export function screensByLocale(render: (locale: OmikujiLocale) => ReactNode): Readonly<Record<OmikujiLocale, ReactNode>> {
  return Object.fromEntries(OMIKUJI_LOCALES.map((locale) => [locale, render(locale)])) as Record<OmikujiLocale, ReactNode>;
}
