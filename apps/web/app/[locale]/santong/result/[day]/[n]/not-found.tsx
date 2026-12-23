/** 뽑기 결과 라우트의 404 화면이다 (ADR-0042 6절). 본문은 `OmikujiResultNotFound` 가 그린다. */

import type { JSX } from "react";

import { OMIKUJI_HEAD_COPY_KO } from "@/components/omikuji/copy";
import { OmikujiFrameTitle } from "@/components/omikuji/OmikujiFrameTitle";
import { OmikujiResultNotFound } from "@/components/omikuji/OmikujiResultNotFound";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { openLocales } from "@/i18n/locale-route";
import { omikujiPath } from "@/server/omikuji/paths";

/** 404 화면은 요청 주소를 받지 못한다. 틀이 결과 화면으로 알아보게 자리만 채운 주소다. */
const RESULT_PLACEHOLDER = "/santong/result/0/0";

export default function NotFound(): JSX.Element {
  return (
    <ScreenFrame
      locale="ko"
      pathname={RESULT_PLACEHOLDER}
      open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}
      title={
        <OmikujiFrameTitle
          title={OMIKUJI_HEAD_COPY_KO.resultTitle}
          backHref={omikujiPath()}
          backLabel={OMIKUJI_HEAD_COPY_KO.resultBack}
        />
      }
    >
      <OmikujiResultNotFound />
    </ScreenFrame>
  );
}
