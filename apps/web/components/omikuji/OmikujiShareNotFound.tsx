/**
 * 공유 페이지의 「찾을 수 없음」 보기다 (ADR-0041 2.3·6절, UX-omikuji-draw-i2-03). 서버 컴포넌트다.
 * 막다른 화면이라 뽑기 화면으로 가는 버튼을 유일한 행동인 주 버튼으로 둔다(DESIGN.md 화면 규칙 7).
 * 보기 이벤트를 보내지 않는다.
 */

import Link from "next/link";
import type { JSX } from "react";

import { CALM_PRIMARY } from "./calm";
import type { OmikujiSharedCopy } from "./copy";
import { uxKeyE20261119, uxKeyI2 } from "./ux-key";

export function OmikujiShareNotFound(props: { copy: OmikujiSharedCopy; drawHref: string }): JSX.Element {
  const { copy, drawHref } = props;
  return (
    <main data-calm="true" className="mx-auto w-full min-w-0 max-w-md px-6 pt-14 sm:px-8 sm:pt-20">
      <h1 data-ux-key={uxKeyE20261119("03", "not_found_title")} className="break-keep font-display text-[28px] font-normal">
        {copy.notFoundTitle}
      </h1>
      <p data-ux-key={uxKeyI2("03", "not_found_message")} className="mt-3 text-base leading-relaxed text-[var(--color-muted)]">
        {copy.notFoundMessage}
      </p>
      <Link data-ux-key={uxKeyE20261119("03", "not_found_link")} href={drawHref} className={`${CALM_PRIMARY} mt-8 w-full break-keep`}>
        {copy.notFoundLink}
      </Link>
    </main>
  );
}
