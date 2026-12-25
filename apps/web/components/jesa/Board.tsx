/** 나무 상 하나다. 그릇은 그림이고 이름은 진짜 글자다. 폭이 줄면 그릇만 작아지고 글자 크기는 그대로다. */
import type { CSSProperties, JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { BOARD_WORDS, DISH_NAMES, ROW_NOTES, TOGETHER_NAMES } from "@/content/jesa/sang";
import { fmt } from "@/i18n/format";
import { BOARDS, type BoardKey, type BoardRow, type DishKind } from "@/lib/jesa/boards";

import { Dish, dishWidth } from "./Dish";
import { WOOD } from "./dish-parts";

/** 가장 넓은 줄에 드는 그릇 수다. 한 상 안의 그릇은 모두 같은 크기로 보인다. */
const FIT: Readonly<Record<BoardKey, number>> = { gije: 5.6, seol: 4.5, chuseok: 4.5, small: 4.5 };
/** 줄 번호 자리와 양쪽 여백이다. */
const EDGE = 46;

const TOP = "bg-(--wood) text-(--kr-saemosi)";
const RIM = "border-[6px] border-[color-mix(in_srgb,var(--kr-ottchil)_62%,var(--kr-ink-muted))]";
const PAPER = "print:border print:border-black print:bg-white print:text-black";

export function Board({ board, labelledBy }: { board: BoardKey; labelledBy: string }): JSX.Element {
  return (
    <figure aria-labelledby={labelledBy} data-board={board} className="[container-type:inline-size] min-w-0 break-inside-avoid">
      <div className={`${KR_LABEL} flex items-end justify-between px-1 pb-1`}>
        <span>{BOARD_WORDS.left}</span>
        <span className="flex items-end gap-1.5 font-bold">
          <Tablet />
          {BOARD_WORDS.top}
        </span>
        <span>{BOARD_WORDS.right}</span>
      </div>
      <div className={`relative isolate ${TOP} ${RIM} ${PAPER}`} style={{ "--wood": WOOD, "--dish": `calc((100cqw - ${EDGE}px) / ${FIT[board]})` } as CSSProperties}>
        <ol className="py-1">
          {BOARDS[board].map((row, at) => (
            <Row key={row.dishes[0]} row={row} count={at + 1} />
          ))}
        </ol>
      </div>
      <p className={`${KR_LABEL} pt-1 text-center font-bold`}>{BOARD_WORDS.bottom}</p>
    </figure>
  );
}

function Row({ row: { dishes, together, note }, count }: { row: BoardRow; count: number }): JSX.Element {
  return (
    <li className="relative flex items-center border-t border-[color-mix(in_srgb,var(--kr-saemosi)_24%,transparent)] px-1 pt-1.5 pb-1 first:border-t-0 print:border-black/30">
      <Grain of={count} />
      <span className={`${KR_CAPTION} w-4 shrink-0 text-center tabular-nums`} aria-hidden="true">
        {count}
      </span>
      <div className="min-w-0 flex-1">
        <span className="sr-only">{fmt(BOARD_WORDS.row, { n: count })}</span>
        <ul className="flex items-start justify-evenly">
          {together === undefined ? (
            dishes.map((kind) => <Cell key={kind} kinds={[kind]} name={DISH_NAMES[kind]} />)
          ) : (
            <Cell kinds={dishes} name={TOGETHER_NAMES[together]} />
          )}
        </ul>
        {note === undefined ? null : <p className={`${KR_LABEL} text-center text-(--kr-yeonchija) print:text-black`}>{ROW_NOTES[note]}</p>}
      </div>
    </li>
  );
}

function Cell({ kinds, name }: { kinds: readonly DishKind[]; name: string }): JSX.Element {
  return (
    <li className="flex flex-col items-center">
      <span className="flex gap-3">
        {kinds.map((kind) => (
          <span key={kind} className="block" style={{ width: `calc(var(--dish) * ${dishWidth(kind) / 100})` }}>
            <Dish kind={kind} className="block h-auto w-full" />
          </span>
        ))}
      </span>
      {/* 두 낱말 이름은 아주 좁은 폭에서만 두 줄로 갈린다. */}
      <span className={`${KR_LABEL} font-bold! text-center ${name.includes(" ") ? "w-min min-[380px]:w-auto min-[380px]:whitespace-nowrap" : "whitespace-nowrap"}`}>{name}</span>
    </li>
  );
}

/** 지방이나 사진을 모신 틀이다. 글귀는 넣지 않는다. */
function Tablet(): JSX.Element {
  return (
    <svg viewBox="0 0 24 30" width="19" height="24" aria-hidden="true" focusable="false">
      <path d="M2 28H22V24H19V5Q12 -1 5 5V24H2Z" fill="var(--kr-ink-muted)" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M8 8H16V22H8Z" fill="var(--kr-saemosi)" />
    </svg>
  );
}

/** 나뭇결이다. 그릇이 놓인 높이에만 있어 이름과 안내 글을 지나지 않는다. */
const GRAIN = [
  ["M0 12Q22 6 46 14T100 9", "M0 38Q30 46 55 35T100 41", "M0 63Q18 58 40 66T100 60", "M0 88Q35 94 62 85T100 91"],
  ["M0 8Q26 15 50 7T100 12", "M0 33Q20 27 45 36T100 30", "M0 58Q34 65 58 55T100 62", "M0 86Q24 80 48 89T100 83"],
] as const;

function Grain({ of }: { of: number }): JSX.Element {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-x-0 top-1 -z-10 h-[calc(var(--dish)*0.8)] w-full print:hidden">
      <g fill="none" stroke="var(--kr-ottchil)" strokeWidth="1" opacity="0.2">
        {GRAIN[of % 2 === 0 ? 0 : 1].map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
}
