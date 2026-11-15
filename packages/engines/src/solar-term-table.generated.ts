/**
 * 절입 시각 표. fetch-kasi-solar-terms 가 덮어쓴다. 손으로 고치지 않는다.
 *
 * 지금은 빈 표다. 표를 채우는 일은 TASK-1 이 한다.
 */

/** 사주가 월을 가르는 열두 절. ipchun 이 연 경계이고 각 절이 그달 월 경계다. */
export type JieTermId =
  | "ipchun"
  | "gyeongchip"
  | "cheongmyeong"
  | "ipha"
  | "mangjong"
  | "soseo"
  | "ipchu"
  | "baengno"
  | "hallo"
  | "ipdong"
  | "daeseol"
  | "sohan";

/** `kst` 는 `YYYY-MM-DDTHH:mm` 이고 KASI 응답의 한국 표준시 시각 그대로다. */
export interface SolarTermEntry {
  year: number;
  term: JieTermId;
  kst: string;
}

export interface SolarTermTable {
  source: "kasi-special-day-24divisions";
  fetchedAt: string;
  fromYear: number;
  toYear: number;
  missingYears: readonly number[];
  entries: readonly SolarTermEntry[];
}

export const SOLAR_TERM_TABLE: SolarTermTable = {
  source: "kasi-special-day-24divisions",
  fetchedAt: "",
  fromYear: 1950,
  toYear: 1950,
  missingYears: [],
  entries: [],
};
