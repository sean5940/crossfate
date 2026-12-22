import type { JSX, ReactNode } from "react";

import type { AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";

/** 머리줄·서랍·바닥 내비게이션을 두르는 공통 틀의 자리다(ADR-0078 6절). 아직 자식만 그린다. */
export function ScreenFrame({
  children,
}: {
  locale: AppLocale;
  pathname: string;
  open: readonly OperatorLocale[];
  title?: ReactNode;
  layout?: "single" | "two-column";
  children: ReactNode;
}): JSX.Element {
  return <>{children}</>;
}
