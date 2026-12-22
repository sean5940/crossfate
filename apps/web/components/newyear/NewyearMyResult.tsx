"use client";

import type { NewyearFormInput } from "@/server/newyear/input";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { NewyearSubmitResult } from "@/server/newyear/view";

export type NewyearResultState = "loading" | "default" | "error" | "offline";

/** 내 신년 결과 자리다(ADR-0077 6절). 상태 속성 `data-newyear-state` 는 구현이 단다. */
export function NewyearMyResult(props: {
  locale: NewyearLocale;
  kakaoKey: string | null;
  submit: (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult>;
}) {
  void props;
  return <div />;
}
