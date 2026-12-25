/**
 * 짚으로 엮은 멍석과 윷가락이다. 화면과 표와 공유 그림이 함께 쓴다. 뜻은 곁의 글이 맡아 장식으로 둔다.
 * 색은 두 판에서 같다. 멍석이 어두워지면 등이 묻힌다.
 */
import type { JSX, ReactNode } from "react";

import { STICK } from "@/lib/yut/poses";

const n = (value: number): number => Math.round(value * 100) / 100;

/** 새끼 한 줄의 높이와 꼰 눈 하나의 폭이다. */
const ROW = 9;
const TWIST = 7;
/** 굵게 땋은 테두리의 폭이다. */
export const BRAID = 13;

/** 새끼 줄은 한 줄마다 꼰 방향이 엇갈린다. `id` 는 한 쪽에 둘을 둘 때 겹치지 않게 부르는 쪽이 정한다. */
export function Mat({ width, height, id }: { width: number; height: number; id: string }): JSX.Element {
  const inner = { x: BRAID, y: BRAID, width: width - BRAID * 2, height: height - BRAID * 2 };
  return (
    <>
      <pattern id={id} width={TWIST} height={ROW * 2} patternUnits="userSpaceOnUse">
        <path d={`M0 0H${TWIST}M0 ${ROW}H${TWIST}`} stroke="var(--kr-ink-muted)" strokeWidth="1.4" strokeOpacity="0.4" />
        <path
          d={`M1 ${ROW - 1.5}L${TWIST - 1} 1.5M${TWIST - 1} ${ROW * 2 - 1.5}L1 ${ROW + 1.5}`}
          stroke="var(--kr-ink-muted)"
          strokeWidth="1"
          strokeOpacity="0.26"
          strokeLinecap="round"
        />
        <path
          d={`M3.4 ${ROW - 1.4}L${TWIST + 1.4} 1.4M-3.6 ${ROW - 1.4}L1.4 1.4M${TWIST - 3.4} ${ROW * 2 - 1.4}L-1.4 ${ROW + 1.4}M${TWIST + 3.6} ${ROW * 2 - 1.4}L${TWIST - 1.4} ${ROW + 1.4}`}
          stroke="var(--kr-yeonchija)"
          strokeWidth="1.3"
          strokeOpacity="0.5"
          strokeLinecap="round"
        />
      </pattern>
      <rect width={width} height={height} rx="7" fill="var(--kr-seam-day)" />
      <rect {...inner} fill={`url(#${id})`} />
      <Braid width={width} height={height} />
    </>
  );
}

/** 테두리를 한 바퀴 도는 땋은 새끼다. 잎 모양 눈을 어긋나게 둘씩 놓는다. */
function Braid({ width, height }: { width: number; height: number }): JSX.Element {
  const half = BRAID / 2;
  const edges = [
    { x: half, y: half, length: width - BRAID, turn: 0 },
    { x: width - half, y: half, length: height - BRAID, turn: 90 },
    { x: width - half, y: height - half, length: width - BRAID, turn: 180 },
    { x: half, y: height - half, length: height - BRAID, turn: 270 },
  ];
  return (
    <g>
      <path d={`M${half} ${half}H${width - half}V${height - half}H${half}Z`} fill="none" stroke="var(--kr-ink-muted)" strokeWidth={BRAID - 1} strokeLinejoin="round" />
      {edges.map(({ x, y, length, turn }) => {
        const count = Math.round(length / 9);
        const step = length / count;
        return (
          <g key={turn} transform={`translate(${n(x)} ${n(y)}) rotate(${turn})`}>
            {Array.from({ length: count }, (_, index) => (
              <g key={index} transform={`translate(${n(index * step)} 0)`}>
                <ellipse cx="2" cy="-2.6" rx="5" ry="2.3" transform="rotate(28 2 -2.6)" fill="var(--kr-seam)" />
                <ellipse cx="6" cy="2.6" rx="5" ry="2.3" transform="rotate(-28 6 2.6)" fill="var(--kr-seam-day)" />
              </g>
            ))}
          </g>
        );
      })}
      {[
        [half, half, 45],
        [width - half, half, 135],
        [width - half, height - half, 45],
        [half, height - half, 135],
      ].map(([x = 0, y = 0, turn = 0]) => (
        <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="7.4" ry="4.4" transform={`rotate(${turn} ${x} ${y})`} fill="var(--kr-seam)" stroke="var(--kr-ink-muted)" />
      ))}
    </g>
  );
}

/** 가운데가 굵고 양 끝이 가는 가락의 둘레다. 끝은 톱으로 자른 듯 곧다. `inset` 만큼 안으로 들인다. */
function outline(inset = 0): string {
  const end = STICK.length / 2 - inset;
  const tip = STICK.width * 0.39 - inset;
  const middle = STICK.width * 0.61 - inset;
  return `M${n(-end)} ${n(-tip + 2)}Q${n(-end)} ${n(-tip)} ${n(-end + 2.5)} ${n(-tip - 0.3)}Q0 ${n(-middle)} ${n(end - 2.5)} ${n(-tip - 0.3)}Q${n(end)} ${n(-tip)} ${n(end)} ${n(-tip + 2)}V${n(tip - 2)}Q${n(end)} ${n(tip)} ${n(end - 2.5)} ${n(tip + 0.3)}Q0 ${n(middle)} ${n(-end + 2.5)} ${n(tip + 0.3)}Q${n(-end)} ${n(tip)} ${n(-end)} ${n(tip - 2)}Z`;
}

const BODY = outline();
const FACE = outline(2.4);

/** 둥근 쪽이다. 볕을 받은 줄 하나와 빗금 셋이 있다. 둘레의 밝은 테는 짙은 등이 멍석 결과 어두운 판에 묻히지 않게 한다. */
const BACK = (
  <g data-yut-face="back">
    <path d={BODY} fill="var(--kr-ottchil)" stroke="var(--kr-yeonchija)" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" />
    <path d={`M${-STICK.length / 2 + 6} -4Q0 -8 ${STICK.length / 2 - 6} -4`} fill="none" stroke="var(--kr-seam-day)" strokeWidth="2.6" strokeOpacity="0.5" />
    <path d={`M${-STICK.length / 2 + 6} 5Q0 8.4 ${STICK.length / 2 - 6} 5`} fill="none" stroke="var(--kr-ink-muted)" strokeWidth="2" />
    <path d="M-11.5 6L-5.5 -6M-3 6L3 -6M5.5 6L11.5 -6" fill="none" stroke="var(--kr-mosi-muted)" strokeWidth="2.4" strokeLinecap="round" />
  </g>
);

/** 평평한 쪽이다. 둘레에 등의 짙은 가장자리가 비친다. */
const BELLY = (
  <g data-yut-face="belly">
    <path d={BODY} fill="var(--kr-ottchil)" />
    <path d={FACE} fill="var(--kr-saemosi)" />
    <path d={`M${-STICK.length / 2 + 12} -3.2Q0 -6.6 ${STICK.length / 2 - 16} -3M${-STICK.length / 2 + 18} 3.4Q4 6.4 ${STICK.length / 2 - 11} 3`} fill="none" stroke="var(--kr-seam)" strokeWidth="1.1" />
  </g>
);

const MARK = <path data-yut-mark="" d="M-6 -6L6 6M6 -6L-6 6" stroke="var(--kr-hongwha)" strokeWidth="3.6" strokeLinecap="round" />;

/** 가락 하나다. 원점이 한가운데이고 가로로 누워 있다. 가위표는 배에만 있다. */
export function Stick({ belly, marked = false }: { belly: boolean; marked?: boolean }): ReactNode {
  if (!belly) return BACK;
  return marked ? (
    <>
      {BELLY}
      {MARK}
    </>
  ) : (
    BELLY
  );
}

export function StickShadow(): JSX.Element {
  return <path d={BODY} fill="var(--kr-ottchil)" />;
}
