/**
 * 뽑기 결과를 열지 못했을 때의 오류 상태다 (ADR-0042 6절, UX-epic-20261220-i2-02). 서버 컴포넌트다.
 * 기록을 찾지 못한 404 화면(`not-found.tsx`)과 쪽지 문구·저장소 오류가 이 화면 하나를 함께 쓴다.
 * 채운 버튼은 같은 주소를 다시 부르고 테두리 링크는 뽑기 화면으로 간다. 이벤트를 보내지 않고 쿠키를 읽지 않는다.
 */

import Link from "next/link";
import type { JSX } from "react";

import { omikujiPath } from "@/server/omikuji/paths";

import { CALM_OUTLINE, CALM_PRIMARY, CALM_WRAP } from "./calm";
import { OMIKUJI_SLIP_RESULT_COPY_KO, type OmikujiSlipResultCopy } from "./copy";
import { OmikujiReloadButton } from "./OmikujiReloadButton";
import { OmikujiServiceNameLine } from "./OmikujiServiceNameLine";
import { uxKeyE20261220I2Result } from "./ux-key";

export function OmikujiResultNotFound(props: { copy?: OmikujiSlipResultCopy; drawHref?: string }): JSX.Element {
  const { copy = OMIKUJI_SLIP_RESULT_COPY_KO, drawHref = omikujiPath() } = props;
  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:px-8 sm:pt-20">
      <OmikujiServiceNameLine />
      {/* 404 응답에도 색인·링크 따라가기 제외를 본문으로 단다(React 19 가 head 로 올린다). ADR-0044 2.1 */}
      <meta name="robots" content="noindex, nofollow" />
      <h1 data-ux-key={uxKeyE20261220I2Result("open_fail")} className={`${CALM_WRAP} font-display text-2xl font-bold leading-snug`}>
        {copy.openFail}
      </h1>
      <OmikujiReloadButton
        label={copy.openRetry}
        uxKey={uxKeyE20261220I2Result("open_retry")}
        className={`${CALM_PRIMARY} mt-8 ${CALM_WRAP}`}
      />
      <Link
        data-ux-key={uxKeyE20261220I2Result("back_to_draw")}
        href={drawHref}
        className={`${CALM_OUTLINE} mt-3 w-full bg-[var(--color-card)] ${CALM_WRAP}`}
      >
        {copy.backToDraw}
      </Link>
    </main>
  );
}
