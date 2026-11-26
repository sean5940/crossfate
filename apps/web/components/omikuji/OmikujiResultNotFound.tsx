/**
 * 뽑기 결과를 찾을 수 없을 때의 본문이다 (ADR-0042 6절, UX-omikuji-draw-i3-02). 서버 컴포넌트다.
 * 공유 페이지의 찾을 수 없음 보기와 같은 꼴이고 Key 머리만 이 증분 결과 화면('02')이다.
 * 막다른 화면이라 뽑기 화면으로 가는 버튼을 유일한 행동인 주 버튼으로 둔다. 이벤트를 보내지 않고 쿠키를 읽지 않는다.
 */

import Link from "next/link";
import type { JSX } from "react";

import { omikujiPath } from "@/server/omikuji/paths";

import { CALM_PRIMARY, CALM_WRAP } from "./calm";
import { OMIKUJI_RESULT_COPY_KO, type OmikujiResultCopy } from "./copy";
import { OmikujiServiceNameLine } from "./OmikujiServiceNameLine";
import { uxKeyE20261119I2, uxKeyI3 } from "./ux-key";

export function OmikujiResultNotFound(props: { copy?: OmikujiResultCopy; drawHref?: string }): JSX.Element {
  const { copy = OMIKUJI_RESULT_COPY_KO, drawHref = omikujiPath() } = props;
  return (
    <main className="mx-auto w-full max-w-md px-6 pt-14 sm:px-8 sm:pt-20">
      <OmikujiServiceNameLine />
      {/* 404 응답에도 색인·링크 따라가기 제외를 본문으로 단다(React 19 가 head 로 올린다). ADR-0044 2.1 */}
      <meta name="robots" content="noindex, nofollow" />
      <h1 data-ux-key={uxKeyE20261119I2("02", "not_found_title")} className={`${CALM_WRAP} font-display text-3xl font-bold`}>
        {copy.notFoundTitle}
      </h1>
      <p data-ux-key={uxKeyI3("02", "not_found_message")} className={`mt-3 ${CALM_WRAP} text-base leading-relaxed text-[var(--color-muted)]`}>
        {copy.notFoundMessage}
      </p>
      <Link data-ux-key={uxKeyE20261119I2("02", "not_found_link")} href={drawHref} className={`${CALM_PRIMARY} mt-8 ${CALM_WRAP}`}>
        {copy.notFoundLink}
      </Link>
    </main>
  );
}
