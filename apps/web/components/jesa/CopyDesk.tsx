"use client";

/** 종이에 손으로 옮겨 쓰는 동안 보는 창이다. 한 글자씩 크게 보인다. 새 주소를 만들지 않아 뒤로 가도 넣은 값이 남는다. */
import { useEffect, useId, useRef, useState, type JSX } from "react";

import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { JibangToolCopy } from "@/content/jesa/jibang-copy/types";
import { fmt } from "@/i18n/format";
import { GLYPH_BOX, type JibangGlyphs } from "@/lib/jibang/glyphs";
import { placeCells } from "@/lib/jibang/paper";
import { readChar } from "@/lib/jibang/reading";
import type { JibangLines } from "@/lib/jibang/who";

import { JibangGlyph, JibangSheet } from "./JibangSheet";
import { jesaKey } from "./keys";

export function CopyDesk({ lines, glyphs, copy, onClose }: { lines: JibangLines; glyphs: JibangGlyphs; copy: JibangToolCopy; onClose: () => void }): JSX.Element | null {
  const { writing, left, right, reading } = copy;
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [at, setAt] = useState(0);
  const cells = placeCells(lines);
  const cell = cells[at];

  useEffect(() => {
    // 치울 때 닫지 않는다. 닫힘 이벤트가 개발 모드의 두 번째 그림까지 닫는다. 창은 요소가 사라지면 함께 사라진다.
    if (dialog.current?.open === false) dialog.current.showModal();
  }, []);

  if (cell === undefined || !("char" in cell)) return null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-dvw max-w-none overflow-y-auto overscroll-contain bg-(--kr-bg) text-(--kr-text)"
    >
      <div className="mx-auto flex min-h-full max-w-[880px] flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 id={titleId} className={KR_HEADLINE}>
            {writing.title}
          </h2>
          <Button variant="secondary" uxKey={jesaKey("jibang", "copy_close")} onClick={() => dialog.current?.close()} className="w-auto!">
            {writing.close}
          </Button>
        </div>
        <div className="flex flex-1 items-center justify-center gap-4">
          <JibangSheet lines={lines} glyphs={glyphs} at={at} className="h-[min(34dvh,440px)] w-auto shrink-0 min-[700px]:h-[min(46dvh,440px)]" />
          <svg viewBox={`0 0 ${GLYPH_BOX} ${GLYPH_BOX}`} aria-hidden="true" focusable="false" className="aspect-square min-w-0 flex-1 border border-(--kr-text-muted) bg-white fill-black max-w-[440px]">
            <path d={`M${GLYPH_BOX / 2} 0V${GLYPH_BOX}M0 ${GLYPH_BOX / 2}H${GLYPH_BOX}`} className="fill-none stroke-(--kr-seam)" strokeWidth="4" strokeDasharray="24 20" />
            <JibangGlyph glyphs={glyphs} char={cell.char} x={GLYPH_BOX / 2} y={GLYPH_BOX / 2} size={GLYPH_BOX * 0.86} />
          </svg>
        </div>
        <div aria-live="polite" aria-atomic="true" className="text-center">
          <p className={`${KR_BRAND} tabular-nums`}>
            {fmt(writing.at, { at: at + 1, all: cells.length })} · {readChar(cell.sound, reading)}
            {lines.length > 1 ? <span className={KR_LABEL}> ({fmt(writing.line, { side: cell.line === 0 ? left : right })})</span> : null}
          </p>
          <p className={KR_BODY}>{fmt(writing.height, { cm: (cell.y / 10).toFixed(1) })}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 pb-2">
          <Button variant="secondary" uxKey={jesaKey("jibang", "copy_before")} disabled={at === 0} onClick={() => setAt(at - 1)} className="min-h-14!">
            {writing.before}
          </Button>
          <Button variant="secondary" uxKey={jesaKey("jibang", "copy_after")} disabled={at === cells.length - 1} onClick={() => setAt(at + 1)} className="min-h-14!">
            {writing.after}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
