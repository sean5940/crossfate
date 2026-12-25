/** 사람이 정해 적는 2027년 값이다. 설날과 춘절 날짜는 엔진이, 공휴일은 `KO_RULES.holidaysIn` 이 낸다. */
export const SEOLLAL_YEAR = 2027;

/** 소매 열 칸의 첫날이다. */
export const SLEEVE_FROM = "2027-02-05";

/** 휴가 번호다. `days` 는 휴가를 낼 날이다. */
export const LEAVE_PLANS: readonly { id: string; label: string; days: readonly string[] }[] = [
  { id: "none", label: "휴가 없이", days: [] },
  { id: "before", label: "5일 하루", days: ["2027-02-05"] },
  { id: "after", label: "10~12일", days: ["2027-02-10", "2027-02-11", "2027-02-12"] },
  { id: "all", label: "나흘 다", days: ["2027-02-05", "2027-02-10", "2027-02-11", "2027-02-12"] },
];

/** 중국 국무원이 2026년 11월 5일에 낸 휴일 안내다(국판발명전 2026년 10호). `work` 는 일요일인데 일하는 날이다. */
export const CHINA_REST = { from: "2027-02-05", to: "2027-02-13", work: ["2027-01-31", "2027-02-14"] } as const;

/** 두 나라가 쉬는 날을 견주는 표의 첫날과 끝날이다. */
export const WORK_TABLE = { from: "2027-01-31", to: "2027-02-15" } as const;
