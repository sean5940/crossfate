"use client";

import { useId, useState } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_SECONDARY_BUTTON, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { fillCopy, newyearCopy } from "@/components/newyear/newyear-copy";
import type { NewyearLocale } from "@/server/newyear/texts";

/** 좁은 폭에서 처음부터 보이는 달 수다. */
const FIRST_MONTHS = 4;

/**
 * 열두 달 글이다. 좁은 폭은 네 달만 보이고 버튼으로 모두 편다. 넓은 폭은 처음부터 모두 보인다.
 * 글은 늘 문서에 있고 숨기기는 CSS 가 맡아 서버와 브라우저의 첫 그리기가 같다.
 */
export function NewyearMonths({
  locale,
  months,
  tracked,
}: {
  locale: NewyearLocale;
  months: readonly string[];
  /** 내 결과에서만 첫 보임을 센다. */
  tracked: boolean;
}) {
  const { result } = newyearCopy(locale);
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <section aria-labelledby={`${id}-title`} className="grid min-w-0 gap-0.5">
      <KrPiece tone="jjok" as="div" className="py-4">
        <h2 id={`${id}-title`} className={KR_HEADLINE}>
          {result.monthsTitle}
        </h2>
      </KrPiece>
      {/* 열두 달을 펴면 묶음이 화면보다 길어져 절반이 보이는 때가 없다. 조금만 보여도 센다. */}
      <TrackOnFirstView event="tojeong_month_view" params={{}} threshold={0.1} enabled={tracked}>
        <ol id={`${id}-list`} className="grid gap-0.5 min-[600px]:grid-cols-2">
          {months.map((text, index) => (
            <li
              key={index}
              className={`relative isolate min-w-0 bg-(--kr-piece-1) p-5 outline-2 outline-(--kr-seam-line) ${
                index >= FIRST_MONTHS && !open ? "max-[1099px]:hidden" : ""
              }`}
            >
              <h3 className={`${KR_BRAND} tabular-nums`}>{fillCopy(result.month, { month: String(index + 1) })}</h3>
              <p className={`${KR_BODY} mt-1`}>{text}</p>
            </li>
          ))}
        </ol>
      </TrackOnFirstView>
      <KrPiece as="div" className="py-4 min-[1100px]:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          onClick={() => setOpen((current) => !current)}
          data-ux-key="ux.newyear_screens.02.months_more"
          className={KR_SECONDARY_BUTTON}
        >
          {open ? result.monthsLess : result.monthsMore}
          <KrIcon name="down" size={20} className={open ? "rotate-180" : ""} />
        </button>
      </KrPiece>
    </section>
  );
}
