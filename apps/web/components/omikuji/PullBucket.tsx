"use client";

/**
 * 산통 그림이다 (UXDR-0039, DESIGN.md 「뽑기 화면의 차분한 판」 산통 줄). 먹 한 색의 선 그림이고 장식이라 읽지 않는다.
 * 곧은 옆선의 통에 가는 띠 둘을 두르고 산가지 일곱을 꽂는다. `pull`·`done` 단계에서는 가운데 산가지가 뽑히는 막대로 바뀌고 그 끝 16px 만 gold-soft 다.
 * 그림 단위 하나가 CSS 1px 이다(viewBox 112×160, h-40 w-28).
 *
 * 흔드는 동안의 기울기는 패널이 ref 로 이 Key 요소에 인라인 `transform` 을 쓰고 여기 둔 전이가 따라간다(ADR-0056 2.1).
 * 확정 뒤 흔들림은 globals.css 의 `.bucket-body` 키프레임이 `--shake-angle` 을 읽어 `data-motion="full"` 일 때만 건다(ADR-0056 2.2).
 * 막대는 통 속 원래 자리에 그리고 `pull` 이 되면 `STICK_PULL_KEYFRAMES` 로 한 번 올린다(ADR-0056 2.3).
 * 움직임 줄이기이거나 `animate` 가 없는 브라우저면 막대를 선 자리(`STICK_STAND_TRANSFORM`)에 바로 둔다.
 */

import { forwardRef, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { CALM_WRAP } from "./calm";
import { STAGE_MOTION, STICK_PULL_KEYFRAMES, STICK_PULL_TIMING, STICK_STAND_TRANSFORM, type DrawStage, type StageMotion } from "./draw-stage";
import { RENDER_LIMITS } from "./render-variant";
import { TILT_MOTION } from "./shake-tilt";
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
/**
 * 뽑히는 막대의 길이다. 통 속 자리(윗끝 58)에서 아래 끝이 통 바닥(152) 안에 숨고,
 * 가장 높이 튀어 오른 58px 에서도 아래 끝이 통 입 앞 테두리(90) 아래에 남는다.
 */
const PULLED_LENGTH = 92;

/**
 * `active` 가 거짓이면 3D 장면이 자리를 넘겨받은 것이다(ADR-0057 2.4·2.6). HANDOVER_MS 동안 흐려진 뒤 visibility 를 숨기고 뽑히는 막대를 그리지 않는다.
 * 다시 참이 되면(물러섬) 전이 없이 바로 보이고 `pull` 단계면 막대 궤적을 한 번 다시 돈다. 주지 않으면 참이다.
 */
export const PullBucket = forwardRef<HTMLDivElement, { stage: DrawStage; motion: StageMotion; shakeAngleDeg: number; active?: boolean }>(function PullBucket(
  { stage, motion, shakeAngleDeg, active = true },
  ref,
) {
  const pulled = active && (stage === "pull" || stage === "done");
  const pulling = active && stage === "pull";
  const stickRef = useRef<SVGGElement>(null);
  // 흐려지기가 끝나면 visibility 를 숨긴다. 다시 보일 때는 바로 되돌린다.
  const [faded, setFaded] = useState(false);
  useEffect(() => {
    if (active) {
      // 물러섬은 전이 없이 바로 보여야 해 같은 커밋 뒤에 되돌린다.
      setFaded(false);
      return;
    }
    const timer = setTimeout(() => setFaded(true), RENDER_LIMITS.HANDOVER_MS);
    return () => clearTimeout(timer);
  }, [active]);

  // 막대 단계가 된 커밋 뒤 첫 칠하기 전에 한 번 올린다. 끝난 뒤에는 fill forwards 로 선 자리에 남는다.
  useLayoutEffect(() => {
    const stick = stickRef.current;
    if (!pulling || motion !== "full" || stick === null) return;
    if (typeof stick.animate === "function") stick.animate([...STICK_PULL_KEYFRAMES], STICK_PULL_TIMING);
    else stick.style.transform = STICK_STAND_TRANSFORM;
  }, [pulling, motion]);

  const tiltTransition = motion === "full" ? `transform var(--tilt-follow, ${TILT_MOTION.FOLLOW_MS}ms) ease-out` : null;
  const fadeTransition = active ? null : `opacity ${RENDER_LIMITS.HANDOVER_MS}ms ease-out`;
  const transition = [tiltTransition, fadeTransition].filter((part) => part !== null).join(", ");
  const style = {
    "--shake-angle": `${shakeAngleDeg}deg`,
    "--bucket-period": `${STAGE_MOTION.SHAKE_PERIOD_MS}ms`,
    "--bucket-jolt": `${STAGE_MOTION.SHAKE_JOLT_PX}px`,
    transformOrigin: TILT_MOTION.PIVOT,
    ...(transition === "" ? {} : { transition }),
    ...(active ? {} : { opacity: 0 }),
    ...(!active && faded ? { visibility: "hidden" } : {}),
  } as CSSProperties;

  return (
    <div ref={ref} data-ux-key={uxKeyE20261119I2("01", "bucket")} aria-hidden="true" data-stage={stage} data-motion={motion} style={style} className={`${CALM_WRAP} flex justify-center`}>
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
            <g
              ref={stickRef}
              data-ux-key={uxKeyE20261119I2("01", "pulled_stick")}
              style={motion === "reduced" ? { transform: STICK_STAND_TRANSFORM } : undefined}
            >
              <rect x={PULLED_STICK.x - STICK_WIDTH / 2} y={PULLED_STICK.top} width={STICK_WIDTH} height={PULLED_LENGTH} rx="1" fill="var(--color-ink-soft)" stroke={LINE} strokeWidth="1.2" />
              <rect x={PULLED_STICK.x - STICK_WIDTH / 2} y={PULLED_STICK.top} width={STICK_WIDTH} height={TIP} rx="1" fill="var(--color-gold-soft)" stroke={LINE} strokeWidth="1.2" />
            </g>
          )}
          <path d="M30 84a26 6 0 0 0 52 0v62a26 6 0 0 1 -52 0z" fill="var(--color-card)" stroke={LINE} strokeWidth="1.4" />
          <path d="M30 100a26 6 0 0 0 52 0M30 132a26 6 0 0 0 52 0" stroke={LINE} strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
});
