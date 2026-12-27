/**
 * 닫힌 나무 대문 두 짝이다. 입춘첩은 이 위에 따로 얹는다. 화면과 저장하는 그림과 공유 그림이 함께 쓴다.
 * 판자와 띳장과 문고리만 그리고 색은 부르는 쪽이 정한다.
 */
import type { JSX } from "react";

export interface DoorTones {
  wood: string;
  /** 판자 사이와 문짝 사이의 줄이다. */
  seam: string;
  /** 가로 띳장이다. */
  batten: string;
  ring: string;
}

const HALF = 400;
const PLANK = 54;
const HEIGHT = 400;
const BATTENS = [64, 312] as const;

/** 가운데가 두 문짝이 만나는 자리다. 옆이 잘려도 같은 문으로 보인다. */
export function Door({ tones, className }: { tones: DoorTones; className?: string }): JSX.Element {
  const { wood, seam, batten, ring } = tones;
  const planks = Array.from({ length: Math.floor(HALF / PLANK) }, (_, i) => (i + 1) * PLANK).flatMap((x) => [-x, x]);
  return (
    <svg viewBox={`${-HALF} 0 ${HALF * 2} ${HEIGHT}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true" focusable="false">
      <path d={`M${-HALF} 0H${HALF}V${HEIGHT}H${-HALF}Z`} fill={wood} />
      <path d={planks.map((x) => `M${x} 0V${HEIGHT}`).join("")} stroke={seam} strokeWidth="1.5" />
      {BATTENS.map((y) => (
        <path key={y} d={`M${-HALF} ${y}H${HALF}V${y + 24}H${-HALF}Z`} fill={batten} stroke={seam} strokeWidth="1.5" />
      ))}
      <path d={`M0 0V${HEIGHT}`} stroke={seam} strokeWidth="5" />
      <g fill="none" stroke={ring} strokeWidth="4">
        {[-23, 23].map((x) => (
          <g key={x}>
            <circle cx={x} cy="196" r="6" fill={ring} />
            <circle cx={x} cy="211" r="13" />
          </g>
        ))}
      </g>
    </svg>
  );
}
