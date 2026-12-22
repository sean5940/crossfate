import type { NewyearLocale } from "@/server/newyear/texts";

/** 결과를 펼치지 못한 화면 자리다(ADR-0077 6절). 내 결과와 공유로 연 결과가 함께 쓴다. */
export function NewyearResultError(props: { locale: NewyearLocale }) {
  void props;
  return <div />;
}
