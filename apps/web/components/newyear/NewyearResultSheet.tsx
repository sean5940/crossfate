import type { NewyearView } from "@/server/newyear/view";

/** 신년 결과 본문 자리다(ADR-0077 6절). `shared` 는 공유로 연 결과다. */
export function NewyearResultSheet(props: { view: NewyearView; kakaoKey: string | null; shared: boolean }) {
  void props;
  return <div />;
}
