import type { NewyearLocale } from "@/server/newyear/texts";

/** 입구 줄을 찾는 속성이다. */
export const NEWYEAR_ENTRY_ATTR = "data-newyear-entry";

/** 첫 화면에서 신년 화면으로 가는 한 줄의 자리다(ADR-0077 6절). 아직 첫 화면에 넣지 않았다. */
export function NewyearEntryBand(props: { locale: NewyearLocale }) {
  void props;
  return <span />;
}
