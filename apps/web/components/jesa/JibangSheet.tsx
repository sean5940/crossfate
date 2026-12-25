/** 지방 종이 한 장이다. 화면·인쇄·보고 쓰기가 이 그림을 함께 쓴다. 읽는 소리는 부르는 쪽이 글로 적는다. */
import type { JSX } from "react";

import { GLYPH_BOX, type JibangGlyphs } from "@/lib/jibang/glyphs";
import { PAPER, placeCells } from "@/lib/jibang/paper";
import type { JibangLines } from "@/lib/jibang/who";

/** 윤곽선이 없는 글자를 조용히 빠뜨리면 틀린 지방이 나온다. */
function outlineOf(glyphs: JibangGlyphs, char: string): string {
  const outline = glyphs[char];
  if (outline === undefined) throw new Error(`${char} 의 윤곽선이 없습니다`);
  return outline;
}

/** 가운데가 (x, y) 이고 한 변이 `size` 인 글자다. */
export function JibangGlyph({ glyphs, char, x, y, size }: { glyphs: JibangGlyphs; char: string; x: number; y: number; size: number }): JSX.Element {
  return <path d={outlineOf(glyphs, char)} transform={`translate(${(x - size / 2).toFixed(2)} ${(y - size / 2).toFixed(2)}) scale(${size / GLYPH_BOX})`} />;
}

export function JibangSheet({ lines, glyphs, at, className }: { lines: JibangLines; glyphs: JibangGlyphs; at?: number; className?: string }): JSX.Element {
  return (
    <svg viewBox={`0 0 ${PAPER.width} ${PAPER.height}`} aria-hidden="true" focusable="false" className={`fill-black ${className ?? ""}`}>
      <rect x="0.1" y="0.1" width={PAPER.width - 0.2} height={PAPER.height - 0.2} className="fill-white stroke-(--kr-seam-day)" strokeWidth="0.2" />
      {placeCells(lines).map((cell, index) => (
        <g key={`${cell.line}-${cell.y}`}>
          {index === at ? <rect x={cell.x - cell.size * 0.62} y={cell.y - cell.size * 0.62} width={cell.size * 1.24} height={cell.size * 1.24} className="fill-none stroke-(--kr-somok)" strokeWidth="1" /> : null}
          {"gapHeight" in cell ? (
            <rect data-gap="" x={cell.x - cell.size / 2} y={cell.y - cell.gapHeight / 2} width={cell.size} height={cell.gapHeight} className="fill-(--kr-seam)" />
          ) : (
            <JibangGlyph glyphs={glyphs} char={cell.char} x={cell.x} y={cell.y} size={cell.size} />
          )}
        </g>
      ))}
    </svg>
  );
}
