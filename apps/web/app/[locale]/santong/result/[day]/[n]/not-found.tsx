/** 뽑기 결과 라우트의 404 화면이다 (ADR-0042 6절). 본문은 `OmikujiResultNotFound` 가 그린다. */

import type { JSX } from "react";

import { omikujiCopy } from "@/components/omikuji/copy-by-locale";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiLocalePick } from "@/components/omikuji/OmikujiLocalePick";
import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";
import { screensByLocale } from "@/components/omikuji/screens-by-locale";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { omikujiPath, type OmikujiLocale } from "@/server/omikuji/paths";

function Screen({ locale }: { locale: OmikujiLocale }): JSX.Element {
  const { head, slipResult } = omikujiCopy(locale);
  // 404 화면은 요청 주소를 받지 못한다. 틀이 결과 화면으로 알아보게 자리만 채운 주소를 넘긴다.
  return (
    <ScreenFrame
      locale={locale}
      pathname={`${omikujiPath(locale)}/result/0/0`}
      open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
      title={<OmikujiFrameTitle title={head.resultTitle} backHref={omikujiPath(locale)} backLabel={head.resultBack} />}
    >
      <OmikujiResultNotFound copy={slipResult} drawHref={omikujiPath(locale)} />
    </ScreenFrame>
  );
}

export default function NotFound(): JSX.Element {
  return <OmikujiLocalePick screens={screensByLocale((locale) => <Screen locale={locale} />)} />;
}
