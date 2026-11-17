/**
 * 뽑기 결과 본문이다 (ADR-0035 2.7·6절, UX-omikuji-draw-02). 서버 컴포넌트다.
 *
 * 클라이언트 컴포넌트에는 문자열·숫자만 넘긴다. 문구 객체에는 함수 칸(`ordinal`·`redraw`)이 있어
 * 그대로 넘기면 Next 가 직렬화하지 못해 페이지가 500 이 된다.
 */

import type { JSX } from "react";

import { omikujiPath } from "@/server/omikuji/paths";
import type { OmikujiResultView } from "@/server/omikuji/result-view";

import { card } from "../ui";
import { OMIKUJI_BRUSH_FONT } from "./brush-font";
import { OMIKUJI_RESULT_COPY_KO } from "./copy";
import { OmikujiDrawTracker } from "./OmikujiDrawTracker";
import { OmikujiResultActions } from "./OmikujiResultActions";
import { OmikujiSajuCta } from "./OmikujiSajuCta";
import { buildShareImageSpec } from "./share-image";

const UX = "ux.omikuji_draw.02.";

const buttonOutline =
  "flex h-11 w-full touch-manipulation items-center justify-center rounded-full border border-[var(--color-line)] px-5 text-[14px] font-semibold text-[var(--color-text)] break-keep";

export function OmikujiResult(props: { view: OmikujiResultView; shareUrl: string; sajuHref: string }): JSX.Element {
  const { view, shareUrl, sajuHref } = props;
  const { verse } = view;
  const copy = OMIKUJI_RESULT_COPY_KO;
  const sijo = [
    { key: "sijo_chojang", text: verse.chojang },
    { key: "sijo_jungjang", text: verse.jungjang },
    { key: "sijo_jongjang", text: verse.jongjang },
  ];
  // 문구 함수의 타입은 1·2 만 받지만 n 을 그대로 문장에 넣는다. 어제 결과를 오늘 열면 남은 횟수 3 이 온다.
  const redrawLabel = view.remainingToday > 0 ? copy.redraw(view.remainingToday as 1 | 2) : null;

  return (
    <section className="flex flex-col gap-6">
      <OmikujiDrawTracker kstDay={view.kstDay} drawIndex={view.drawIndex} grade={view.grade} />
      <header>
        <p className="text-[14px] text-[var(--color-muted)]">{copy.ordinal(view.drawIndex)}</p>
        <h1 data-ux-key={`${UX}grade_name`} className="mt-1 font-display text-[36px] font-bold leading-tight break-keep">
          {view.gradeName}
        </h1>
      </header>

      <figure data-ux-key={`${UX}result_art`} className={`${card} grid overflow-hidden`}>
        <div className="relative z-10 col-start-1 row-start-1 flex items-start gap-3 p-5">
          <div className={`${OMIKUJI_BRUSH_FONT.className} flex-1 text-[22px] leading-normal text-[var(--color-text)]`}>
            {sijo.map((line) => (
              <p key={line.key} data-ux-key={`${UX}${line.key}`} className="break-keep">
                {line.text}
              </p>
            ))}
          </div>
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[var(--color-gold-soft)] font-display text-[16px] text-[var(--color-card)]"
          >
            {view.gradeName}
          </span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 webp 를 그대로 내보낸다. Workers 에는 이미지 최적화 로더가 없다. */}
        <img
          data-ux-key={`${UX}ink_art`}
          src={view.inkSrc}
          alt={view.inkAlt}
          width={1080}
          height={1080}
          className="col-start-1 row-start-1 block h-auto w-full"
        />
      </figure>

      <p data-ux-key={`${UX}reading`} className="text-base leading-relaxed">
        {verse.reading}
      </p>
      <p data-ux-key={`${UX}todo_line`} className="text-base font-semibold leading-relaxed">
        {copy.todoPrefix + verse.todo}
      </p>

      <OmikujiResultActions spec={buildShareImageSpec(view)} grade={view.grade} shareUrl={shareUrl} />

      {redrawLabel !== null && (
        <a data-ux-key={`${UX}redraw`} href={omikujiPath()} className={buttonOutline}>
          {redrawLabel}
        </a>
      )}

      <div aria-hidden="true" className="thin-rule" />
      <div className="flex flex-col gap-2">
        <p className="text-[14px] leading-relaxed text-[var(--color-muted)]">{copy.sajuLead}</p>
        <OmikujiSajuCta grade={view.grade} href={sajuHref} label={copy.sajuCta} />
      </div>
    </section>
  );
}
