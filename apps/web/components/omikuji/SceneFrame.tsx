import type { JSX, ReactNode } from "react";

/** 장면 칸의 폭·높이(px)다. 좁은 화면과 넓은 화면이 다르다. */
export const SCENE_CANVAS_SIZE = { narrow: [294, 330], wide: [464, 476] } as const;

/** 장면이 들어갈 칸의 자리다(ADR-0078 6절). 아직 칸을 만들지 않아 `host` 가 늘 null 이다. */
export function SceneFrame({
  children,
}: {
  uxKey?: "ux.crossfate_s3_design_md.02.scene_frame";
  children: (host: HTMLElement | null) => ReactNode;
}): JSX.Element {
  return <>{children(null)}</>;
}
