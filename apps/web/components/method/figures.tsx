/** 사주 계산 방법 쪽의 그림 둘이다. 해시계 앙부일구와 놋쇠 자 유척이다. 좌표가 모두 정해져 있어 서버가 그대로 그린다. */
import type { CSSProperties, JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import type { MethodCopy } from "@/content/method";
import { sundialLabel, sundialPaths, sundialShadow } from "@/server/method/sundial";

const DIAL = { cx: 170, cy: 158, radius: 132 } as const;
/** 시 이름을 새기는 테두리의 너비다. */
const RIM = 24;
const { hours, terms, foot } = sundialPaths(DIAL);

/** 진시부터 신시까지의 가운데 시각이다. 이름은 부르는 쪽이 같은 차례로 준다. */
const LABEL_HOURS = [8, 10, 12, 14, 16] as const;

const INK = "var(--kr-ottchil)";
const SERIF = "var(--kr-font-serif)";

/**
 * 그림자가 시계의 시각에서 고친 시각으로 한 번 옮겨 간다. 움직임은 `globals.css` 의 `method-shade` 가 맡고
 * 움직임을 줄인 사람과 지원하지 않는 브라우저는 끝 장면을 본다.
 */
export function SundialFigure({
  words,
  before,
  after,
  sunLongitude,
  hourNames,
}: {
  words: MethodCopy["clock"]["figure"];
  before: number;
  after: number;
  sunLongitude: number;
  hourNames: readonly string[];
}): JSX.Element {
  const from = sundialShadow(DIAL, before, sunLongitude);
  const to = sundialShadow(DIAL, after, sunLongitude);
  const moved = {
    "--shade-x": `${(from.end.x - to.end.x).toFixed(1)}px`,
    "--shade-y": `${(from.end.y - to.end.y).toFixed(1)}px`,
  } as CSSProperties;
  return (
    <figure className="method-dial min-w-0">
      <svg viewBox="0 0 340 316" role="img" aria-label={words.alt} className="mx-auto block w-full max-w-[440px]">
        <circle cx={DIAL.cx} cy={DIAL.cy} r={DIAL.radius + RIM} fill="var(--kr-chija-mid)" stroke={INK} strokeWidth="1.5" />
        <circle cx={DIAL.cx} cy={DIAL.cy} r={DIAL.radius} fill="var(--kr-yeonchija)" stroke={INK} strokeWidth="1.5" />
        <g fill="none" stroke={INK} strokeWidth="0.6" opacity="0.45">
          {terms.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
        <g fill="none" stroke={INK} strokeWidth="1.4">
          {hours.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
        <g fill={INK} fontFamily={SERIF} fontSize="15" fontWeight="700" textAnchor="middle" dominantBaseline="central">
          {LABEL_HOURS.map((hour, index) => {
            const { x, y } = sundialLabel(DIAL, hour, RIM / 2);
            return (
              <text key={hour} x={x} y={y}>
                {hourNames[index]}
              </text>
            );
          })}
        </g>
        <path d={`M${foot.x} ${foot.y}L${DIAL.cx} ${DIAL.cy}`} stroke="var(--kr-somok)" strokeWidth="5" strokeLinecap="round" />
        <g className="method-shade-from" fill="none" stroke={INK} strokeLinecap="round">
          <path d={from.path} strokeWidth="2.5" strokeDasharray="2 5" />
          <circle cx={from.end.x} cy={from.end.y} r="4" fill="var(--kr-saemosi)" strokeWidth="1.5" />
        </g>
        <g className="method-shade-to" style={moved} stroke={INK} strokeLinecap="round">
          <path d={to.path} fill="none" strokeWidth="5" opacity="0.75" />
          <circle cx={to.end.x} cy={to.end.y} r="5" fill="var(--kr-hongwha)" strokeWidth="1.5" />
        </g>
        <g fill={INK} fontFamily={SERIF} fontSize="17" fontWeight="700" stroke="var(--kr-yeonchija)" strokeWidth="5" strokeLinejoin="round" paintOrder="stroke">
          <text x={from.end.x - 2} y={from.end.y + 24}>
            {words.before}
          </text>
          <text x={to.end.x - 8} y={to.end.y - 9} textAnchor="end">
            {words.after}
          </text>
        </g>
      </svg>
      <figcaption className={`${KR_CAPTION} mt-3 text-(--kr-text-muted)`}>{words.caption}</figcaption>
    </figure>
  );
}

const ROD = { left: 12, width: 316 } as const;
/** 눈금 자리다. `share` 는 자 전체에서 차지하는 몫이다. */
const at = (share: number) => (ROD.left + ROD.width * share).toFixed(1);

const TERM_SHARE = 21 / 120;
const MOON_SHARE = 0.59 / 30;

/** 자의 위 모서리에는 두 시간을 10분마다, 아래 모서리에는 별자리 한 칸 30도를 1도마다 긋는다. */
export function RulerFigure({ words }: { words: MethodCopy["compared"]["figure"] }): JSX.Element {
  return (
    <figure className="mt-6 min-w-0">
      <svg viewBox="0 0 340 132" role="img" aria-label={words.alt} className="block w-full max-w-[440px]">
        <g fill="var(--kr-text)" fontFamily="var(--kr-font-sans)" fontSize="13">
          <text x={ROD.left} y="16" fontWeight="700">
            {words.terms}
          </text>
          <text x={ROD.left + ROD.width} y="16" textAnchor="end">
            {words.termsWhole}
          </text>
          <text x={ROD.left} y="125" fontWeight="700">
            {words.moon}
          </text>
          <text x={ROD.left + ROD.width} y="125" textAnchor="end">
            {words.moonWhole}
          </text>
        </g>
        <rect x={ROD.left} y="28" width={ROD.width} height="76" fill="var(--kr-chija)" stroke="var(--kr-text)" strokeWidth="1.5" />
        <path d={`M${ROD.left} 66H${ROD.left + ROD.width}`} stroke={INK} strokeWidth="1" />
        <rect x={ROD.left} y="28" width={(ROD.width * TERM_SHARE).toFixed(1)} height="38" fill="var(--kr-hongwha)" opacity="0.85" />
        <rect x={ROD.left} y="66" width={(ROD.width * MOON_SHARE).toFixed(1)} height="38" fill="var(--kr-hongwha)" />
        <g stroke={INK} strokeWidth="1.2">
          {Array.from({ length: 11 }, (_, index) => (
            <path key={index} d={`M${at((index + 1) / 12)} 28v${index === 5 ? 22 : 13}`} />
          ))}
          {Array.from({ length: 29 }, (_, index) => (
            <path key={index} d={`M${at((index + 1) / 30)} 104v${(index + 1) % 5 === 0 ? -20 : -11}`} />
          ))}
        </g>
      </svg>
      <figcaption className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{words.caption}</figcaption>
    </figure>
  );
}
