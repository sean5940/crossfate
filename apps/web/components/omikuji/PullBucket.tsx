"use client";

/**
 * 산통 그림이다 (UXDR-0039, DESIGN.md 「뽑기 화면의 차분한 판」 산통 줄). 먹 한 색의 선 그림이고 장식이라 읽지 않는다.
 * 곧은 옆선의 통에 가는 띠 둘을 두르고 산가지 일곱을 꽂는다. `pull`·`done` 단계에서는 가운데 산가지가 52px 올라온 막대로 바뀌고 그 끝 16px 만 gold-soft 다.
 * 그림 단위 하나가 CSS 1px 이다(viewBox 112×160, h-40 w-28). 막대는 처음부터 올라온 높이에 그린다.
 * 기울임·올라옴은 globals.css 의 `.bucket-*` 키프레임으로 주고 `data-motion="full"` 일 때만 건다.
 * 움직임 값은 `STAGE_MOTION` 에서 CSS 변수로 넘겨 숫자를 두 곳에 적지 않는다.
 */

import type { CSSProperties, JSX } from "react";
import { CALM_WRAP } from "./calm";
import { PULL_EASING, STAGE_MOTION, type DrawStage, type StageMotion } from "./draw-stage";
import { uxKeyE20261119I2 } from "./ux-key";

const LINE = "var(--color-text)";

/** 산가지의 가운데 x 와 윗끝 y 다. 가운데 산가지가 뽑혀 올라온다. */
const PULLED_STICK = { x: 56, top: 58 };
const STICKS: readonly { x: number; top: number }[] = [
  { x: 38, top: 66 },
  { x: 44, top: 60 },
  { x: 50, top: 64 },
  PULLED_STICK,
  { x: 62, top: 63 },
  { x: 68, top: 61 },
  { x: 74, top: 65 },
];
const STICK_WIDTH = 4;
const STICK_BOTTOM = 100;
const TIP = 16;
/** 올라온 막대의 윗끝 y 와 길이다. 길이에 통 안에 잠긴 몫까지 넣어 올라와도 막대 아래가 통 입 안에 남는다. */
const PULLED_TOP = PULLED_STICK.top - STAGE_MOTION.PULL_RISE_PX;
const PULLED_LENGTH = 88;

const motionVars = {
  "--bucket-angle": `${STAGE_MOTION.SHAKE_ANGLE_DEG}deg`,
  "--bucket-period": `${STAGE_MOTION.SHAKE_PERIOD_MS}ms`,
  "--bucket-jolt": `${STAGE_MOTION.SHAKE_JOLT_PX}px`,
  "--bucket-rise": `${STAGE_MOTION.PULL_RISE_PX}px`,
  "--bucket-rise-time": `${STAGE_MOTION.PULL_RISE_MS}ms`,
  "--bucket-ease": PULL_EASING,
} as CSSProperties;

export function PullBucket({ stage, motion }: { stage: DrawStage; motion: StageMotion }): JSX.Element {
  const pulled = stage === "pull" || stage === "done";
  return (
    <div data-ux-key={uxKeyE20261119I2("01", "bucket")} aria-hidden="true" data-stage={stage} data-motion={motion} style={motionVars} className={`${CALM_WRAP} flex justify-center`}>
      <svg viewBox="0 0 112 160" className="h-40 w-28 max-w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="56" cy="153" rx="32" ry="4" fill={LINE} fillOpacity="0.1" />
        <g className="bucket-body">
          <ellipse cx="56" cy="84" rx="26" ry="6" fill={LINE} fillOpacity="0.28" stroke={LINE} strokeWidth="1.4" />
          {STICKS.map((stick) =>
            pulled && stick === PULLED_STICK ? null : (
              <rect
                key={stick.x}
                x={stick.x - STICK_WIDTH / 2}
                y={stick.top}
                width={STICK_WIDTH}
                height={STICK_BOTTOM - stick.top}
                rx="1"
                fill="var(--color-ink-soft)"
                stroke={LINE}
                strokeWidth="1.2"
              />
            ),
          )}
          {pulled && (
            <g data-ux-key={uxKeyE20261119I2("01", "pulled_stick")} className="bucket-pulled">
              <rect x={PULLED_STICK.x - STICK_WIDTH / 2} y={PULLED_TOP} width={STICK_WIDTH} height={PULLED_LENGTH} rx="1" fill="var(--color-ink-soft)" stroke={LINE} strokeWidth="1.2" />
              <rect x={PULLED_STICK.x - STICK_WIDTH / 2} y={PULLED_TOP} width={STICK_WIDTH} height={TIP} rx="1" fill="var(--color-gold-soft)" stroke={LINE} strokeWidth="1.2" />
            </g>
          )}
          <path d="M30 84a26 6 0 0 0 52 0v62a26 6 0 0 1 -52 0z" fill="var(--color-card)" stroke={LINE} strokeWidth="1.4" />
          <path d="M30 100a26 6 0 0 0 52 0M30 132a26 6 0 0 0 52 0" stroke={LINE} strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}
