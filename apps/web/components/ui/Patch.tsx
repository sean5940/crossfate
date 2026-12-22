import type { JSX, ReactNode } from "react";

export type PatchTone =
  | "kr-saemosi"
  | "kr-yeonjjok"
  | "kr-yeonchija"
  | "kr-yeonssuk"
  | "kr-chija"
  | "kr-ottchil-raised"
  | "kr-jjok-night"
  | "kr-ssuk-night";

/** 조각 한 장의 자리다(ADR-0078 6절). 아직 자식만 그린다. */
export function Patch({
  children,
}: {
  tone: PatchTone;
  href?: string;
  uxKey?: string;
  weave?: boolean;
  children: ReactNode;
  className?: string;
}): JSX.Element {
  return <>{children}</>;
}

/** 조각을 솔기로 잇는 격자의 자리다. 아직 자식만 그린다. */
export function PatchGrid({ children }: { columns: 1 | 2 | 3; children: ReactNode; className?: string }): JSX.Element {
  return <>{children}</>;
}
