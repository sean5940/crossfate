/**
 * 오미쿠지 뽑기의 단계·확률표·하루 한도 상수다 (ADR-0035 2.5·6절). 순수 모듈이다.
 *
 * 단계 값은 분석 이벤트 값과 같다. 확률표는 만분율이고 합이 10000 이다. 확률표를 바꾸면 CR 이다.
 */

export type OmikujiGrade = "daeun" | "jungun" | "soun" | "botong" | "sohyung" | "junghyung" | "daehyung";

export const OMIKUJI_GRADES = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"] as const;

/** 흉 셋. 이 단계의 문구는 불안 표현·결제로 모는 표현·가격을 쓰지 않는다. */
export const HYUNG_GRADES = ["sohyung", "junghyung", "daehyung"] as const;

export const OMIKUJI_GRADE_NAMES_KO: Readonly<Record<OmikujiGrade, string>> = {
  daeun: "대운",
  jungun: "중운",
  soun: "소운",
  botong: "보통",
  sohyung: "소흉",
  junghyung: "중흉",
  daehyung: "대흉",
};

export const OMIKUJI_GRADE_WEIGHTS: Readonly<Record<OmikujiGrade, number>> = {
  daeun: 1000,
  jungun: 1500,
  soun: 2500,
  botong: 3000,
  sohyung: 1200,
  junghyung: 600,
  daehyung: 200,
};

export const OMIKUJI_DAILY_LIMIT = 3;

export type OmikujiDrawIndex = 1 | 2 | 3;

export type OmikujiInput = "shake" | "alt";

export type OmikujiVisit = "first" | "return" | "repeat";

export const OMIKUJI_VISITS = ["first", "return", "repeat"] as const;
