"use client";

/**
 * 산통 정지 그림이다 (ADR-0069 2.1, ADR-0078). 3D 장면을 못 쓰거나 물러섰을 때 보인다.
 * 바깥 요소가 그림 하나로 읽힌다(대체 텍스트). 안쪽 `<img>` 도 같은 글을 달아 그림이 막히면 글이 남는다.
 *
 * 흔드는 동안의 기울기는 패널이 ref 로 안쪽 Key 요소에 인라인 `transform` 을 쓰고 여기 둔 전이가 따라간다(ADR-0056 2.1).
 * 확정 뒤 흔들림은 globals.css 의 `.bucket-body` 키프레임이 `--shake-angle` 을 읽어 `data-motion="full"` 일 때만 건다(ADR-0056 2.2).
 * `pull`·`done` 단계에서는 윗구멍에서 막대 하나가 `STICK_PULL_KEYFRAMES` 로 한 번 올라온다(ADR-0056 2.3).
 * 움직임 줄이기이거나 `animate` 가 없는 브라우저면 막대를 선 자리(`STICK_STAND_TRANSFORM`)에 바로 둔다.
 */

import { forwardRef, useLayoutEffect, useRef, type CSSProperties } from "react";

import type { OmikujiLocale } from "@/server/omikuji/paths";

import type { OmikujiBoxState } from "./copy";
import { omikujiCopy } from "./copy-by-locale";
import { STAGE_MOTION, STICK_PULL_KEYFRAMES, STICK_PULL_TIMING, STICK_STAND_TRANSFORM, type DrawStage, type StageMotion } from "./draw-stage";
import { TILT_MOTION } from "./shake-tilt";
import { uxKeyE20261119I2 } from "./ux-key";

const FALLBACK_BOX_KEY = "ux.epic_20261220.01.fallback_box";
const SANTONG_IMAGE = "/omikuji/santong/santong.webp";

export interface PullBucketProps {
  stage: DrawStage;
  motion: StageMotion;
  shakeAngleDeg: number;
  /** 대체 글을 고르는 화면 상태다. 주지 않으면 기본 상태다. */
  boxState?: OmikujiBoxState;
  /** 대체 글의 언어다. 주지 않으면 한국어다. */
  locale?: OmikujiLocale;
}

export const PullBucket = forwardRef<HTMLDivElement, PullBucketProps>(function PullBucket({ stage, motion, shakeAngleDeg, boxState = "idle", locale = "ko" }, ref) {
  const pulled = stage === "pull" || stage === "done";
  const pulling = stage === "pull";
  const stickRef = useRef<HTMLSpanElement>(null);
  const alt = omikujiCopy(locale).draw.boxAlt[boxState];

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
    <div data-ux-key={FALLBACK_BOX_KEY} role="img" aria-label={alt} className="flex h-full w-full items-center justify-center">
      <div ref={ref} data-ux-key={uxKeyE20261119I2("01", "bucket")} data-stage={stage} data-motion={motion} style={style} className="h-full">
        {/* 그림 비율은 9:11 이다. 막대 자리는 이 비율 안의 백분율로 잡는다. */}
        <div className="bucket-body relative aspect-[9/11] h-full">
          <img src={SANTONG_IMAGE} alt={alt} decoding="async" className="absolute inset-0 h-full w-full object-contain" />
          {pulled && (
            // 막대는 윗구멍 위로 나온 부분만 보인다.
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[29%] overflow-hidden">
              <span
                ref={stickRef}
                data-ux-key={uxKeyE20261119I2("01", "pulled_stick")}
                style={motion === "reduced" ? { transform: STICK_STAND_TRANSFORM } : undefined}
                className="absolute top-full left-[41%] h-16 w-2 rounded-t-[4px] border border-(--kr-ink-muted) bg-(--kr-yeonchija)"
              />
            </span>
          )}
        </div>
      </div>
    </div>
  );
});
