/**
 * 결과별 공유 페이지 본문이다 (ADR-0041 2.3·6절, UX-omikuji-draw-i2-03). 서버 컴포넌트다.
 *
 * 날짜 줄 → 단계 이름 → 화선지 판 → 풀이 첫 문장 → 구분선 아래 안내 한 줄과 「나도 뽑아 보기」 차례로 그린다.
 * 받은 사람이 할 일은 뽑으러 가는 것 하나라 저장·공유·다시 뽑기·본편 길은 두지 않는다.
 * 화선지 판 안은 수묵화 → 시조 세 줄 → 낙관 차례이고 낙관은 수묵화 오른쪽 위에 겹쳐 찍는다.
 * 수묵화 칸을 낮게 둬 375px 첫 화면 안에 주 버튼이 들게 한다(UXDR-0033).
 */

import Link from "next/link";
import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { formatDrawDateKo } from "@/server/omikuji/paths";
import type { OmikujiSharedView } from "@/server/omikuji/result-view";

import { brushFont } from "./brush-font";
import { CALM_PRIMARY } from "./calm";
import type { OmikujiSharedCopy } from "./copy";
import { uxKeyE20261119, uxKeyI2 } from "./ux-key";

const key = (element: string) => uxKeyI2("03", element);

export function OmikujiShared(props: {
  view: OmikujiSharedView;
  copy: OmikujiSharedCopy;
  drawHref: string;
}): JSX.Element {
  const { view, copy, drawHref } = props;
  const [chojang, jungjang, jongjang] = view.sijo;
  return (
    <>
      <TrackOnMount event="omikuji_shared_view" params={{ grade: view.grade }} />
      <p data-ux-key={uxKeyE20261119("03", "shared_date")} className="mt-3 text-sm text-[var(--color-muted)]">
        {formatDrawDateKo(view.kstDay)}
      </p>
      <h1
        data-ux-key={uxKeyE20261119("03", "grade_name")}
        className="mt-1 break-keep font-display text-[32px] font-normal leading-tight"
      >
        {view.gradeName}
      </h1>
      <figure
        data-ux-key={key("result_art")}
        className="relative mt-4 overflow-hidden rounded-xs border border-[var(--color-line)] bg-[var(--color-card)]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 자산 그림이라 이미지 최적화를 쓰지 않는다 */}
        <img
          data-ux-key={uxKeyE20261119("03", "ink_art")}
          src={view.inkSrc}
          alt={view.inkAlt}
          className="h-24 w-full object-contain"
        />
        <div className={`${brushFont.className} px-5 pb-4 pt-3 text-[22px] leading-snug`}>
          <p data-ux-key={key("sijo_chojang")} className="break-keep">{chojang}</p>
          <p data-ux-key={key("sijo_jungjang")} className="break-keep">{jungjang}</p>
          <p data-ux-key={key("sijo_jongjang")} className="break-keep">{jongjang}</p>
        </div>
        <span
          aria-hidden="true"
          className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-xs bg-[var(--color-gold-soft)] font-display text-sm text-[var(--color-card)]"
        >
          {view.gradeName}
        </span>
      </figure>
      <p data-ux-key={uxKeyE20261119("03", "reading_summary")} className="mt-4 text-base leading-[1.8]">
        {view.readingSummary}
      </p>
      <div className="mt-5 border-t border-[var(--color-line)] pt-4">
        <p className="text-sm leading-relaxed text-[var(--color-muted)]">{copy.tryHint}</p>
        <Link
          data-ux-key={uxKeyE20261119("03", "join_draw")}
          href={drawHref}
          className={`${CALM_PRIMARY} mt-3 w-full break-keep`}
        >
          {copy.tryButton}
        </Link>
      </div>
    </>
  );
}
