"use server";

import type { NewyearFormInput } from "@/server/newyear/input";
import { loadNewyearReadings, type NewyearLocale } from "@/server/newyear/texts";
import { buildNewyearView, type NewyearSubmitResult } from "@/server/newyear/view";

/** 입력으로 신년 결과를 만든다(ADR-0077 6절). 입력을 저장하거나 로그로 남기지 않는다. */
export async function submitNewyearInput(locale: NewyearLocale, input: NewyearFormInput): Promise<NewyearSubmitResult> {
  await loadNewyearReadings(locale);
  return buildNewyearView(locale, input);
}
