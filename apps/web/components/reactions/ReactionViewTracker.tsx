"use client";

/**
 * 반응 항목 묶음이 그려진 것을 `reaction_view` 로 한 번 센다(ADR-0045 2.2).
 * 마운트마다 한 번이라 스크롤과 상관없다. 동의 판단은 `trackEvent` 가 한다.
 */
import type { JSX } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import type { SubtypeCode } from "@/server/result-view/subtypes";

export function ReactionViewTracker({ variant }: { variant: SubtypeCode }): JSX.Element {
  return <TrackOnMount event="reaction_view" params={{ variant }} />;
}
