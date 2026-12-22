/**
 * 신년 화면 인수 시험의 입력 표본과 손으로 셈한 띠 값.
 *
 * 옮긴 날짜: 2026-12-22
 *
 * 한국 설의 출처는 한국천문연구원 음양력 자료 「양력 2027년 2월 달력정보」다.
 * - https://astro.kasi.re.kr/life/pageView/5?search_year=2027&search_month=02
 * - 음력 2027년 1월 1일은 양력 2027년 2월 7일(일요일)이다.
 *
 * 중국 설은 합삭 시각으로 셈했다. 2027년 2월 합삭은 세계시 2월 6일 15시 56분 무렵이다.
 * 중국 표준시(UTC+8)로는 2월 6일 23시대라 중국 설은 2월 6일이다.
 * 한국 표준시(UTC+9)로는 2월 7일 0시대라 한국 설은 2월 7일이다.
 *
 * 띠와 삼재는 손으로 셈했다. 제품 코드의 상수나 함수로 만들지 않는다.
 * - 띠 지지는 (해 - 4) 를 12 로 나눈 나머지다. 자가 0, 해가 11 이다.
 * - 2027년은 미년이다. 해묘미 삼합 띠(토끼 3·양 7·돼지 11)가 날삼재고 나머지는 삼재가 아니다.
 */

export type Locale = "ko" | "en";
export const LOCALES: readonly Locale[] = ["ko", "en"];

export type FormInput =
  | { mode: "date"; calendar: "solar" | "lunar"; year: string; month: string; day: string; leap: boolean }
  | { mode: "year"; year: string };

export interface Sample {
  readonly name: string;
  readonly input: FormInput;
  /** 입춘 기준 띠의 지지. */
  readonly ipchun: number;
  /** 설 기준 띠의 지지. */
  readonly seol: number;
}

const solar = (name: string, year: number, month: number, day: number, ipchun: number, seol = ipchun): Sample => ({
  name,
  input: { mode: "date", calendar: "solar", year: String(year), month: String(month), day: String(day), leap: false },
  ipchun,
  seol,
});

const lunar = (name: string, year: number, month: number, day: number, leap: boolean, branch: number): Sample => ({
  name,
  input: { mode: "date", calendar: "lunar", year: String(year), month: String(month), day: String(day), leap },
  ipchun: branch,
  seol: branch,
});

const yearOnly = (year: number, branch: number): Sample => ({
  name: `Y-${year}`,
  input: { mode: "year", year: String(year) },
  ipchun: branch,
  seol: branch,
});

/** 1984-04-15 은 입춘과 설을 모두 지난 쥐띠다. */
export const S_SOLAR = solar("S-solar", 1984, 4, 15, 0);
export const S_LUNAR = lunar("S-lunar", 1984, 3, 15, false, 0);
/** 2020년 윤4월 10일은 양력 6월 1일이다. */
export const S_LEAP = lunar("S-leap", 2020, 4, 10, true, 0);
/** 1990년 설은 1월 27일, 입춘은 2월 4일이다. 그 사이에 태어나 입춘으로는 뱀, 설로는 말이다. */
export const S_BEFORE_IPCHUN = solar("S-before-ipchun", 1990, 2, 3, 5, 6);
export const S_IPCHUN_DAY = solar("S-ipchun-day", 1990, 2, 4, 6);
export const S_AFTER_IPCHUN = solar("S-after-ipchun", 1990, 2, 5, 6);
export const S_RABBIT = solar("S-rabbit", 1987, 6, 1, 3);
export const S_GOAT = solar("S-goat", 1991, 6, 1, 7);
export const S_PIG = solar("S-pig", 1983, 6, 1, 11);
export const Y_1984 = yearOnly(1984, 0);
export const Y_1987 = yearOnly(1987, 3);
export const Y_1991 = yearOnly(1991, 7);
export const Y_1983 = yearOnly(1983, 11);
export const Y_1940 = yearOnly(1940, 4);
export const Y_2027 = yearOnly(2027, 7);

export const SAMPLES: readonly Sample[] = [
  S_SOLAR, S_LUNAR, S_LEAP, S_BEFORE_IPCHUN, S_IPCHUN_DAY, S_AFTER_IPCHUN, S_RABBIT, S_GOAT, S_PIG,
  Y_1984, Y_1987, Y_1991, Y_1983, Y_1940, Y_2027,
];

export interface DdiRow {
  readonly branch: number;
  readonly slug: string;
  readonly ko: string;
  /** 영어 이름. 뒤에 한국어 발음을 붙인 꼴로 화면에 나온다(`Rat (Jwi)`). */
  readonly en: string;
  /** 지지 한자. */
  readonly hanja: string;
  /** 키트 그림 이름. 양띠만 slug(`goat`)와 그림 이름(`zodiac-sheep`)이 다르다. */
  readonly kit: string;
}

/** 자부터 해까지 띠 이름·주소 이름·키트 그림의 짝이다. 화면 명세와 키트 목록에서 옮겨 적었다. */
export const DDI: readonly DdiRow[] = [
  { branch: 0, slug: "rat", ko: "쥐", en: "Rat", hanja: "\u5b50", kit: "zodiac-rat" },
  { branch: 1, slug: "ox", ko: "소", en: "Ox", hanja: "\u4e11", kit: "zodiac-ox" },
  { branch: 2, slug: "tiger", ko: "호랑이", en: "Tiger", hanja: "\u5bc5", kit: "zodiac-tiger" },
  { branch: 3, slug: "rabbit", ko: "토끼", en: "Rabbit", hanja: "\u536f", kit: "zodiac-rabbit" },
  { branch: 4, slug: "dragon", ko: "용", en: "Dragon", hanja: "\u8fb0", kit: "zodiac-dragon" },
  { branch: 5, slug: "snake", ko: "뱀", en: "Snake", hanja: "\u5df3", kit: "zodiac-snake" },
  { branch: 6, slug: "horse", ko: "말", en: "Horse", hanja: "\u5348", kit: "zodiac-horse" },
  { branch: 7, slug: "goat", ko: "양", en: "Goat", hanja: "\u672a", kit: "zodiac-sheep" },
  { branch: 8, slug: "monkey", ko: "원숭이", en: "Monkey", hanja: "\u7533", kit: "zodiac-monkey" },
  { branch: 9, slug: "rooster", ko: "닭", en: "Rooster", hanja: "\u9149", kit: "zodiac-rooster" },
  { branch: 10, slug: "dog", ko: "개", en: "Dog", hanja: "\u620c", kit: "zodiac-dog" },
  { branch: 11, slug: "pig", ko: "돼지", en: "Pig", hanja: "\u4ea5", kit: "zodiac-pig" },
];

export const HEAD_KIT = "zodiac-sheep";
export const BOOK_KIT = "book-tojeong";

/** 2027년 날삼재 띠. */
export const NAL_BRANCHES: readonly number[] = [3, 7, 11];

export function ddiRow(branch: number): DdiRow {
  const row = DDI[branch];
  if (row === undefined) throw new Error(`띠 지지가 0~11 밖이다: ${branch}`);
  return row;
}

export const stageOf = (branch: number): "nal" | "none" => (NAL_BRANCHES.includes(branch) ? "nal" : "none");

/** 띠 공개 쪽이 보여 줄 출생 해다. 1950~2027년 가운데 (해 - 4) 를 12 로 나눈 나머지가 그 띠인 해를 오름차순으로 센다. */
export function publicBirthYears(branch: number): number[] {
  return Array.from({ length: 2027 - 1950 + 1 }, (_, at) => 1950 + at).filter((year) => (year - 4) % 12 === branch);
}

/** 화면 문구. 화면 명세 3절에서 글자 그대로 옮겼다. */
export const COPY = {
  ko: {
    entry: "2027 신년 운세 보기",
    headAlt: "받침 위에 선 점토 양, 2027 양의 해",
    bookAlt: "노란 표지를 붉은 실로 엮은 토정비결 옛 책",
    bySame: "입춘·설 기준",
    byIpchun: "입춘 기준",
    bySeol: "설 기준",
    chipNone: "삼재 아님",
    chipNal: "날삼재",
    share: "카카오톡으로 결과 보내기",
    shareCopy: "결과 주소 복사하기",
    copied: "주소를 복사했어요",
    addDate: "생년월일을 넣으면 토정비결로 한 해 총평과 열두 달도 볼 수 있어요.",
    waiting: "운세를 펼치고 있어요",
    errorTitle: "결과를 펼치지 못했어요",
    offline: "연결되면 다시 시도해 주세요. 넣은 생년월일은 이 기기에만 남아 있어요.",
    ogTitle: "2027 신년 운세",
    brand: "교차운세",
  },
  en: {
    entry: "See your 2027 New Year fortune",
    headAlt: "A clay goat standing on a round base, for the 2027 Year of the Goat",
    bookAlt: "An old Tojeong Bigyeol book with a yellow cover bound in red thread",
    bySame: "By Ipchun and Seollal",
    byIpchun: "By Ipchun (start of spring)",
    bySeol: "By Seollal",
    chipNone: "Not a samjae year",
    chipNal: "Nal-samjae (outgoing samjae)",
    share: "Send on KakaoTalk",
    shareCopy: "Copy result link",
    copied: "Link copied",
    addDate: "Add your full birth date to see the Tojeong Bigyeol overview and all twelve months.",
    waiting: "Unfolding your fortune",
    errorTitle: "We couldn't open this result",
    offline: "Please try again once you're connected.",
    ogTitle: "2027 New Year Fortune",
    brand: "Crossfate",
  },
} as const;

/** 해만 넣은 한국어 결과에만 있는 안내다. 영어 명세에는 짝 문구가 없다. */
export const KO_YEAR_ONLY_DDI_NOTE = "1~2월 초에 태어났다면 앞 해 띠일 수 있어요.";

export const EN_TOJEONG_INTRO = "Tojeong Bigyeol is a Korean New Year fortune tradition";
export const EN_SAMJAE_INTRO = "Samjae is a Korean folk belief about three unlucky years.";
export const EN_SEOLLAL_DATES = "Korean Seollal falls on February 7, 2027. Chinese New Year falls on February 6, 2027.";
export const EN_DISCLAIMER = "For entertainment and reference only. Make important decisions on your own.";

export type FieldError = "empty" | "invalid_date" | "birth_after_target" | "year_out_of_range";
export type Field = "year" | "month" | "day";

export const ERROR_COPY: Readonly<Record<Locale, Readonly<Record<FieldError, string>>>> = {
  ko: {
    empty: "태어난 해를 넣어 주세요.",
    invalid_date: "이 달에는 그런 날이 없어요. 날짜를 다시 확인해 주세요.",
    birth_after_target: "2027년까지 태어난 분만 볼 수 있어요.",
    year_out_of_range: "1940년부터 2027년 사이의 해만 볼 수 있어요.",
  },
  en: {
    empty: "Please enter your birth year.",
    invalid_date: "That date doesn't exist in this month. Please check the date.",
    birth_after_target: "Only birth years up to 2027 are supported.",
    year_out_of_range: "Only years from 1940 to 2027 are supported.",
  },
};

export interface InvalidInput {
  readonly name: string;
  readonly input: FormInput;
  readonly field: Field;
  readonly error: FieldError;
}

const badDate = (calendar: "solar" | "lunar", year: string, month: string, day: string): FormInput => ({
  mode: "date", calendar, year, month, day, leap: false,
});

export const INVALID_INPUTS: readonly InvalidInput[] = [
  { name: "해만 모드의 빈 칸", input: { mode: "year", year: "" }, field: "year", error: "empty" },
  { name: "날짜 모드의 빈 칸", input: badDate("solar", "", "", ""), field: "year", error: "empty" },
  { name: "양력 2026년 2월 30일", input: badDate("solar", "2026", "2", "30"), field: "day", error: "invalid_date" },
  { name: "음력 2000년 13월 1일", input: badDate("lunar", "2000", "13", "1"), field: "month", error: "invalid_date" },
  { name: "해만 2028년", input: { mode: "year", year: "2028" }, field: "year", error: "birth_after_target" },
  { name: "양력 2028년 1월 1일", input: badDate("solar", "2028", "1", "1"), field: "year", error: "birth_after_target" },
  { name: "해만 1939년", input: { mode: "year", year: "1939" }, field: "year", error: "year_out_of_range" },
];
