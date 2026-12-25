"use client";

/**
 * 해를 넣는 칸과 예순 칸이다. 칠 때마다 바로 셈하고 넣은 해는 이 부품의 상태에만 있다.
 * 스크립트가 없으면 입력칸을 감추고 처음 채운 해의 답과 표를 그대로 보인다.
 */
import { useEffect, useId, useState, type JSX, type ReactNode } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import { ANSWER, BOARD } from "@/content/ganji/ko";
import { fillTemplate } from "@/lib/fill-template";
import { answerFor, yearDigits } from "@/lib/ganji/answer";
import { GANJI_BOARD_ID, GANJI_YEARS_ID } from "@/lib/ganji/paths";
import { ganjiGlyphs, ganjiName, ganjiRowId, SIXTY } from "@/lib/ganji/year";

import { ganjiKey as key } from "./keys";

const AFTER_BOARD_ID = "after-board";
const GLYPHS = "font-[family-name:var(--kr-font-ganji)] font-bold";
const SERIF = "font-[family-name:var(--kr-font-serif)] font-bold";
/** 치는 도중의 답까지 읽지 않게 멈춘 뒤에 알린다. */
const SPEAK_AFTER_MS = 600;

export function GanjiBoard({
  heading,
  firstYear,
  seollal,
  children,
}: {
  heading: ReactNode;
  firstYear: number;
  seollal: readonly number[];
  /** 표 바로 아래의 글이다. */
  children: ReactNode;
}): JSX.Element {
  const id = useId();
  const [text, setText] = useState(String(firstYear));
  const [touched, setTouched] = useState(false);
  const [said, setSaid] = useState("");
  const { index, note, spoken } = answerFor(text, seollal);

  useEffect(() => {
    if (!touched) return;
    const timer = setTimeout(() => setSaid(spoken), SPEAK_AFTER_MS);
    return () => clearTimeout(timer);
  }, [touched, spoken]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] min-[1100px]:grid-cols-[300px_minmax(0,1fr)] min-[1100px]:grid-rows-[auto_1fr] min-[1100px]:gap-x-8">
      <div>
        {heading}
        <div className="flex items-center gap-2 min-[1100px]:mt-6">
          <label htmlFor={id} className="sr-only">
            {ANSWER.label}
          </label>
          <input
            id={id}
            inputMode="numeric"
            autoComplete="off"
            maxLength={4}
            value={text}
            data-ux-key={key("year")}
            onFocus={(event) => event.target.select()}
            onChange={(event) => {
              setTouched(true);
              setText(yearDigits(event.target.value));
            }}
            className="h-12 w-[72px] shrink-0 rounded-[4px] border-[1.5px] border-(--kr-text) bg-(--kr-piece-1) px-1 text-center text-[20px] font-bold tabular-nums noscript:hidden"
          />
          {/* 답이 없어도 높이를 지켜 칠 때 표가 오르내리지 않는다. */}
          <div data-ux-key={key("answer")} className="flex min-h-[53px] max-[340px]:min-h-[73px] min-w-0 flex-1 flex-col justify-center">
            {index === null ? null : (
              <p className="flex items-baseline gap-x-1.5 text-[16px] leading-[28px] whitespace-nowrap">
                <span>
                  <span className="hidden noscript:inline">{firstYear}</span>
                  {ANSWER.after}
                </span>
                <strong className={`${SERIF} text-[24px]`}>{fillTemplate(ANSWER.name, { name: ganjiName(index) })}</strong>
                <span lang="zh-Hant" aria-hidden="true" className={`${GLYPHS} text-[20px]`}>
                  {ganjiGlyphs(index)}
                </span>
                <span className="tabular-nums">{fillTemplate(ANSWER.order, { n: index + 1 })}</span>
              </p>
            )}
            <p className={`${KR_CAPTION} min-h-5 text-balance`}>{note}</p>
          </div>
        </div>
        <p role="status" className="sr-only">
          {said}
        </p>
        <a href={`#${GANJI_YEARS_ID}`} className="hidden min-h-12 items-center underline underline-offset-4 noscript:inline-flex">
          {ANSWER.noScript}
        </a>
      </div>

      <nav
        id={GANJI_BOARD_ID}
        aria-label={BOARD.label}
        className="relative mt-2 scroll-mt-4 min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:row-start-1 min-[1100px]:mt-0"
      >
        <a
          href={`#${AFTER_BOARD_ID}`}
          className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-10 focus:flex focus:min-h-12 focus:items-center focus:bg-(--kr-text) focus:px-4 focus:text-(--kr-bg)"
        >
          {BOARD.skip}
        </a>
        {/* 좁은 칸에서는 번호가 이름에 붙어 「44정미」 로 읽혀 장 머리에만 둔다. */}
        <div aria-hidden="true" className="grid grid-cols-6 gap-x-1 text-center min-[600px]:hidden">
          {[1, 11, 21, 31, 41, 51].map((from) => (
            <span key={from} className="border-b border-(--kr-seam-line) bg-(--kr-piece-1) text-[13px] leading-[17px] text-(--kr-text-muted) tabular-nums">
              {from}~{from + 9}
            </span>
          ))}
        </div>
        <ol data-ux-key={key("board")} className="grid grid-flow-col grid-cols-6 grid-rows-[repeat(10,auto)] gap-x-1">
          {SIXTY.map((cell) => {
            const marked = cell === index;
            return (
              <li key={cell} className={cell % 10 === 9 ? undefined : "border-b border-(--kr-seam-line)"}>
                <a
                  href={`#${ganjiRowId(cell)}`}
                  aria-current={marked ? "true" : undefined}
                  className={`relative flex h-full min-h-[42px] flex-col items-center justify-center focus-visible:z-10 min-[600px]:min-h-[52px] ${marked ? "bg-(--kr-text) text-(--kr-bg)" : "bg-(--kr-piece-1)"}`}
                >
                  <span className="sr-only">{fillTemplate(BOARD.spokenOrder, { n: cell + 1 })} </span>
                  <span
                    aria-hidden="true"
                    className={`absolute top-1 left-1.5 hidden text-[13px] leading-[17px] tabular-nums min-[600px]:block ${marked ? "" : "text-(--kr-text-muted)"}`}
                  >
                    {cell + 1}
                  </span>
                  <span className={`${SERIF} text-[17px] leading-[20px] min-[600px]:text-[20px] min-[600px]:leading-[22px]`}>{ganjiName(cell)}</span>
                  <span lang="zh-Hant" aria-hidden="true" className={`${GLYPHS} text-[20px] leading-[22px] min-[600px]:text-[26px] min-[600px]:leading-[28px]`}>
                    {ganjiGlyphs(cell)}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      <div id={AFTER_BOARD_ID} tabIndex={-1} className="mt-3 min-[1100px]:col-start-1 min-[1100px]:row-start-2">
        {children}
      </div>
    </div>
  );
}
