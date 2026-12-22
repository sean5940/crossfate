"use client";

import type { NewyearFormInput } from "@/server/newyear/input";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { NewyearSubmitResult } from "@/server/newyear/view";

/** 신년 입력 폼 자리다(ADR-0077 6절). */
export function NewyearForm(props: {
  locale: NewyearLocale;
  submit: (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult>;
}) {
  void props;
  return <div />;
}
