/**
 * 산통 화면의 문구를 언어로 고른다. 부수 효과가 없어 서버와 클라이언트가 함께 쓴다.
 *
 * 문구 묶음에는 함수 칸이 있어 서버 컴포넌트가 클라이언트 컴포넌트에 넘기면 운영 렌더가 실패한다.
 * 클라이언트 경계에는 언어 이름만 넘기고 그 안에서 이 함수를 부른다.
 */
import type { DateKey } from "../../server/fortune-calendar/kst-period";
import type { OmikujiDrawIndex } from "../../server/omikuji/grades";
import { formatDrawDateKo, type OmikujiLocale } from "../../server/omikuji/paths";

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
  type OmikujiDrawCopy,
  type OmikujiHeadCopy,
  type OmikujiResultCopy,
  type OmikujiSharedCopy,
  type OmikujiSlipResultCopy,
} from "./copy";
import {
  OMIKUJI_BOX_LOADING_EN,
  OMIKUJI_DRAW_COPY_EN,
  OMIKUJI_HEAD_COPY_EN,
  OMIKUJI_RESULT_COPY_EN,
  OMIKUJI_SHARED_COPY_EN,
  OMIKUJI_SLIP_FRAME_COPY_EN,
  OMIKUJI_SLIP_RESULT_COPY_EN,
  formatDrawDateEn,
  formatPastRoundLineEn,
  formatPastSlipLineEn,
  stickNumberLabelEn,
} from "./copy.en";

export interface OmikujiCopySet {
  draw: OmikujiDrawCopy;
  head: OmikujiHeadCopy;
  boxLoading: string;
  /** 옛 일곱 단계 결과의 틀 글이다. */
  result: OmikujiResultCopy;
  slipFrame: OmikujiResultCopy;
  slipResult: OmikujiSlipResultCopy;
  shared: OmikujiSharedCopy;
  stickNumber(stickNo: number): string;
  pastSlipLine(kstDay: DateKey): string;
  pastRoundLine(kstDay: DateKey, drawIndex: OmikujiDrawIndex): string;
  drawDate(kstDay: DateKey): string;
}

const COPY: Readonly<Record<OmikujiLocale, OmikujiCopySet>> = {
  ko: {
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
  },
  en: {
    draw: OMIKUJI_DRAW_COPY_EN,
    head: OMIKUJI_HEAD_COPY_EN,
    boxLoading: OMIKUJI_BOX_LOADING_EN,
    result: OMIKUJI_RESULT_COPY_EN,
    slipFrame: OMIKUJI_SLIP_FRAME_COPY_EN,
    slipResult: OMIKUJI_SLIP_RESULT_COPY_EN,
    shared: OMIKUJI_SHARED_COPY_EN,
    stickNumber: stickNumberLabelEn,
    pastSlipLine: formatPastSlipLineEn,
    pastRoundLine: formatPastRoundLineEn,
    drawDate: formatDrawDateEn,
  },
};

export function omikujiCopy(locale: OmikujiLocale): OmikujiCopySet {
  return COPY[locale];
}
