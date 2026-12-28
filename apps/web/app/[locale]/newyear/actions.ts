"use server";

import { consentsNotGiven } from "@/lib/birth-consent";
import { noteDeed } from "@/server/landing/deed";
import type { NewyearFormInput } from "@/server/newyear/input";
import { loadNewyearReadings, type NewyearLocale } from "@/server/newyear/texts";
import { buildNewyearView, type NewyearSubmitResult } from "@/server/newyear/view";

/**
 * 입력으로 신년 결과를 만든다(ADR-0077 6절). 입력을 저장하거나 로그로 남기지 않는다. 결과가 나온 횟수만 센다.
 * 동의를 받는 언어에서 동의가 빠졌으면 셈하지 않는다. 화면이 먼저 막으므로 어느 칸이 틀렸는지는 적지 않는다.
 */
export async function submitNewyearInput(locale: NewyearLocale, input: NewyearFormInput): Promise<NewyearSubmitResult> {
  if (consentsNotGiven(locale, input?.consents).length > 0) return { ok: false, errors: {} };
  await loadNewyearReadings(locale);
  const result = buildNewyearView(locale, input);
  if (result.ok) await noteDeed("newyear_result");
  return result;
}
