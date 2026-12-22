/**
 * 쪽지 판 뽑기 결과 본문이다 (ADR-0069 2.6, UX-epic-20261220-02). 서버 컴포넌트다.
 *
 * 쪽지 한 장(card 바탕) 안에 번호 줄 → 등급 이름과 한자 → 그림 → 시조 세 줄 → 항목 줄을 차례로 그린다.
 * 항목은 새 쪽지(문구 2판)가 열 개이고 앞서 뽑은 쪽지(1판)가 여덟 개다. 이름·차례·표지는 보기 값이 정한다.
 * 쪽지 아래는 오락 안내 → 본편 안내와 본편 길(주 버튼) → 저장·링크 상자 → 다시 뽑기 차례다.
 * 옛 판과 달리 흉 계열에도 본편 길을 둔다. 주 행동은 본편 길 하나라 저장·공유·다시 뽑기는 테두리 버튼이다.
 * 클라이언트 컴포넌트에는 문자열·숫자와 문자열만 든 객체만 넘긴다(옛 판 `OmikujiResult` 와 같은 이유).
 */

import Link from "next/link";
import type { JSX } from "react";

import { card } from "@/components/ui";
import type { OmikujiSlipResultView } from "@/server/omikuji/result-view";

import { brushFont } from "./brush-font";
import { CALM_OUTLINE, CALM_PRIMARY, CALM_WRAP } from "./calm";
import {
  OMIKUJI_SLIP_FRAME_COPY_KO,
  OMIKUJI_SLIP_RESULT_COPY_KO,
  formatPastSlipLine,
  type OmikujiResultCopy,
  type OmikujiSlipResultCopy,
} from "./copy";
import { OmikujiDrawTracker } from "./OmikujiDrawTracker";
import { OmikujiResultActions } from "./OmikujiResultActions";
import { OmikujiSajuCta } from "./OmikujiSajuCta";
import { OmikujiServiceNameLine } from "./OmikujiServiceNameLine";
import { buildSlipShareImageSpec } from "./share-image";
import { UX_KEY_MAIN_PATH_GUIDE, uxKeyE20261119I2, uxKeyE20261220Result, uxKeyI3, uxKeyI4 } from "./ux-key";

const redrawLinkClass = `${CALM_OUTLINE} mt-6 w-full bg-[var(--color-card)] ${CALM_WRAP}`;
const sajuCtaClass = [CALM_PRIMARY, CALM_WRAP].join(" ");

/** 다시 뽑기에 보일 남은 횟수다. 1·2 밖의 값(다 쓴 0 포함)이면 null 이라 버튼을 그리지 않는다. */
function redrawCount(remainingToday: number): 1 | 2 | null {
  return remainingToday === 1 || remainingToday === 2 ? remainingToday : null;
}

export function OmikujiSlipResult(props: {
  view: OmikujiSlipResultView;
  shareUrl: string;
  sajuHref: string;
  redrawHref: string;
  copy?: OmikujiResultCopy;
  slipCopy?: OmikujiSlipResultCopy;
}): JSX.Element {
  const { view, shareUrl, sajuHref, redrawHref, copy = OMIKUJI_SLIP_FRAME_COPY_KO, slipCopy = OMIKUJI_SLIP_RESULT_COPY_KO } = props;
  const [chojang, jungjang, jongjang] = view.poem;
  const redraw = redrawCount(view.remainingToday);
  return (
    <main className="mx-auto w-full max-w-md px-6 pb-16 pt-8 sm:px-8 sm:pt-20">
      <OmikujiServiceNameLine />
      <OmikujiDrawTracker kstDay={view.kstDay} drawIndex={view.drawIndex} grade={view.grade} />
      <p className={`${CALM_WRAP} text-sm text-[var(--color-muted)]`}>
        {view.isPast ? formatPastSlipLine(view.kstDay) : copy.ordinal(view.drawIndex)}
      </p>
      <article className={`${card} mt-3 overflow-hidden px-5 pb-6 pt-5`}>
        <p data-ux-key={uxKeyE20261220Result("stick_line")} className={`${CALM_WRAP} font-display text-base text-[var(--color-muted)]`}>
          {view.stickLine}
        </p>
        <div className="mt-1 flex items-baseline gap-3">
          <h1 data-ux-key={uxKeyE20261119I2("02", "grade_name")} className={`${CALM_WRAP} font-display text-4xl font-bold leading-tight`}>
            {view.gradeName}
          </h1>
          <p data-ux-key={uxKeyE20261220Result("grade_hanja")} className="font-display text-2xl text-[var(--color-gold-soft)]">
            {view.gradeHanja}
          </p>
        </div>
        <figure data-ux-key={uxKeyE20261119I2("02", "result_art")} className="mt-4 aspect-[5/4] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
          <img src={view.art.src} alt={view.art.alt} className="block h-full w-full object-contain" />
        </figure>
        <div className={`${brushFont.className} mt-4 text-[22px] leading-snug`}>
          <p data-ux-key={uxKeyI3("02", "sijo_chojang")} className={CALM_WRAP}>{chojang}</p>
          <p data-ux-key={uxKeyI3("02", "sijo_jungjang")} className={CALM_WRAP}>{jungjang}</p>
          <p data-ux-key={uxKeyI3("02", "sijo_jongjang")} className={CALM_WRAP}>{jongjang}</p>
        </div>
        <dl
          data-ux-key={uxKeyE20261220Result("item_list")}
          aria-label={slipCopy.itemListLabel}
          className="mt-5 flex flex-col gap-3 border-t border-[var(--color-line)] pt-5"
        >
          {view.items.map(({ item, label, line, uxKey }) => (
            <div key={item} data-ux-key={uxKey} className="flex gap-3">
              <dt className={`w-22 shrink-0 ${CALM_WRAP} text-sm font-semibold leading-[1.8] text-[var(--color-gold-soft)]`}>{label}</dt>
              <dd className={`${CALM_WRAP} text-base leading-[1.8]`}>{line}</dd>
            </div>
          ))}
        </dl>
      </article>
      <p className={`mt-4 ${CALM_WRAP} text-xs leading-relaxed text-[var(--color-muted)]`}>{slipCopy.entertainmentNote}</p>
      <div className="mt-8 border-t border-[var(--color-line)] pt-5">
        <p data-ux-key={UX_KEY_MAIN_PATH_GUIDE} className={`${CALM_WRAP} text-sm leading-relaxed text-[var(--color-muted)]`}>
          {slipCopy.sajuLead}
        </p>
        <div className="mt-3">
          <OmikujiSajuCta grade={view.grade} href={sajuHref} label={slipCopy.sajuCta} className={sajuCtaClass} />
        </div>
      </div>
      <OmikujiResultActions spec={buildSlipShareImageSpec(view, copy)} url={shareUrl} grade={view.grade} saveVariant="outline" isSlip />
      {view.isPast ? (
        <Link data-ux-key={uxKeyI4("02", "redraw_past")} href={redrawHref} className={redrawLinkClass}>
          {copy.redrawPast}
        </Link>
      ) : (
        redraw !== null && (
          <Link data-ux-key={uxKeyE20261119I2("02", "redraw")} href={redrawHref} className={redrawLinkClass}>
            {copy.redraw(redraw)}
          </Link>
        )
      )}
    </main>
  );
}
