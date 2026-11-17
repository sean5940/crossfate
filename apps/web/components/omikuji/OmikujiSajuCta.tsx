"use client";

/**
 * 결과 화면 아래 생년월일 입력 화면으로 가는 길이다 (ADR-0035 6절, UX-omikuji-draw-02). TASK-3 이 그린다.
 * 반환 타입은 null 을 돌려주려고 넓혀 두었고 TASK-3 이 `JSX.Element` 로 좁힌다.
 */

import type { JSX } from "react";

import type { OmikujiGrade } from "@/server/omikuji/grades";

export function OmikujiSajuCta(props: { grade: OmikujiGrade; href: string; label: string }): JSX.Element | null {
  void props;
  return null;
}
