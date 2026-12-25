/** 종이에만 나오는 한 장이다. 지방은 왼쪽 위에서 시작하고 오른쪽 띠에 자르는 법과 자를 둔다(`app/globals.css` 의 `jibang-sheet`). */
import type { ReactPortal } from "react";
import { createPortal } from "react-dom";

import { soundOf } from "@crossfate/engines/jibang";

import { JIBANG_TOOL } from "@/content/jesa/jibang-tool";
import { fmt } from "@/i18n/format";
import type { JibangGlyphs } from "@/lib/jibang/glyphs";
import type { JibangLines } from "@/lib/jibang/who";

import { JibangSheet } from "./JibangSheet";

export function JibangPrint({ name, sheets, glyphs, pageUrl }: { name: string; sheets: readonly JibangLines[]; glyphs: JibangGlyphs; pageUrl: string }): ReactPortal {
  const { sheet } = JIBANG_TOOL;
  // 조각의 안쪽 여백과 솔기 선이 종이에 따라 나오지 않게 화면 틀 밖에 그린다. 고른 뒤에만 부르므로 서버에서는 돌지 않는다.
  return createPortal(
    <section data-print-area="" data-print-page="jibang" className="hidden print:flex">
      {sheets.map((lines, at) => (
        <JibangSheet key={at} lines={lines} glyphs={glyphs} className="h-[220mm] w-[60mm] shrink-0" />
      ))}
      <div className="ml-[8mm] w-[54mm] break-keep text-[11px] leading-[17px]">
        <p className="text-[14px] leading-[20px] font-bold">{fmt(sheet.whose, { name })}</p>
        {sheets.map((lines, at) => (
          <p key={at} className="mt-1">
            {lines.map((line) => soundOf(line, "")).join(", ")}
          </p>
        ))}
        {sheets.some((lines) => lines.length > 1) ? <p className="mt-2">{sheet.sides}</p> : null}
        <p className="mt-2">{sheet.cut}</p>
        <svg viewBox="0 0 50 4" aria-hidden="true" className="mt-4 h-[4mm] w-[50mm]">
          <path d="M0.1 0V4M0 2H50M49.9 0V4" className="fill-none stroke-black" strokeWidth="0.2" />
        </svg>
        <p className="mt-1">{sheet.ruler}</p>
        <p className="mt-4">{pageUrl.replace(/^https?:\/\//, "")}</p>
      </div>
    </section>,
    document.body,
  );
}
