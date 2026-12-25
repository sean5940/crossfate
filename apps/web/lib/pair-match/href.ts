/** 다른 화면이 두 생일 궁합으로 보내는 주소다. 그 언어에 쪽이 없으면 생년월일 입력 화면을 궁합 시작 표시와 함께 연다. */
import { isMatchPageLocale } from "@/i18n/match-page-locales";
import { publicPath } from "@/i18n/public-path";
import { withStartIntent } from "@/lib/start-intent";

import { PAIR_MATCH_PATH } from "./paths";

type PathLocale = Parameters<typeof publicPath>[0];

export const birthMatchHref = (locale: PathLocale): string =>
  isMatchPageLocale(locale) ? publicPath(locale, PAIR_MATCH_PATH) : withStartIntent(publicPath(locale, "/birth"), "match");
