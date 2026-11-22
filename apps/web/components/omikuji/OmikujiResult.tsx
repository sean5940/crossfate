/**
 * 뽑기 결과 본문이다 (ADR-0042 2.4·6절, UX-omikuji-draw-i3-02). 서버 컴포넌트다.
 *
 * 회차 줄 → 단계 이름 → 화선지 판 → 풀이 → 오늘 해 볼 일 → 저장·링크 상자 → 다시 뽑기 → 구분선 아래 본편 안내 차례로 그린다.
 * 화선지 판 안은 시조 세 줄 → 낙관 → 수묵화 차례다. 공유 페이지는 첫 화면에 주 버튼을 넣으려고 수묵화를 위에 낮게 두지만
 * 결과 화면에는 그 제약이 없다. 다시 뽑기는 오늘 남은 횟수가 1·2 일 때만 테두리 버튼으로 둔다.
 * 클라이언트 컴포넌트에는 문자열·숫자와 문자열만 든 객체만 넘긴다. 함수가 든 문구 묶음을 넘기면 운영 렌더가 실패해서
 * 저장 버튼·링크 상자의 문구는 `OmikujiResultActions` 가 클라이언트 쪽에서 붙인다.
 */

import Link from "next/link";
import type { JSX } from "react";

import type { OmikujiResultView } from "@/server/omikuji/result-view";

import { brushFont } from "./brush-font";
import { CALM_OUTLINE } from "./calm";
import { OMIKUJI_RESULT_COPY_KO, formatPastRoundLine, type OmikujiResultCopy } from "./copy";
import { OmikujiDrawTracker } from "./OmikujiDrawTracker";
import { OmikujiResultActions } from "./OmikujiResultActions";
import { OmikujiSajuCta } from "./OmikujiSajuCta";
import { buildShareImageSpec } from "./share-image";
import { uxKeyE20261119, uxKeyI3, uxKeyI4 } from "./ux-key";

/** 앞 증분 Key 를 그대로 쓰는 요소(시조 줄)다. */
const key = (element: string) => uxKeyI3("02", element);
/** i4 Key 를 그대로 쓰는 요소(지난 결과의 다시 뽑기)다 (ADR-0044 2.6). */
const keyI4 = (element: string) => uxKeyI4("02", element);

const redrawButton = `${CALM_OUTLINE} mt-8 w-full break-keep`;

/** 다시 뽑기에 보일 남은 횟수다. 1·2 밖의 값(다 쓴 0 포함)이면 null 이라 버튼을 그리지 않는다. */
function redrawCount(remainingToday: number): 1 | 2 | null {
  return remainingToday === 1 || remainingToday === 2 ? remainingToday : null;
}

export function OmikujiResult(props: {
  view: OmikujiResultView;
  shareUrl: string;
  sajuHref: string;
  redrawHref: string;
  copy?: OmikujiResultCopy;
  /** 라우트 틀이 넘기는 차분한 화면 표지다. 루트 요소에 그대로 붙는다. */
  "data-calm"?: "true";
}): JSX.Element {
  const { view, shareUrl, sajuHref, redrawHref, copy = OMIKUJI_RESULT_COPY_KO } = props;
  const { verse } = view;
  const redraw = redrawCount(view.remainingToday);
  return (
    <main data-calm={props["data-calm"]} className="mx-auto w-full min-w-0 max-w-md px-6 pb-16 pt-8 sm:px-8 sm:pt-20">
      <OmikujiDrawTracker kstDay={view.kstDay} drawIndex={view.drawIndex} grade={view.grade} />
      <p className="text-sm text-[var(--color-muted)]">
        {view.isPast ? formatPastRoundLine(view.kstDay, view.drawIndex) : copy.ordinal(view.drawIndex)}
      </p>
      <h1
        data-ux-key={uxKeyE20261119("02", "grade_name")}
        className="mt-1 break-keep font-display text-[32px] font-normal leading-tight"
      >
        {view.gradeName}
      </h1>
      <figure
        data-ux-key={uxKeyE20261119("02", "result_art")}
        className="mt-4 overflow-hidden rounded-xs border border-[var(--color-line)] bg-[var(--color-card)] pb-4"
      >
        <div className={`${brushFont.className} px-5 pt-5 text-[22px] leading-snug`}>
          <p data-ux-key={key("sijo_chojang")} className="break-keep">{verse.chojang}</p>
          <p data-ux-key={key("sijo_jungjang")} className="break-keep">{verse.jungjang}</p>
          <p data-ux-key={key("sijo_jongjang")} className="break-keep">{verse.jongjang}</p>
        </div>
        <div className="flex justify-end px-5 pt-3">
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-xs bg-[var(--color-gold-soft)] font-display text-sm text-[var(--color-card)]"
          >
            {view.gradeName}
          </span>
        </div>
        {/* 그림 틀은 2:1 이고 너비를 판에 맞춘다. 그림 요청이 실패해도 대체 글이 보이지 않게 글자 크기를 0 으로 둔다. */}
        <div className="mt-3 aspect-[2/1] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
          <img
            data-ux-key={uxKeyE20261119("02", "ink_art")}
            src={view.inkSrc}
            alt={view.inkAlt}
            className="block h-full w-full object-contain"
            style={{ fontSize: 0, color: "transparent" }}
          />
        </div>
      </figure>
      <p data-ux-key={uxKeyE20261119("02", "reading")} className="mt-6 text-base leading-[1.8]">
        {verse.reading}
      </p>
      <p
        data-ux-key={uxKeyE20261119("02", "today_task")}
        className="mt-4 border-y border-[var(--color-line)] py-3 text-base font-semibold"
      >
        {`${copy.todoPrefix}${verse.todo}`}
      </p>
      <OmikujiResultActions spec={buildShareImageSpec(view, copy)} url={shareUrl} grade={view.grade} />
      {view.isPast ? (
        <Link data-ux-key={keyI4("redraw_past")} href={redrawHref} className={redrawButton}>
          {copy.redrawPast}
        </Link>
      ) : (
        redraw !== null && (
          <Link data-ux-key={uxKeyE20261119("02", "redraw")} href={redrawHref} className={redrawButton}>
            {copy.redraw(redraw)}
          </Link>
        )
      )}
      <div className="mt-8 border-t border-[var(--color-line)] pt-5">
        <p className="text-sm leading-relaxed text-[var(--color-muted)]">{copy.sajuLead}</p>
        <OmikujiSajuCta grade={view.grade} href={sajuHref} label={copy.sajuCta} />
      </div>
    </main>
  );
}
