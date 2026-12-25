/**
 * 산통 화면의 문구를 언어로 고른다. 부수 효과가 없어 서버와 클라이언트가 함께 쓴다.
 *
 * 문구 묶음에는 함수 칸이 있어 서버 컴포넌트가 클라이언트 컴포넌트에 넘기면 운영 렌더가 실패한다.
 * 클라이언트 경계에는 언어 이름만 넘기고 그 안에서 이 함수를 부른다.
 */
import jaTexts from "../../i18n/ja/santong.json";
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
};

export function omikujiCopy(locale: OmikujiLocale): OmikujiCopySet {
  return locale === "ko" ? COPY_KO : FOREIGN_COPY[locale];
}

export function omikujiForeignCopy(locale: OmikujiForeignLocale): OmikujiForeignCopy {
  return FOREIGN_COPY[locale].foreign;
}
