/**
 * 결과·궁합 화면 문구 가운데 epic-20261104 가 새로 만든 키를 로캘별로 고른다(ADR-0029 6절). 서버와 브라우저가 함께 쓴다.
 *
 * ko·en 은 `epic-20261104-result.json` 의 해요체 새 문구다. 그 밖 일곱 로캘은 `<로캘>/result-screen.json` 이다.
 * 일곱 로캘 파일에는 그 로캘 `ui.json` 에 값이 없던 키만 둔다. 궁합 주 버튼·잠금 안내·링크 복사처럼 이미 현지화 값이 있는
 * 글은 ko·en 이 아니면 그 로캘 `ui.json` 값을 그대로 쓴다(`isEpicDictionaryLocale` 로 갈라 부르는 쪽이 고른다).
 */
import type { Locale } from "@crossfate/narrate";

import arResultScreen from "./ar/result-screen.json";
import resultDictionary from "./epic-20261104-result.json";
import idResultScreen from "./id/result-screen.json";
import jaResultScreen from "./ja/result-screen.json";
import thResultScreen from "./th/result-screen.json";
import viResultScreen from "./vi/result-screen.json";
import zhHansResultScreen from "./zh-hans/result-screen.json";
import zhHantResultScreen from "./zh-hant/result-screen.json";

type EpicResultMessages = (typeof resultDictionary)["ko"];

/** 일곱 로캘 파일이 갖는 키. 빠진 키가 있으면 아래 표에서 타입 오류가 난다. */
export interface ResultScreenMessages {
  resultSectionGroups: EpicResultMessages["resultSectionGroups"];
  resultType: EpicResultMessages["resultType"];
  match: Pick<EpicResultMessages["match"], "typeCardsHeading" | "shareTitle" | "shareKakao" | "shareNative" | "loading">;
}

type EpicDictionaryLocale = "ko" | "en";

/** ko·en 밖 지원 로캘 모두가 자기 파일을 가져야 한다. 로캘을 더하면 여기서 타입 오류가 난다. */
export const LOCALE_RESULT_SCREEN: Readonly<Record<Exclude<Locale, EpicDictionaryLocale>, ResultScreenMessages>> = {
  ja: jaResultScreen,
  "zh-hant": zhHantResultScreen,
  "zh-hans": zhHansResultScreen,
  th: thResultScreen,
  vi: viResultScreen,
  id: idResultScreen,
  ar: arResultScreen,
};

/** 이 에픽 사전(`epic-20261104-result.json`)에 글이 있는 로캘인지. */
export function isEpicDictionaryLocale(locale: string): locale is EpicDictionaryLocale {
  return locale === "ko" || locale === "en";
}

/** 지원 로캘 밖 값(켜지 않은 경로는 404 라 여기까지 오지 않는다)은 한국어 문구를 돌려준다. */
export function getResultScreenMessages(locale: string): ResultScreenMessages {
  if (isEpicDictionaryLocale(locale)) return resultDictionary[locale];
  return Object.hasOwn(LOCALE_RESULT_SCREEN, locale)
    ? LOCALE_RESULT_SCREEN[locale as keyof typeof LOCALE_RESULT_SCREEN]
    : resultDictionary.ko;
}
