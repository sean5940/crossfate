/**
 * 입춘첩 두 폭이다. 단위는 밀리미터이고 한 폭이 59.4×277 이다. 화면, 저장하는 그림, 인쇄 파일, 공유 그림이 함께 쓴다.
 * 위의 연잎과 아래의 연꽃은 『열양세시기』가 적은 궁중 종이의 무늬를 보고 선으로 새로 그렸다.
 */
import type { JSX } from "react";

import type { Phrase } from "@/content/ipchun/phrases";
import type { Glyphs } from "@/lib/ipchun/sheets";

export const STRIP = { width: 59.4, height: 277 } as const;
/** 대문 두 짝에 하나씩 놓이는 간격이다. */
export const DOOR_GAP = 92;

const LEAF_Y = 21;
const FLOWER_Y = 262;
/** 글자가 놓이는 자리의 위아래 끝이다. */
const TEXT = { top: 36, bottom: 236 } as const;

const n = (value: number): string => String(Number(value.toFixed(2)));

/** 물결진 가장자리와 가운데에서 퍼지는 잎맥이다. */
function leafPath(): { edge: string; veins: string } {
  const lobes = 11;
  const [rx, ry] = [21, 8.6];
  const point = (turn: number, scale: number): [number, number] => [Math.cos(turn) * rx * scale, Math.sin(turn) * ry * scale];
  const angle = (at: number): number => (at / lobes) * Math.PI * 2 + Math.PI / 2;
  let edge = "";
  let veins = "";
  for (let i = 0; i <= lobes; i += 1) {
    const [x, y] = point(angle(i), 0.94);
    if (i === 0) edge += `M${n(x)} ${n(y)}`;
    else {
      const [cx, cy] = point(angle(i - 0.5), 1.13);
      edge += `Q${n(cx)} ${n(cy)} ${n(x)} ${n(y)}`;
    }
    if (i === lobes) break;
    const [fromX, fromY] = point(angle(i), 0.17);
    const [toX, toY] = point(angle(i), 0.8);
    veins += `M${n(fromX)} ${n(fromY - 0.6)}L${n(toX)} ${n(toY)}`;
  }
  return { edge: `${edge}Z`, veins };
}

const LEAF = leafPath();
/** 뒤의 꽃잎부터 그려 가운데가 맨 앞에 온다. */
const PETALS = [-74, 74, -50, 50, -25, 25, 0] as const;

export function Strip({ chars, glyphs, ink, paper, x = 0, cut = false }: { chars: string; glyphs: Glyphs; ink: string; paper: string; x?: number; /** 가위로 자를 자리를 점선으로 긋는다. */ cut?: boolean }): JSX.Element {
  const { width, height } = STRIP;
  const all = [...chars];
  const size = all.length > 4 ? 39 : 46;
  const pitch = Math.min(size * 1.12, (TEXT.bottom - TEXT.top - size) / Math.max(1, all.length - 1));
  const top = (TEXT.top + TEXT.bottom - size - pitch * (all.length - 1)) / 2;
  return (
    <g transform={`translate(${n(x)} 0)`}>
      <path d={`M0 0H${width}V${height}H0Z`} fill={paper} stroke={cut ? ink : "none"} strokeWidth="0.25" strokeDasharray="1.4 1.8" />
      <g fill="none" stroke={ink}>
        <path d={`M3.4 3.4H${n(width - 3.4)}V${n(height - 3.4)}H3.4Z`} strokeWidth="1.1" />
        <path d={`M5.4 5.4H${n(width - 5.4)}V${n(height - 5.4)}H5.4Z`} strokeWidth="0.4" />
        <g transform={`translate(${width / 2} ${LEAF_Y})`} strokeWidth="0.7" strokeLinejoin="round" strokeLinecap="round">
          <path d={LEAF.edge} />
          <path d={LEAF.veins} strokeWidth="0.45" />
          <ellipse cy="-0.6" rx="2.6" ry="1.1" />
        </g>
        <g transform={`translate(${width / 2} ${FLOWER_Y})`} strokeWidth="0.7" strokeLinejoin="round">
          {PETALS.map((turn) => (
            <path key={turn} transform={`rotate(${turn})`} d="M0 0C-6.6-5-5.6-14.5 0-20.5C5.6-14.5 6.6-5 0 0Z" fill={paper} />
          ))}
          <path d="M-9 1.6Q0 4.4 9 1.6" strokeLinecap="round" />
        </g>
      </g>
      <g fill={ink}>
        {all.map((char, index) => (
          <path key={index} transform={`translate(${n((width - size) / 2)} ${n(top + pitch * index)}) scale(${size / 1000})`} d={glyphs[char]} />
        ))}
      </g>
    </g>
  );
}

/** 오른쪽 폭이 앞 구절이다. */
export function StripPair({ phrase, gap, ...rest }: { phrase: Phrase; gap: number; glyphs: Glyphs; ink: string; paper: string; cut?: boolean }): JSX.Element {
  const [first, second] = phrase.columns;
  return (
    <>
      <Strip chars={second.chars} {...rest} />
      <Strip chars={first.chars} x={STRIP.width + gap} {...rest} />
    </>
  );
}

export const pairWidth = (gap: number): number => STRIP.width * 2 + gap;
