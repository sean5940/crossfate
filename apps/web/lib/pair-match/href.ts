/** 다른 화면이 두 생일 궁합으로 보내는 주소다. 그 언어에 쪽이 없으면 생년월일 입력 화면을 궁합 시작 표시와 함께 연다. */
import { isMatchPageLocale } from "@/i18n/match-page-locales";
import { publicPath } from "@/i18n/public-path";
import { withStartIntent } from "@/lib/start-intent";

import { PAIR_MATCH_PATH } from "./paths";

type PathLocale = Parameters<typeof publicPath>[0];

/** 언어 앞머리가 없는 주소다. 앞머리를 스스로 붙이는 링크 부품에 넘긴다. */
export const birthMatchPath = (locale: PathLocale): string => (isMatchPageLocale(locale) ? PAIR_MATCH_PATH : withStartIntent("/birth", "match"));

export const birthMatchHref = (locale: PathLocale): string => publicPath(locale, birthMatchPath(locale));
