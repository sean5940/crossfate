/**
 * 쪽지 판 공유 페이지 본문이다 (ADR-0069 2.6). 서버 컴포넌트다.
 *
 * 날짜 줄 → 등급 이름과 한자 → 그림 → 시조 세 줄 → 첫 항목 한 줄 → 구분선 아래 안내와 「나도 뽑아 보기」 차례다.
 * 받은 사람이 할 일은 뽑으러 가는 것 하나라 저장·공유·다시 뽑기·본편 길은 두지 않는다(옛 판 `OmikujiShared` 와 같다).
 * 막대 번호는 뽑은 사람의 화면에만 두고 공유 페이지에는 그리지 않는다.
 */

import Link from "next/link";
import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { card } from "@/components/ui";
import { formatDrawDateKo } from "@/server/omikuji/paths";
import type { OmikujiSlipSharedView } from "@/server/omikuji/result-view";

import { brushFont } from "./brush-font";
import { CALM_PRIMARY, CALM_WRAP } from "./calm";
import type { OmikujiSharedCopy } from "./copy";
import { uxKeyE20261119I2, uxKeyE20261220Result, uxKeyI2 } from "./ux-key";

const key = (element: string) => uxKeyI2("03", element);

export function OmikujiSlipShared(props: {
  view: OmikujiSlipSharedView;
  copy: OmikujiSharedCopy;
  drawHref: string;
}): JSX.Element {
  const { view, copy, drawHref } = props;
  const [chojang, jungjang, jongjang] = view.poem;
  const first = view.items[0];
  return (
    <>
      <TrackOnMount event="omikuji_shared_view" params={{ grade: view.grade }} />
      <p data-ux-key={uxKeyE20261119I2("03", "shared_date")} className={`${CALM_WRAP} text-sm text-[var(--color-muted)]`}>
        {formatDrawDateKo(view.kstDay)}
      </p>
      <div className="mt-1 flex items-baseline gap-3">
        <h1 data-ux-key={uxKeyE20261119I2("03", "grade_name")} className={`${CALM_WRAP} font-display text-4xl font-bold leading-tight`}>
          {view.gradeName}
        </h1>
        <p data-ux-key={uxKeyE20261220Result("grade_hanja")} className="font-display text-2xl text-[var(--color-gold-soft)]">
          {view.gradeHanja}
        </p>
      </div>
      <figure data-ux-key={key("result_art")} className={`${card} mt-4 overflow-hidden`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
        <img src={view.art.src} alt={view.art.alt} className="mx-auto block h-28 w-full object-contain pt-3" />
        <div className={`${brushFont.className} px-5 pb-4 pt-3 text-[22px] leading-snug`}>
          <p data-ux-key={key("sijo_chojang")} className={CALM_WRAP}>{chojang}</p>
          <p data-ux-key={key("sijo_jungjang")} className={CALM_WRAP}>{jungjang}</p>
          <p data-ux-key={key("sijo_jongjang")} className={CALM_WRAP}>{jongjang}</p>
        </div>
      </figure>
      {first !== undefined && (
        <p data-ux-key={uxKeyE20261119I2("03", "reading_summary")} className={`mt-4 ${CALM_WRAP} text-base leading-relaxed`}>
          <span className="font-semibold text-[var(--color-gold-soft)]">{first.label}</span> {first.line}
        </p>
      )}
      <div className="mt-5 border-t border-[var(--color-line)] pt-4">
        <p className={`${CALM_WRAP} text-sm leading-relaxed text-[var(--color-muted)]`}>{copy.tryHint}</p>
        <Link data-ux-key={uxKeyE20261119I2("03", "join_draw")} href={drawHref} className={`${CALM_PRIMARY} mt-3 ${CALM_WRAP}`}>
          {copy.tryButton}
        </Link>
      </div>
    </>
  );
}
