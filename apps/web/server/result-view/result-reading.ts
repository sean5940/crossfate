// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import type { Locale as AppLocale } from "@crossfate/narrate";

import type { BirthFixtureInput } from "../results/selection-snapshot";
import type { ResultReading } from "./result-reading-source";

export function buildResultReading(
  _input: BirthFixtureInput,
  locale: AppLocale,
  _referenceTime: Date,
): Promise<ResultReading> {
  return Promise.resolve({
    resultId: "",
    locale,
    typeBlock: { name: "", imageSrc: "", imageAlt: "" },
    yearFortune: [],
    monthFortune: [],
    personality: { features: [], others: [] },
    sections: [],
  });
}
