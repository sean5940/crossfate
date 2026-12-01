"use client";

/**
 * 산통 자리 슬롯이다 (ADR-0057 2.2~2.6·6절). 배정이 webgl 이면 3D 장면을, 아니면 SVG 산통(`PullBucket`)을 보인다.
 *
 * 지금은 스텁이다. 자리 `div`(Key·`data-render="pending"`)만 그리고 뽑기 패널에는 아직 붙이지 않는다.
 * 핸들 메서드는 빈 몸통이고 `currentRender()` 는 'fallback' 이다. TASK-1 이 채운다.
 */

import { forwardRef, useImperativeHandle } from "react";

import type { BucketSceneModule } from "./bucket-3d/load";
import type { DrawStage, StageMotion } from "./draw-stage";
import type { OmikujiRender, SlotRender } from "./render-variant";
import type { OmikujiGrade } from "@/server/omikuji/grades";

const SLOT_KEY = "ux.three_js_bucket.01.bucket_slot";

export interface BucketSlotHandle {
  /** SVG 산통 Key 요소(ADR-0056 의 인라인 transform 대상)다. */
  svgBucket(): HTMLDivElement | null;
  /** 판이 webgl 일 때만 장면에 넘긴다. */
  setLiveTilt(deg: number): void;
  /** renderStep(draw_confirmed) */
  confirmDraw(): void;
  /** confirmDraw 뒤에만 부른다. pending 이면 'fallback' 을 정해 낸다(방어). */
  currentRender(): OmikujiRender;
}

export interface OmikujiBucketSlotProps {
  stage: DrawStage;
  motion: StageMotion;
  shakeAngleDeg: number;
  gauge: number;
  holding: boolean;
  /** pull 단계에서 서버 응답 등급이다. */
  pulledGrade: OmikujiGrade | null;
  onFallback?: (stage: DrawStage) => void;
  // 시험 주입(운영 페이지는 넘기지 않는다)
  storage?: Storage | null;
  random?: () => number;
  detectWebGL2?: () => boolean;
  online?: () => boolean;
  loadScene?: () => Promise<BucketSceneModule>;
  now?: () => number;
}

export const OmikujiBucketSlot = forwardRef<BucketSlotHandle, OmikujiBucketSlotProps>(function OmikujiBucketSlot(props, ref) {
  void props;
  useImperativeHandle(
    ref,
    () => ({
      svgBucket: () => null,
      setLiveTilt: () => {},
      confirmDraw: () => {},
      currentRender: () => "fallback",
    }),
    [],
  );
  const render: SlotRender = "pending";
  // 200×208 자리다. 인라인 숫자 너비는 좁은 폭에서 넘칠 수 있어(ADR-0050 2.4 넘침 시험) 클래스로 둔다. h-52 는 208px, max-w-50 은 200px 이다.
  return <div data-ux-key={SLOT_KEY} data-render={render} className="relative mx-auto h-52 w-full max-w-50" />;
});
