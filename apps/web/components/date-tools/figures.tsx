// 택일 화면의 그림이다. 좌표가 모두 고정 숫자라 서버와 브라우저가 같은 글을 낸다.
import type { JSX } from "react";

/** 붉은 표지를 실로 엮은 책력이다. 본문 글자는 그리지 않는다. */
export function AlmanacFigure({ label, className }: { label: string; className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 104 104" role="img" aria-label={label} className={className}>
      <path d="M24 14h62v80H24z" fill="var(--kr-saemosi)" stroke="var(--kr-ottchil)" strokeWidth="1.5" />
      <path d="M86 18l4 3v76H28l-4-3" fill="var(--kr-saemosi)" stroke="var(--kr-ottchil)" strokeWidth="1.5" />
      <path d="M18 10h64v80H18z" fill="var(--kr-somok)" stroke="var(--kr-ottchil)" strokeWidth="1.5" />
      <path d="M30 10v80" stroke="var(--kr-saemosi)" strokeWidth="1.5" />
      <path d="M18 22h12M18 36h12M18 50h12M18 64h12M18 78h12" stroke="var(--kr-saemosi)" strokeWidth="1.5" />
      <path d="M40 20h14v42H40z" fill="var(--kr-yeonchija)" stroke="var(--kr-ottchil)" strokeWidth="1" />
      <path d="M43 23h8v36h-8z" fill="none" stroke="var(--kr-somok)" strokeWidth="1" />
    </svg>
  );
}

const PATCHES = [
  "var(--kr-yeonjjok)",
  "var(--kr-yeonchija)",
  "var(--kr-yeonssuk)",
  "var(--kr-saemosi)",
  "var(--kr-chija-mid)",
] as const;

const EMPTY_CELL = 9;

/** 한 칸이 비어 있는 조각보 달력이다. 뜻은 곁의 글이 다 전하므로 읽어 주지 않는다. */
export function EmptyCalendarFigure({ className }: { className?: string }): JSX.Element {
  return (
    <svg viewBox="0 0 112 88" aria-hidden="true" className={className}>
      <rect width="112" height="88" fill="var(--kr-seam-line)" />
      <rect x="2" y="2" width="108" height="14" fill="var(--kr-jjok)" />
      {Array.from({ length: 15 }, (_, index) => (
        <rect
          key={index}
          x={2 + (index % 5) * 22}
          y={18 + Math.floor(index / 5) * 23}
          width="20"
          height="21"
          fill={index === EMPTY_CELL ? "var(--kr-bg)" : PATCHES[(index * 2) % PATCHES.length]}
        />
      ))}
    </svg>
  );
}
