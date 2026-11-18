"use client";

/**
 * 불태우기 묶음이다 (ADR-0041 2.6·6절, UX-omikuji-draw-i2-02). TASK-3 이 그린다. 지금은 아무것도 그리지 않는다.
 * 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-3 이 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import type { DateKey } from "@/server/fortune-calendar/kst-period";
import type { OmikujiDrawIndex, OmikujiGrade } from "@/server/omikuji/grades";

import type { OmikujiBurnCopy } from "./copy";

export interface OmikujiBurnBlockProps {
  kstDay: DateKey;
  drawIndex: OmikujiDrawIndex;
  grade: OmikujiGrade;
  unitPath: string;
  copy: OmikujiBurnCopy;
  driver?: RewardedAdDriver;
  fetchImpl?: typeof fetch;
}

export function OmikujiBurnBlock(props: OmikujiBurnBlockProps): JSX.Element | null {
  void props;
  return null;
}
