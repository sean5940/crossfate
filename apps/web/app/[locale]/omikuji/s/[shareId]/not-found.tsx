/**
 * 공유 페이지가 404 일 때 그리는 화면이다 (ADR-0041 2.3·6절). 없는 공유 ID 와 한국어가 아닌 요청이 여기로 온다.
 */

import type { JSX } from "react";

import { OMIKUJI_SHARED_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiShareNotFound } from "@/components/omikuji/OmikujiShareNotFound";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { omikujiPath } from "@/server/omikuji/paths";

export default function NotFound(): JSX.Element {
  return (
    <ScreenFrame locale="ko" pathname="/omikuji/s" open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}>
      <OmikujiShareNotFound copy={OMIKUJI_SHARED_COPY_KO} drawHref={omikujiPath()} />
    </ScreenFrame>
  );
}
