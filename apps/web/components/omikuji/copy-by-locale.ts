/**
 * 산통 화면의 문구를 언어로 고른다. 연 언어 모두의 글을 끌어오므로 서버만 쓴다.
 * 클라이언트 컴포넌트에는 화면 언어의 글자만 넘긴다(`client-texts-by-locale.ts`).
 */
import jaTexts from "../../i18n/ja/santong.json";
import thTexts from "../../i18n/th/santong.json";
import viTexts from "../../i18n/vi/santong.json";
import zhHantTexts from "../../i18n/zh-hant/santong.json";
import { formatDrawDateKo, type OmikujiForeignLocale, type OmikujiLocale } from "../../server/omikuji/paths";

import {
  OMIKUJI_BOX_LOADING_KO,
  OMIKUJI_DRAW_COPY_KO,
  OMIKUJI_HEAD_COPY_KO,
  OMIKUJI_RESULT_COPY_KO,
  OMIKUJI_SHARED_COPY_KO,
  OMIKUJI_SLIP_FRAME_COPY_KO,
  OMIKUJI_SLIP_RESULT_COPY_KO,
  formatPastRoundLine,
  formatPastSlipLine,
  stickNumberLabel,
  type OmikujiCopySet,
  type OmikujiForeignCopy,
  type OmikujiForeignCopySet,
} from "./copy";
import { OMIKUJI_COPY_EN } from "./copy.en";
import { santongCopyFrom } from "./copy-from-texts";

const COPY_KO: OmikujiCopySet = {
  draw: OMIKUJI_DRAW_COPY_KO,
  head: OMIKUJI_HEAD_COPY_KO,
  boxLoading: OMIKUJI_BOX_LOADING_KO,
  result: OMIKUJI_RESULT_COPY_KO,
  slipFrame: OMIKUJI_SLIP_FRAME_COPY_KO,
  slipResult: OMIKUJI_SLIP_RESULT_COPY_KO,
  shared: OMIKUJI_SHARED_COPY_KO,
  stickNumber: stickNumberLabel,
  pastSlipLine: formatPastSlipLine,
  pastRoundLine: formatPastRoundLine,
  drawDate: formatDrawDateKo,
};

/** `SANTONG_LOCALES` 에 언어를 더하면 여기에도 그 언어 자료를 이어야 타입이 맞는다. */
const FOREIGN_COPY: Readonly<Record<OmikujiForeignLocale, OmikujiForeignCopySet>> = {
  en: OMIKUJI_COPY_EN,
  ja: santongCopyFrom(jaTexts),
  "zh-hant": santongCopyFrom(zhHantTexts),
  th: santongCopyFrom(thTexts),
  vi: santongCopyFrom(viTexts),
};

export function omikujiCopy(locale: OmikujiLocale): OmikujiCopySet {
  return locale === "ko" ? COPY_KO : FOREIGN_COPY[locale];
}

export function omikujiForeignCopy(locale: OmikujiForeignLocale): OmikujiForeignCopy {
  return FOREIGN_COPY[locale].foreign;
}
