// 홈과 결과 화면에 놓는 세 화면의 입구(ADR-0081 6절). 아직 자리만 있어 아무것도 그리지 않는다.
import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { DateToolPlace } from "@/lib/date-tools/entries";

export function DateToolEntryList(props: { locale: AppLocale; place: DateToolPlace }): JSX.Element | null {
  void props;
  return null;
}
