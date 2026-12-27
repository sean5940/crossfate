/**
 * 색동 소매 열 칸이다. 한 칸이 하루이고 이어 쉬는 날만 물든다.
 * 천은 SVG 가, 글자는 그 위의 HTML 이 그린다. 두 층이 같은 비율로 폭을 나눠 어느 폭에서도 칸이 맞는다.
 * 화면 읽기 기능은 이 그림 대신 답과 결과 줄을 읽는다.
 */
import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import type { SleeveCell } from "@/server/seollal/view";

const VIEW_WIDTH = 1000;
const VIEW_HEIGHT = 164;
const CELL = 94;
const CELLS = 10;
/** 끝동과 거들지가 시작하는 자리다. */
const CUFF = CELL * CELLS;
const LINING = 970;
/** 위는 곧고 아래는 배래처럼 부르다 소맷부리로 좁아진다. */
const SHAPE = "M2 2H998V83H940C880 85 850 110 770 132C640 172 290 178 2 100Z";
const CLIP = "seollal-sleeve";

/** 이웃한 칸끼리 색이 겹치지 않는 차례다. 셋째 칸이 설날이다. */
const TONES: readonly string[] = [
  "fill-(--kr-yeonjjok) dark:fill-(--kr-jjok-night)",
  "fill-(--kr-yeonchija) dark:fill-(--kr-ink-muted)",
  "fill-(--kr-hongwha)",
  "fill-(--kr-yeonssuk) dark:fill-(--kr-ssuk-night)",
  "fill-(--kr-chija-mid) dark:fill-(--kr-jjok-night)",
  "fill-(--kr-yeonjjok) dark:fill-(--kr-ink-muted)",
  "fill-(--kr-yeonchija) dark:fill-(--kr-ssuk-night)",
  "fill-(--kr-yeonssuk) dark:fill-(--kr-jjok-night)",
  "fill-(--kr-chija-mid) dark:fill-(--kr-ink-muted)",
  "fill-(--kr-yeonjjok) dark:fill-(--kr-ssuk-night)",
];
const PLAIN = "fill-(--kr-saemosi) dark:fill-(--kr-ottchil)";
const SEAM = "stroke-(--kr-seam-day) dark:stroke-(--kr-ink-muted)";
const SEOLLAL_CELL = 2;
/** 춘절인 6일 칸의 가운데다. 폭에 대한 백분율이다. */
const CHINA_AT = (1.5 * CELL * 100) / VIEW_WIDTH;
/** 낮은 휴대폰에서는 소매를 낮춰 첫 화면에 보내기 단추까지 보인다. 이보다 낮추면 끝 칸의 셋째 줄이 배래에 닿는다. */
const HEIGHT = "h-[164px] max-[1100px]:supports-[height:1svh]:h-[clamp(140px,calc(100svh-524px),164px)]";

export function Sleeve({ cells, names, china }: { cells: readonly SleeveCell[]; names: readonly (string | null)[]; china: string }): JSX.Element {
  return (
    <div aria-hidden="true" data-ux-key="ux.seollal.01.sleeve" className={`relative ${HEIGHT} max-w-[640px] print:hidden`}>
      <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} preserveAspectRatio="none" className="absolute inset-0 size-full">
        <clipPath id={CLIP}>
          <path d={SHAPE} />
        </clipPath>
        <g clipPath={`url(#${CLIP})`}>
          {cells.map(({ day }, index) => (
            <rect key={day} data-day={day} data-filled={names[index] === null ? undefined : ""} x={index * CELL} width={CELL} height={VIEW_HEIGHT} className={names[index] === null ? PLAIN : TONES[index]} />
          ))}
          <rect x={CUFF} width={LINING - CUFF} height={VIEW_HEIGHT} className="fill-(--kr-jjok)" />
          <rect x={LINING} width={VIEW_WIDTH - LINING} height={VIEW_HEIGHT} className="fill-white dark:fill-(--kr-mosi)" />
          {[...cells.keys()].slice(1).map((index) => (
            <path key={index} d={`M${index * CELL} 0V${VIEW_HEIGHT}`} vectorEffect="non-scaling-stroke" strokeWidth="2" className={SEAM} />
          ))}
          <path d={`M${SEOLLAL_CELL * CELL} 3H${(SEOLLAL_CELL + 1) * CELL}`} vectorEffect="non-scaling-stroke" strokeWidth="1.5" className="stroke-transparent dark:stroke-(--kr-jagae)" />
        </g>
        <path d={SHAPE} fill="none" vectorEffect="non-scaling-stroke" strokeWidth="2" className={SEAM} />
      </svg>
      <div className="absolute inset-x-0 top-0 grid grid-cols-[repeat(10,minmax(0,94fr))_minmax(0,60fr)] pt-1.5 text-center">
        {cells.map(({ day, weekday }, index) => {
          const name = names[index] ?? null;
          return (
            <div key={day} className={`${KR_CAPTION} leading-[18px] whitespace-nowrap ${name === null ? "text-(--kr-text-muted)" : index === SEOLLAL_CELL ? "font-bold text-white" : "font-medium"}`}>
              <span className="block text-[20px] leading-[24px] font-bold tabular-nums max-[359px]:text-[18px]">{day}</span>
              <span className="block">{weekday}</span>
              {name === null ? null : <span className="block max-[359px]:text-[12px]">{name}</span>}
            </div>
          );
        })}
      </div>
      <span className="absolute top-[74.4%] h-4 w-0.5 -translate-x-1/2 bg-(--kr-text)" style={{ left: `${CHINA_AT}%` }} />
      <p className={`${KR_CAPTION} absolute top-[86.6%] whitespace-nowrap`} style={{ left: `max(0px, calc(${CHINA_AT}% - 54px))` }}>
        {china}
      </p>
    </div>
  );
}
