"use client";

/**
 * SVG 육각 상자다 (ADR-0069 2.1, brief 4.1 「SVG 상자」). 3D 장면을 못 쓰거나 물러섰을 때 보인다.
 * 육각기둥의 앞면 셋을 먹 선으로 긋고 위·아래에 gold-soft 띠를 두른다. 윗면 구멍은 왼쪽으로 치우쳤고 가운데 면에 세로로 「운세」 를 쓴다.
 * 바깥 요소가 그림 하나로 읽히고(대체 텍스트) 안쪽 그림은 장식이라 읽지 않는다.
 *
 * 흔드는 동안의 기울기는 패널이 ref 로 안쪽 Key 요소에 인라인 `transform` 을 쓰고 여기 둔 전이가 따라간다(ADR-0056 2.1).
 * 확정 뒤 흔들림은 globals.css 의 `.bucket-body` 키프레임이 `--shake-angle` 을 읽어 `data-motion="full"` 일 때만 건다(ADR-0056 2.2).
 * `pull`·`done` 단계에서는 구멍에서 막대 하나가 `STICK_PULL_KEYFRAMES` 로 한 번 올라온다(ADR-0056 2.3). 막대 끝 16px 만 gold-soft 다.
 * 움직임 줄이기이거나 `animate` 가 없는 브라우저면 막대를 선 자리(`STICK_STAND_TRANSFORM`)에 바로 둔다.
 */

import { forwardRef, useLayoutEffect, useRef, type CSSProperties } from "react";
import { CALM_WRAP } from "./calm";
import { OMIKUJI_DRAW_COPY_KO, type OmikujiBoxState } from "./copy";
import { STAGE_MOTION, STICK_PULL_KEYFRAMES, STICK_PULL_TIMING, STICK_STAND_TRANSFORM, type DrawStage, type StageMotion } from "./draw-stage";
import { TILT_MOTION } from "./shake-tilt";
import { uxKeyE20261119I2 } from "./ux-key";

const FALLBACK_BOX_KEY = "ux.epic_20261220.01.fallback_box";
const LINE = "var(--color-text)";
const GOLD = "var(--color-gold-soft)";
const WOOD = "var(--color-card)";

/** 육각기둥 꼭짓점이다. 윗면 육각과 앞면 셋이 이 점을 나눠 쓴다(그림 단위 하나가 viewBox 1 이다). */
const TOP_HEX = "24,72 40,64 72,64 88,72 72,80 40,80";
const FACE_LEFT = "24,72 40,80 40,148 24,140";
const FACE_MIDDLE = "40,80 72,80 72,148 40,148";
const FACE_RIGHT = "72,80 88,72 88,140 72,148";
/** 위 띠는 앞면 윗선에서 아래로, 아래 띠는 앞면 밑선에서 위로 8 만큼 두른다. */
const BAND_TOP = "24,72 40,80 72,80 88,72 88,80 72,88 40,88 24,80";
const BAND_BOTTOM = "24,132 40,140 72,140 88,132 88,140 72,148 40,148 24,140";
/** 윗면 구멍이다. 가운데에서 왼쪽으로 치우쳤다. */
const HOLE = { cx: 46, cy: 72, rx: 5, ry: 2.5 };
const STICK = { x: 44, width: 4, top: 72, length: 60, tip: 16 };

export interface PullBucketProps {
  stage: DrawStage;
  motion: StageMotion;
  shakeAngleDeg: number;
  /** 대체 글을 고르는 화면 상태다. 주지 않으면 기본 상태다. */
  boxState?: OmikujiBoxState;
}

export const PullBucket = forwardRef<HTMLDivElement, PullBucketProps>(function PullBucket({ stage, motion, shakeAngleDeg, boxState = "idle" }, ref) {
  const pulled = stage === "pull" || stage === "done";
  const pulling = stage === "pull";
  const stickRef = useRef<SVGGElement>(null);

  // 막대 단계가 된 커밋 뒤 첫 칠하기 전에 한 번 올린다. 끝난 뒤에는 fill forwards 로 선 자리에 남는다.
  useLayoutEffect(() => {
    const stick = stickRef.current;
    if (!pulling || motion !== "full" || stick === null) return;
    if (typeof stick.animate === "function") stick.animate([...STICK_PULL_KEYFRAMES], STICK_PULL_TIMING);
    else stick.style.transform = STICK_STAND_TRANSFORM;
  }, [pulling, motion]);

  const style = {
    "--shake-angle": `${shakeAngleDeg}deg`,
    "--bucket-period": `${STAGE_MOTION.SHAKE_PERIOD_MS}ms`,
    "--bucket-jolt": `${STAGE_MOTION.SHAKE_JOLT_PX}px`,
    transformOrigin: TILT_MOTION.PIVOT,
    ...(motion === "full" ? { transition: `transform var(--tilt-follow, ${TILT_MOTION.FOLLOW_MS}ms) ease-out` } : {}),
  } as CSSProperties;

  return (
    <div data-ux-key={FALLBACK_BOX_KEY} role="img" aria-label={OMIKUJI_DRAW_COPY_KO.boxAlt[boxState]} className="flex h-full w-full items-center justify-center">
      <div ref={ref} data-ux-key={uxKeyE20261119I2("01", "bucket")} aria-hidden="true" data-stage={stage} data-motion={motion} style={style} className={`${CALM_WRAP} flex h-full justify-center`}>
        <svg viewBox="0 0 112 160" className="h-full max-h-60 w-auto max-w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            {/* 막대는 윗면 구멍 위로 나온 부분만 보인다. */}
            <clipPath id="omikuji-box-hole">
              <rect x="0" y="0" width="112" height={HOLE.cy} />
            </clipPath>
          </defs>
          <ellipse cx="56" cy="152" rx="34" ry="4" fill={LINE} fillOpacity="0.1" />
          <g className="bucket-body">
            <polygon points={TOP_HEX} fill={WOOD} stroke={LINE} strokeWidth="1.4" />
            <ellipse cx={HOLE.cx} cy={HOLE.cy} rx={HOLE.rx} ry={HOLE.ry} fill={LINE} />
            {pulled && (
              <g clipPath="url(#omikuji-box-hole)">
                <g ref={stickRef} data-ux-key={uxKeyE20261119I2("01", "pulled_stick")} style={motion === "reduced" ? { transform: STICK_STAND_TRANSFORM } : undefined}>
                  <rect x={STICK.x} y={STICK.top} width={STICK.width} height={STICK.length} rx="1" fill={WOOD} stroke={LINE} strokeWidth="1.2" />
                  <rect x={STICK.x} y={STICK.top} width={STICK.width} height={STICK.tip} rx="1" fill={GOLD} stroke={LINE} strokeWidth="1.2" />
                </g>
              </g>
            )}
            <polygon points={FACE_LEFT} fill={WOOD} stroke={LINE} strokeWidth="1.4" />
            <polygon points={FACE_MIDDLE} fill={WOOD} stroke={LINE} strokeWidth="1.4" />
            <polygon points={FACE_RIGHT} fill={WOOD} stroke={LINE} strokeWidth="1.4" />
            {/* 위·아래 황동 띠다. 면마다 같은 두께로 두른다. */}
            <polygon points={BAND_TOP} fill={GOLD} stroke={LINE} strokeWidth="1.2" />
            <polygon points={BAND_BOTTOM} fill={GOLD} stroke={LINE} strokeWidth="1.2" />
            <line x1="40" y1="80" x2="40" y2="148" stroke={LINE} strokeWidth="1.2" />
            <line x1="72" y1="80" x2="72" y2="148" stroke={LINE} strokeWidth="1.2" />
            <text x="56" y="108" textAnchor="middle" fontSize="11" fill={LINE}>
              {OMIKUJI_DRAW_COPY_KO.boxLabel.charAt(0)}
            </text>
            <text x="56" y="124" textAnchor="middle" fontSize="11" fill={LINE}>
              {OMIKUJI_DRAW_COPY_KO.boxLabel.charAt(1)}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
});
