/**
 * 공유 페이지가 404 일 때 그리는 화면이다 (ADR-0041 2.3·6절). 없는 공유 ID 와 산통 화면이 없는 언어의 요청이 여기로 온다.
 */

import type { JSX } from "react";

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OmikujiLocalePick } from "@/components/omikuji/OmikujiLocalePick";
import { OmikujiShareNotFound } from "@/components/omikuji/OmikujiShareNotFound";
import { screensByLocale } from "@/components/omikuji/screens-by-locale";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { omikujiPath, type OmikujiLocale } from "@/server/omikuji/paths";

function Screen({ locale }: { locale: OmikujiLocale }): JSX.Element {
  return (
    <ScreenFrame
      locale={locale}
      pathname={`${omikujiPath(locale)}/s`}
      open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
    >
      <OmikujiShareNotFound copy={omikujiCopy(locale).shared} drawHref={omikujiPath(locale)} />
    </ScreenFrame>
  );
}

export default function NotFound(): JSX.Element {
  return <OmikujiLocalePick screens={screensByLocale((locale) => <Screen locale={locale} />)} />;
}
