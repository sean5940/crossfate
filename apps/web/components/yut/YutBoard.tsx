/** 스물아홉 밭의 이름을 적은 네모 윷판과, 참먹이까지 가는 길 넷을 하나씩 그은 작은 판이다. */
import type { JSX } from "react";

import { FIELDS, fieldOf, ROUTES, TURNING } from "@/lib/yut/board";

const SPAN = 30;
/** 판 한 변이 30 인 칸 좌표를 그림 좌표로 옮긴다. */
const scaler = (size: number, margin: number) => (value: number) => Math.round((margin + (value * (size - margin * 2)) / SPAN) * 10) / 10;

const BOARD = 372;
const at = scaler(BOARD, 26);
const LINE = "stroke-(--kr-text-muted)";

/** 도는 방향을 알리는 꺾쇠다. 두 밭 사이에 놓는다. */
const TURNS: readonly { x: number; y: number; angle: number }[] = [
  { x: 30, y: 15, angle: -90 },
  { x: 15, y: 0, angle: 180 },
  { x: 0, y: 15, angle: 90 },
  { x: 15, y: 30, angle: 0 },
  { x: 22.5, y: 7.5, angle: 135 },
  { x: 7.5, y: 22.5, angle: 135 },
  { x: 7.5, y: 7.5, angle: 45 },
  { x: 22.5, y: 22.5, angle: 45 },
];

export function YutBoard({ label }: { label: string }): JSX.Element {
  return (
    <svg viewBox={`0 0 ${BOARD} ${BOARD}`} role="img" aria-label={label} data-ux-key="ux.yut.01.board" className="block h-auto w-full max-w-[460px]">
      <path d={`M${at(0)} ${at(0)}H${at(30)}V${at(30)}H${at(0)}ZM${at(0)} ${at(0)}L${at(30)} ${at(30)}M${at(30)} ${at(0)}L${at(0)} ${at(30)}`} fill="none" strokeWidth="1.5" className={LINE} />
      {TURNS.map(({ x, y, angle }) => (
        <path key={`${x} ${y}`} d="M-3.5 -5.5L3.5 0L-3.5 5.5" transform={`translate(${at(x)} ${at(y)}) rotate(${angle})`} fill="none" strokeWidth="2.4" className="stroke-(--kr-hongwha)" />
      ))}
      {FIELDS.map(({ name, x, y }) => (
        <g key={name} data-field={name} transform={`translate(${at(x)} ${at(y)})`}>
          {TURNING.has(name) ? <circle r="25" strokeWidth="1.5" className={`fill-(--kr-bg) ${LINE}`} /> : null}
          <circle r="20.5" strokeWidth="1.5" className={`${TURNING.has(name) ? "fill-(--kr-yeonchija) dark:fill-(--kr-jjok-night)" : "fill-(--kr-saemosi) dark:fill-(--kr-ottchil-raised)"} ${LINE}`} />
          <text textAnchor="middle" dy="0.36em" fontSize={name.length > 2 ? 12.5 : 14} className="fill-(--kr-text) font-[family-name:var(--kr-font-sans)] font-bold">
            {name}
          </text>
        </g>
      ))}
    </svg>
  );
}

const SMALL = 120;
const small = scaler(SMALL, 12);

export function RouteBoard({ route }: { route: (typeof ROUTES)[number] }): JSX.Element {
  const path = [fieldOf("참먹이"), ...route.fields.map(fieldOf)].map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${small(x)} ${small(y)}`);
  const [before, last] = route.fields.slice(-2).map(fieldOf);
  const angle = before && last ? (Math.atan2(last.y - before.y, last.x - before.x) * 180) / Math.PI : 0;
  return (
    <svg viewBox={`0 0 ${SMALL} ${SMALL}`} aria-hidden="true" focusable="false" className="block h-auto w-full max-w-[150px]">
      {FIELDS.map(({ name, x, y }) => (
        <circle key={name} cx={small(x)} cy={small(y)} r={TURNING.has(name) ? 3.6 : 2.2} className="fill-(--kr-text-muted)" />
      ))}
      <path d={path.join("")} fill="none" strokeWidth="3" strokeLinejoin="round" className="stroke-(--kr-hongwha)" />
      <path d="M-10 -6.5L2 0L-10 6.5Z" transform={`translate(${small(30)} ${small(30)}) rotate(${angle})`} className="fill-(--kr-hongwha)" />
    </svg>
  );
}
