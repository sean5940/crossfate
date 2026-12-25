/**
 * 한가운데 구멍에 보름달이 찬 방패연이다. 화면과 공유 그림이 함께 쓴다. 뜻은 곁의 글이 맡아 장식으로 둔다.
 * 종이 비율은 한국민족문화대백과사전 「연」 의 너비 46, 길이 56 이고 색은 부르는 쪽이 정한다.
 */
import type { JSX } from "react";

export interface KiteTones {
  paper: string;
  /** 이마의 반달이다. */
  brow: string;
  /** 아래쪽 치마 두 폭이다. */
  skirt: string;
  /** 댓살과 테두리다. */
  bamboo: string;
  /** 구멍으로 보이는 밤하늘이다. */
  sky: string;
}

const HOLE = 30;
const MOON = 27;

export function MoonKite({ tones, className }: { tones: KiteTones; className?: string }): JSX.Element {
  const { paper, brow, skirt, bamboo, sky } = tones;
  return (
    <svg viewBox="0 0 142 172" className={className} aria-hidden="true" focusable="false" strokeLinejoin="round">
      <g transform="translate(2 2)">
        <path d="M0 0H138V168H0Z" fill={paper} />
        <path d="M0 118L69 168H0ZM138 118L69 168H138Z" fill={skirt} />
        <path d="M43 9H95A26 23 0 0 1 43 9Z" fill={brow} />
        <circle cx="69" cy="84" r={HOLE} fill={sky} />
        <circle cx="69" cy="84" r={MOON} fill="var(--kr-jagae)" />
        <g fill="none" stroke={bamboo} strokeWidth="2">
          <path d="M0 0H138V168H0Z" />
          <path d="M0 5H138M69 0V54M69 114V168M0 84H39M99 84H138M0 0L48 58M90 110L138 168M138 0L90 58M48 110L0 168" />
          {/* 댓살은 구멍 위로도 지난다. 달이 흐려지지 않게 옅게 긋는다. */}
          <path d="M69 54V114M39 84H99M48 58L90 110M90 58L48 110" strokeOpacity="0.1" />
        </g>
      </g>
    </svg>
  );
}
