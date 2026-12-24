// @vitest-environment node
import { computeTimingIndicators, judgeE2 } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { LOCALES, TIMING_SENTENCES } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { isAppLocale } from "@/i18n/config";
import { timingReadingOf } from "../timing-reading";

const WITH_GENDER: BirthInput = { date: "1990-05-15", time: "14:30", gender: "male" };
const WITHOUT_GENDER: BirthInput = { date: "1985-11-02", time: "07:10" };

describe("시기 문장 읽기", () => {
  it.each([
    ["있는", WITH_GENDER],
    ["없는", WITHOUT_GENDER],
  ])("성별이 %s 입력이면 E2 판정 구간의 한국어 문장을 낸다", (_label, input) => {
    const judgement = judgeE2(computeTimingIndicators(input));

    const reading = timingReadingOf(input, "ko");

    expect(reading.band).toBe(judgement.band);
    expect(reading.judgement).toEqual(judgement);
    expect(reading.text).toBe(TIMING_SENTENCES.ko[judgement.band]);
  });

  it("영어로 읽으면 같은 구간의 영어 문장을 낸다", () => {
    const band = judgeE2(computeTimingIndicators(WITH_GENDER)).band;

    expect(timingReadingOf(WITH_GENDER, "en").text).toBe(TIMING_SENTENCES.en[band]);
  });

  it("한국어도 영어도 아닌 로캘은 번역 문장을 내고 번역이 없으면 영어 문장을 낸다", () => {
    const [korean, english] = (["ko", "en"] as const).map((l) => timingReadingOf(WITH_GENDER, l).text);

    for (const locale of LOCALES.filter((l) => l !== "ko" && l !== "en")) {
      const { text } = timingReadingOf(WITH_GENDER, locale);
      expect(text, locale).not.toBe(korean);
      expect(text === english, locale).toBe(!isAppLocale(locale));
    }
  });
});
