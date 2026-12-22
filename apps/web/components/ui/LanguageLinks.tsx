import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { OperatorLocale } from "@/i18n/locale-route";

/** 언어 고르기 줄의 자리다(ADR-0078 6절). 아직 아무것도 그리지 않는다. */
export function LanguageLinks(props: {
  locale: AppLocale;
  pathname: string;
  open: readonly OperatorLocale[];
  uxKeyPrefix: string;
}): JSX.Element {
  void props;
  return <></>;
}
