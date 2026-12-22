/**
 * 토정비결·띠 인수 시험의 기준 표본 고정값.
 *
 * 옮긴 날짜: 2026-12-22
 *
 * 음력 날짜·달 크기·월건·일진 간지·설 날짜의 출처는 한국천문연구원 음양력 자료다.
 * - 해마다 음력 달 머리 표(2026·2027·2028): https://astro.kasi.re.kr/life/post/calendarData?year=2027
 * - 달마다 음양력 표(출생일, 설, 2006년 음력 2월): https://astro.kasi.re.kr/life/pageView/5?search_year=1975&search_month=03
 * 두 주소의 연·월 인자만 바꿔 해당 표를 읽었다. 표본의 일진은 달 머리 일진에서 날 수만큼 손으로 세었다.
 *
 * 입춘 시각의 출처는 한국천문연구원 24절기 자료다. 저장소의 `solar-term-table.generated.ts` 에 있는 값을 그대로 옮겼다.
 * 시간대 규칙도 그 표와 같다. 모든 해를 지금의 한국 표준시(UTC+9)로 적고 분까지만 쓴다.
 * 표준시가 UTC+8:30 이던 1954~1961년과 서머타임을 쓰던 해도 UTC+9 로 적는다.
 *
 * 태세수·월건수·일진수의 출처(셋을 견줬다):
 * - 김혁제 『송정 토정비결』 전재: https://www.theqi.com/fs/kim/intro.html
 * - molpass/mcp-tojeong: https://github.com/molpass/mcp-tojeong/blob/main/data/jogyeonpyo.json
 * - 춘운 토정비결 조견표: https://chunun.com/entry/%ED%86%A0%EC%A0%95%EB%B9%84%EA%B2%B0-%EC%A1%B0%EA%B2%AC%ED%91%9C
 * 출처가 갈린 간지는 여섯이다. 태세수 을축은 21, 일진수 정유는 16, 정미는 17, 무신은 15, 정사는 13, 무오는 12 를 골랐다.
 * 셋 가운데 둘이 그 값이고 천간수와 지지수를 더한 값과도 같다. 고를 수 없는 간지는 없다.
 *
 * 세계일보 공개 예시: https://www.segye.com/newsView/20060927000592
 * 기사는 음력 1975년 2월 3일생의 2006년 괘를 422 로 냈다. 이 파일의 기대값은 461 이다.
 * 기사는 생일 자리에 15 를 넣었고 2006년 음력 2월의 월건수를 15 로 적었다.
 * ADR-0072 2절의 식은 음력 생일 3 과 신묘월의 월건수 13 을 쓴다. 그래서 입력만 기사에서 가져왔다.
 *
 * 기대값은 모두 손으로 셈했다. 시험 대상 함수와 엔진 상수로 만들지 않는다.
 */

/** 연·월·일. */
export type Ymd = readonly [year: number, month: number, day: number];

export type GanjiNumber = { readonly label: string; readonly number: number };

type TargetMonth = GanjiNumber & { readonly days: 29 | 30 };

export type TojeongReferenceSample = {
  readonly name: string;
  readonly calendar: "solar" | "lunar";
  readonly solarBirth: Ymd;
  /** 평달 날짜다. 윤달 표본은 `LEAP_MONTH_SAMPLES` 에 따로 둔다. */
  readonly lunarBirth: Ymd;
  readonly targetYear: number;
  readonly koreanAge: number;
  readonly taese: GanjiNumber;
  /** 보려는 해의 생월. `days` 가 생월 날수, `number` 가 월건수다. */
  readonly month: TargetMonth;
  readonly iljin: GanjiNumber & { readonly solarDate: Ymd };
  readonly gua: readonly [upper: number, middle: number, lower: number];
  readonly key: string;
};

const TAESE_2006 = { label: "병술", number: 20 } as const;
const TAESE_2026 = { label: "병오", number: 16 } as const;
const TAESE_2027 = { label: "정미", number: 19 } as const;
const TAESE_2028 = { label: "무신", number: 17 } as const;

/** 2027년 음력 달. 달 머리는 차례로 2/7, 3/8, 4/7, 5/6, 6/5, 7/4, 8/2, 9/1, 9/30, 10/29, 11/28, 12/28 이다. */
const M1 = { label: "임인", number: 13, days: 29 } as const;
const M2 = { label: "계묘", number: 11, days: 30 } as const;
const M3 = { label: "갑진", number: 14, days: 29 } as const;
const M4 = { label: "을사", number: 12, days: 30 } as const;
const M5 = { label: "병오", number: 16, days: 29 } as const;
const M6 = { label: "정미", number: 14, days: 29 } as const;
const M7 = { label: "무신", number: 12, days: 30 } as const;
const M8 = { label: "기유", number: 15, days: 29 } as const;
const M9 = { label: "경술", number: 13, days: 29 } as const;
const M10 = { label: "신해", number: 11, days: 30 } as const;
const M11 = { label: "임자", number: 15, days: 30 } as const;
const M12 = { label: "계축", number: 13, days: 30 } as const;

const iljin = (label: string, number: number, ...solarDate: Ymd) => ({ label, number, solarDate });

const target2027 = (
  calendar: "solar" | "lunar",
  solarBirth: Ymd,
  lunarBirth: Ymd,
  koreanAge: number,
  month: TargetMonth,
  day: TojeongReferenceSample["iljin"],
  gua: TojeongReferenceSample["gua"],
  key: string,
): TojeongReferenceSample => ({
  name: `${calendar === "solar" ? "양력" : "음력"} ${(calendar === "solar" ? solarBirth : lunarBirth).join("-")} 출생, 2027년`,
  calendar,
  solarBirth,
  lunarBirth,
  targetYear: 2027,
  koreanAge,
  taese: TAESE_2027,
  month,
  iljin: day,
  gua,
  key,
});

/** TC-newyear-tojeong-ddi-001 의 기준 표본. */
export const TOJEONG_REFERENCE_SAMPLES: readonly TojeongReferenceSample[] = [
  target2027("solar", [1941, 3, 15], [1941, 2, 18], 87, M2, iljin("계묘", 13, 2027, 3, 25), [2, 5, 1], "251"),
  target2027("lunar", [1945, 8, 15], [1945, 7, 8], 83, M7, iljin("경신", 18, 2027, 8, 9), [6, 6, 2], "662"),
  target2027("solar", [1950, 6, 25], [1950, 5, 10], 78, M5, iljin("갑자", 18, 2027, 6, 14), [1, 3, 1], "131"),
  target2027("lunar", [1953, 7, 27], [1953, 6, 17], 75, M6, iljin("경자", 17, 2027, 7, 20), [6, 1, 1], "611"),
  target2027("solar", [1955, 11, 8], [1955, 9, 24], 73, M9, iljin("을해", 17, 2027, 10, 23), [4, 6, 2], "462"),
  target2027("lunar", [1958, 4, 20], [1958, 3, 2], 70, M3, iljin("정사", 13, 2027, 4, 8), [1, 1, 3], "113"),
  target2027("solar", [1960, 9, 5], [1960, 7, 15], 68, M7, iljin("정묘", 14, 2027, 8, 16), [7, 6, 2], "762"),
  target2027("lunar", [1962, 12, 25], [1962, 11, 29], 66, M11, iljin("기묘", 17, 2027, 12, 26), [5, 3, 1], "531"),
  target2027("solar", [1964, 5, 5], [1964, 3, 24], 64, M3, iljin("기묘", 17, 2027, 4, 30), [3, 1, 2], "312"),
  target2027("lunar", [1966, 10, 14], [1966, 9, 1], 62, M9, iljin("임자", 15, 2027, 9, 30), [1, 6, 1], "161"),
  target2027("solar", [1968, 2, 14], [1968, 1, 16], 60, M1, iljin("임신", 16, 2027, 2, 22), [7, 6, 2], "762"),
  target2027("lunar", [1970, 7, 7], [1970, 6, 4], 58, M6, iljin("정해", 15, 2027, 7, 7), [5, 1, 1], "511"),
  target2027("solar", [1972, 3, 31], [1972, 2, 17], 56, M2, iljin("임인", 14, 2027, 3, 24), [3, 5, 1], "351"),
  target2027("lunar", [1974, 11, 30], [1974, 10, 17], 54, M10, iljin("정유", 16, 2027, 11, 14), [1, 5, 3], "153"),
  target2027("solar", [1976, 1, 20], [1975, 12, 20], 53, M12, iljin("경자", 17, 2028, 1, 16), [8, 1, 1], "811"),
  target2027("lunar", [1978, 8, 8], [1978, 7, 5], 50, M7, iljin("정사", 13, 2027, 8, 6), [5, 6, 3], "563"),
  target2027("solar", [1979, 5, 18], [1979, 4, 23], 49, M4, iljin("정미", 17, 2027, 5, 28), [4, 6, 1], "461"),
  target2027("lunar", [1980, 12, 12], [1980, 11, 6], 48, M11, iljin("병진", 18, 2027, 12, 3), [3, 3, 3], "333"),
  target2027("solar", [1984, 10, 3], [1984, 9, 9], 44, M9, iljin("경신", 18, 2027, 10, 8), [7, 6, 3], "763"),
  target2027("lunar", [1985, 4, 4], [1985, 2, 15], 43, M2, iljin("경자", 17, 2027, 3, 22), [6, 5, 2], "652"),
  target2027("solar", [1987, 9, 21], [1987, 7, 29], 41, M7, iljin("신사", 14, 2027, 8, 30), [4, 6, 1], "461"),
  target2027("lunar", [1988, 9, 17], [1988, 8, 7], 40, M8, iljin("기축", 20, 2027, 9, 7), [3, 2, 3], "323"),
  target2027("solar", [1990, 5, 5], [1990, 4, 11], 38, M4, iljin("을미", 19, 2027, 5, 16), [1, 6, 3], "163"),
  target2027("solar", [1991, 1, 31], [1990, 12, 16], 38, M12, iljin("병신", 17, 2028, 1, 12), [1, 1, 3], "113"),
  target2027("lunar", [1993, 7, 19], [1993, 6, 1], 35, M6, iljin("갑신", 19, 2027, 7, 4), [6, 1, 2], "612"),
  target2027("solar", [1995, 12, 1], [1995, 10, 9], 33, M10, iljin("기축", 20, 2027, 11, 6), [4, 5, 2], "452"),
  target2027("lunar", [1997, 3, 3], [1997, 1, 24], 31, M1, iljin("경진", 19, 2027, 3, 2), [2, 6, 1], "261"),
  target2027("solar", [1999, 10, 9], [1999, 9, 1], 29, M9, iljin("임자", 15, 2027, 9, 30), [8, 6, 1], "861"),
  target2027("lunar", [2001, 6, 30], [2001, 5, 10], 27, M5, iljin("갑자", 18, 2027, 6, 14), [6, 3, 1], "631"),
  target2027("solar", [2003, 8, 25], [2003, 7, 28], 25, M7, iljin("경진", 19, 2027, 8, 29), [4, 6, 2], "462"),
  target2027("lunar", [2005, 11, 11], [2005, 10, 10], 23, M10, iljin("경인", 16, 2027, 11, 7), [2, 5, 2], "252"),
  target2027("solar", [2007, 1, 15], [2006, 11, 27], 22, M11, iljin("정축", 17, 2027, 12, 24), [1, 3, 2], "132"),
  target2027("lunar", [2010, 4, 30], [2010, 3, 17], 18, M3, iljin("임신", 16, 2027, 4, 23), [5, 1, 3], "513"),
  target2027("solar", [2013, 12, 31], [2013, 11, 29], 15, M11, iljin("기묘", 17, 2027, 12, 26), [2, 3, 1], "231"),
  target2027("lunar", [2016, 6, 15], [2016, 5, 11], 12, M5, iljin("을축", 19, 2027, 6, 15), [7, 3, 3], "733"),
  target2027("solar", [2019, 10, 20], [2019, 9, 22], 9, M9, iljin("계유", 15, 2027, 10, 21), [4, 6, 1], "461"),
  target2027("lunar", [2022, 5, 28], [2022, 4, 28], 6, M4, iljin("임자", 15, 2027, 6, 2), [1, 6, 1], "161"),
  {
    name: "세계일보 공개 예시, 음력 1975-2-3 출생, 2006년",
    calendar: "lunar",
    solarBirth: [1975, 3, 15],
    lunarBirth: [1975, 2, 3],
    targetYear: 2006,
    koreanAge: 32,
    taese: TAESE_2006,
    month: { label: "신묘", number: 13, days: 29 },
    iljin: iljin("경인", 16, 2006, 3, 2),
    gua: [4, 6, 1],
    key: "461",
  },
  {
    name: "양력 1990-5-5 출생, 2026년",
    calendar: "solar",
    solarBirth: [1990, 5, 5],
    lunarBirth: [1990, 4, 11],
    targetYear: 2026,
    koreanAge: 37,
    taese: TAESE_2026,
    month: { label: "계사", number: 9, days: 29 },
    iljin: iljin("신축", 18, 2026, 5, 27),
    gua: [5, 2, 2],
    key: "522",
  },
  {
    name: "음력 2001-5-10 출생, 2028년",
    calendar: "lunar",
    solarBirth: [2001, 6, 30],
    lunarBirth: [2001, 5, 10],
    targetYear: 2028,
    koreanAge: 28,
    taese: TAESE_2028,
    month: { label: "무오", number: 14, days: 30 },
    iljin: iljin("무오", 12, 2028, 6, 2),
    gua: [5, 2, 1],
    key: "521",
  },
];

/** 윤달 출생. 같은 날의 음력과 양력이다. `regularMonthDays` 는 2027년 같은 번호 평달의 날수다. */
export const LEAP_MONTH_SAMPLES: readonly {
  readonly name: string;
  readonly lunarBirth: Ymd;
  readonly solarBirth: Ymd;
  readonly regularMonthDays: 29 | 30;
}[] = [
  { name: "2020년 윤4월 10일", lunarBirth: [2020, 4, 10], solarBirth: [2020, 6, 1], regularMonthDays: 30 },
  { name: "2023년 윤2월 11일", lunarBirth: [2023, 2, 11], solarBirth: [2023, 4, 1], regularMonthDays: 30 },
];

/** 2027년에 없는 30일 출생. 1975년 음력 1월은 큰달이고 2027년 음력 1월은 작은달이다. */
export const MISSING_DAY_30_SAMPLE = {
  name: "음력 1975년 1월 30일",
  lunarBirth: [1975, 1, 30] as Ymd,
  solarBirth: [1975, 3, 12] as Ymd,
  /** 대신 쓰는 날은 음력 2027년 1월 29일이다. */
  iljin: iljin("을유", 18, 2027, 3, 7),
  /** (29 + 18) mod 3 */
  lower: 2,
} as const;

/** 입력 오류를 볼 때 쓰는 없는 음력 날짜. 2026년 음력 2월은 작은달이고 그해에는 윤달이 없다. */
export const MISSING_LUNAR_BIRTHS = {
  day30OfSmallMonth: [2026, 2, 30] as Ymd,
  leapMonthNotInYear: [2026, 4, 1] as Ymd,
} as const;

export type IpchunSeolReference = {
  readonly year: number;
  /** 입춘 절입 시각, UTC+9 `YYYY-MM-DDTHH:mm`. */
  readonly ipchun: string;
  /** 설의 양력 날짜, `YYYY-MM-DD`. */
  readonly seol: string;
  /** 전해 음력 12월의 마지막 날. 설 전날을 음력으로 넣을 때 쓴다. */
  readonly prevYearLastDay: 29 | 30;
};

/** TC-newyear-tojeong-ddi-005 의 1950~2027년 입춘과 설. */
export const IPCHUN_SEOL_REFERENCE: readonly IpchunSeolReference[] = [
  { year: 1950, ipchun: "1950-02-04T18:21", seol: "1950-02-17", prevYearLastDay: 30 },
  { year: 1951, ipchun: "1951-02-05T00:13", seol: "1951-02-06", prevYearLastDay: 29 },
  { year: 1952, ipchun: "1952-02-05T05:53", seol: "1952-01-27", prevYearLastDay: 30 },
  { year: 1953, ipchun: "1953-02-04T11:46", seol: "1953-02-14", prevYearLastDay: 30 },
  { year: 1954, ipchun: "1954-02-04T17:31", seol: "1954-02-04", prevYearLastDay: 30 },
  { year: 1955, ipchun: "1955-02-04T23:18", seol: "1955-01-24", prevYearLastDay: 30 },
  { year: 1956, ipchun: "1956-02-05T05:12", seol: "1956-02-12", prevYearLastDay: 30 },
  { year: 1957, ipchun: "1957-02-04T10:55", seol: "1957-01-31", prevYearLastDay: 30 },
  { year: 1958, ipchun: "1958-02-04T16:49", seol: "1958-02-19", prevYearLastDay: 30 },
  { year: 1959, ipchun: "1959-02-04T22:42", seol: "1959-02-08", prevYearLastDay: 30 },
  { year: 1960, ipchun: "1960-02-05T04:23", seol: "1960-01-28", prevYearLastDay: 29 },
  { year: 1961, ipchun: "1961-02-04T10:22", seol: "1961-02-15", prevYearLastDay: 29 },
  { year: 1962, ipchun: "1962-02-04T16:17", seol: "1962-02-05", prevYearLastDay: 30 },
  { year: 1963, ipchun: "1963-02-04T22:08", seol: "1963-01-25", prevYearLastDay: 29 },
  { year: 1964, ipchun: "1964-02-05T04:05", seol: "1964-02-13", prevYearLastDay: 29 },
  { year: 1965, ipchun: "1965-02-04T09:46", seol: "1965-02-02", prevYearLastDay: 30 },
  { year: 1966, ipchun: "1966-02-04T15:38", seol: "1966-01-22", prevYearLastDay: 30 },
  { year: 1967, ipchun: "1967-02-04T21:31", seol: "1967-02-09", prevYearLastDay: 29 },
  { year: 1968, ipchun: "1968-02-05T03:07", seol: "1968-01-30", prevYearLastDay: 30 },
  { year: 1969, ipchun: "1969-02-04T08:59", seol: "1969-02-17", prevYearLastDay: 30 },
  { year: 1970, ipchun: "1970-02-04T14:46", seol: "1970-02-06", prevYearLastDay: 29 },
  { year: 1971, ipchun: "1971-02-04T20:25", seol: "1971-01-27", prevYearLastDay: 30 },
  { year: 1972, ipchun: "1972-02-05T02:20", seol: "1972-02-15", prevYearLastDay: 30 },
  { year: 1973, ipchun: "1973-02-04T08:04", seol: "1973-02-03", prevYearLastDay: 29 },
  { year: 1974, ipchun: "1974-02-04T14:00", seol: "1974-01-23", prevYearLastDay: 29 },
  { year: 1975, ipchun: "1975-02-04T19:59", seol: "1975-02-11", prevYearLastDay: 30 },
  { year: 1976, ipchun: "1976-02-05T01:39", seol: "1976-01-31", prevYearLastDay: 30 },
  { year: 1977, ipchun: "1977-02-04T07:33", seol: "1977-02-18", prevYearLastDay: 30 },
  { year: 1978, ipchun: "1978-02-04T13:27", seol: "1978-02-07", prevYearLastDay: 29 },
  { year: 1979, ipchun: "1979-02-04T19:12", seol: "1979-01-28", prevYearLastDay: 29 },
  { year: 1980, ipchun: "1980-02-05T01:09", seol: "1980-02-16", prevYearLastDay: 29 },
  { year: 1981, ipchun: "1981-02-04T06:55", seol: "1981-02-05", prevYearLastDay: 30 },
  { year: 1982, ipchun: "1982-02-04T12:45", seol: "1982-01-25", prevYearLastDay: 30 },
  { year: 1983, ipchun: "1983-02-04T18:40", seol: "1983-02-13", prevYearLastDay: 30 },
  { year: 1984, ipchun: "1984-02-05T00:19", seol: "1984-02-02", prevYearLastDay: 30 },
  { year: 1985, ipchun: "1985-02-04T06:12", seol: "1985-02-20", prevYearLastDay: 30 },
  { year: 1986, ipchun: "1986-02-04T12:08", seol: "1986-02-09", prevYearLastDay: 30 },
  { year: 1987, ipchun: "1987-02-04T17:52", seol: "1987-01-29", prevYearLastDay: 29 },
  { year: 1988, ipchun: "1988-02-04T23:43", seol: "1988-02-18", prevYearLastDay: 30 },
  { year: 1989, ipchun: "1989-02-04T05:27", seol: "1989-02-06", prevYearLastDay: 29 },
  { year: 1990, ipchun: "1990-02-04T11:14", seol: "1990-01-27", prevYearLastDay: 30 },
  { year: 1991, ipchun: "1991-02-04T17:08", seol: "1991-02-15", prevYearLastDay: 30 },
  { year: 1992, ipchun: "1992-02-04T22:48", seol: "1992-02-04", prevYearLastDay: 30 },
  { year: 1993, ipchun: "1993-02-04T04:37", seol: "1993-01-23", prevYearLastDay: 30 },
  { year: 1994, ipchun: "1994-02-04T10:31", seol: "1994-02-10", prevYearLastDay: 29 },
  { year: 1995, ipchun: "1995-02-04T16:13", seol: "1995-01-31", prevYearLastDay: 30 },
  { year: 1996, ipchun: "1996-02-04T22:08", seol: "1996-02-19", prevYearLastDay: 30 },
  { year: 1997, ipchun: "1997-02-04T04:02", seol: "1997-02-08", prevYearLastDay: 30 },
  { year: 1998, ipchun: "1998-02-04T09:57", seol: "1998-01-28", prevYearLastDay: 29 },
  { year: 1999, ipchun: "1999-02-04T15:57", seol: "1999-02-16", prevYearLastDay: 29 },
  { year: 2000, ipchun: "2000-02-04T21:40", seol: "2000-02-05", prevYearLastDay: 29 },
  { year: 2001, ipchun: "2001-02-04T03:29", seol: "2001-01-24", prevYearLastDay: 29 },
  { year: 2002, ipchun: "2002-02-04T09:24", seol: "2002-02-12", prevYearLastDay: 30 },
  { year: 2003, ipchun: "2003-02-04T15:05", seol: "2003-02-01", prevYearLastDay: 29 },
  { year: 2004, ipchun: "2004-02-04T20:56", seol: "2004-01-22", prevYearLastDay: 30 },
  { year: 2005, ipchun: "2005-02-04T02:43", seol: "2005-02-09", prevYearLastDay: 30 },
  { year: 2006, ipchun: "2006-02-04T08:27", seol: "2006-01-29", prevYearLastDay: 29 },
  { year: 2007, ipchun: "2007-02-04T14:18", seol: "2007-02-18", prevYearLastDay: 30 },
  { year: 2008, ipchun: "2008-02-04T20:00", seol: "2008-02-07", prevYearLastDay: 30 },
  { year: 2009, ipchun: "2009-02-04T01:50", seol: "2009-01-26", prevYearLastDay: 30 },
  { year: 2010, ipchun: "2010-02-04T07:48", seol: "2010-02-14", prevYearLastDay: 30 },
  { year: 2011, ipchun: "2011-02-04T13:33", seol: "2011-02-03", prevYearLastDay: 30 },
  { year: 2012, ipchun: "2012-02-04T19:22", seol: "2012-01-23", prevYearLastDay: 29 },
  { year: 2013, ipchun: "2013-02-04T01:13", seol: "2013-02-10", prevYearLastDay: 29 },
  { year: 2014, ipchun: "2014-02-04T07:03", seol: "2014-01-31", prevYearLastDay: 30 },
  { year: 2015, ipchun: "2015-02-04T12:58", seol: "2015-02-19", prevYearLastDay: 30 },
  { year: 2016, ipchun: "2016-02-04T18:46", seol: "2016-02-08", prevYearLastDay: 29 },
  { year: 2017, ipchun: "2017-02-04T00:34", seol: "2017-01-28", prevYearLastDay: 30 },
  { year: 2018, ipchun: "2018-02-04T06:28", seol: "2018-02-16", prevYearLastDay: 30 },
  { year: 2019, ipchun: "2019-02-04T12:14", seol: "2019-02-05", prevYearLastDay: 30 },
  { year: 2020, ipchun: "2020-02-04T18:03", seol: "2020-01-25", prevYearLastDay: 30 },
  { year: 2021, ipchun: "2021-02-03T23:59", seol: "2021-02-12", prevYearLastDay: 30 },
  { year: 2022, ipchun: "2022-02-04T05:51", seol: "2022-02-01", prevYearLastDay: 29 },
  { year: 2023, ipchun: "2023-02-04T11:43", seol: "2023-01-22", prevYearLastDay: 30 },
  { year: 2024, ipchun: "2024-02-04T17:27", seol: "2024-02-10", prevYearLastDay: 30 },
  { year: 2025, ipchun: "2025-02-03T23:10", seol: "2025-01-29", prevYearLastDay: 29 },
  { year: 2026, ipchun: "2026-02-04T05:02", seol: "2026-02-17", prevYearLastDay: 29 },
  { year: 2027, ipchun: "2027-02-04T10:46", seol: "2027-02-07", prevYearLastDay: 30 },
];
