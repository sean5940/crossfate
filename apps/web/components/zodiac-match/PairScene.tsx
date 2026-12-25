/** 두 띠가 마주 앉고 그 사이에 실이 놓인 그림이다. 실의 모양은 두 띠에 붙은 옛 이름을 따른다. */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { SCENE_FLOOR, SCENE_HEIGHT, SCENE_WIDTH, sceneFigures, threadPaths, type ScenePath } from "@/lib/zodiac-match/scene";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

const LAYER = "absolute inset-0 h-full w-full";
const VIEW = `0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`;
const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** `drawn` 이면 실이 0.4초 동안 그어진다. 점선과 면은 길이로 긋지 못해 바로 보인다. */
function Strand({ d, fill, stroke, width, dash, drawn }: ScenePath & { drawn: boolean }): JSX.Element {
  const draws = drawn && fill === undefined && dash === undefined;
  return (
    <path
      d={d}
      fill={fill === undefined ? "none" : `var(--${fill})`}
      stroke={stroke === undefined ? undefined : `var(--${stroke})`}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash?.join(" ")}
      pathLength={draws ? 1 : undefined}
      className={draws ? "zodiac-match-strand" : undefined}
    />
  );
}

export function PairScene({
  a,
  b,
  names,
  label,
  eager = false,
  drawn = false,
  className = "",
}: {
  a: number;
  b: number;
  /** 열두 띠의 이름이다. 인형의 대체 글로 쓴다. */
  names: readonly string[];
  /** 그림 전체를 읽어 주는 글이다. */
  label: string;
  eager?: boolean;
  drawn?: boolean;
  className?: string;
}): JSX.Element {
  return (
    <div role="img" aria-label={label} className={`relative aspect-[358/184] w-full overflow-hidden ${className}`}>
      {/* 인형의 회갈색 받침이 옻칠에 묻혀 어두운 판에서도 밝은 바탕을 둔다. */}
      <svg viewBox={VIEW} className={LAYER} aria-hidden="true" focusable="false">
        <path d={`M0 0H${SCENE_WIDTH}V${SCENE_HEIGHT}H0Z`} className="fill-(--kr-yeonchija) dark:fill-(--kr-mosi-muted)" />
        <path d={`M0 ${SCENE_FLOOR}H${SCENE_WIDTH}V${SCENE_HEIGHT}H0Z`} className="fill-(--kr-chija) dark:fill-(--kr-chija-mid)" />
        <path d={`M0 ${SCENE_FLOOR}H${SCENE_WIDTH}`} className="stroke-(--kr-seam-day)" strokeWidth={2} />
      </svg>
      {sceneFigures(a, b).map(({ branch, x, y, size, turn }, index) => (
        <span key={index} className="absolute" style={{ left: percent(x, SCENE_WIDTH), top: percent(y, SCENE_HEIGHT), width: percent(size, SCENE_WIDTH) }}>
          <KitFigure asset={kitAssetOfBranch(branch)} size={index < 2 ? 384 : 160} box={size} alt={names[branch] ?? ""} eager={eager} className={`block! h-auto! w-full! bg-transparent! ${turn ? "-scale-x-100" : ""}`} />
        </span>
      ))}
      <svg viewBox={VIEW} className={`${LAYER} pointer-events-none`} aria-hidden="true" focusable="false">
        {threadPaths(a, b).map((path, index) => (
          <Strand key={index} {...path} drawn={drawn} />
        ))}
      </svg>
    </div>
  );
}
