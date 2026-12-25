/**
 * 토정비결 괘 셈(ADR-0072 2절 3·4·5).
 *
 * 세 수 표(태세수·월건수·일진수)의 출처. 2026-12-22 에 읽어 칸마다 견줬다.
 *   (가) 김혁제 『송정 토정비결』 전재: https://www.theqi.com/fs/kim/intro.html
 *   (나) molpass/mcp-tojeong 조견표: https://github.com/molpass/mcp-tojeong/blob/main/data/jogyeonpyo.json
 *   (다) 춘운 토정비결 조견표: https://chunun.com/entry/%ED%86%A0%EC%A0%95%EB%B9%84%EA%B2%B0-%EC%A1%B0%EA%B2%AC%ED%91%9C
 * (나)는 (다)를 참고 자료로 들어 둘이 완전히 독립은 아니다.
 *
 * 출처가 어긋난 간지 여섯. 모두 두 출처가 같은 쪽을 골랐다. 고른 값은 (가)가 따로 적은
 * 천간수와 지지수를 더한 값과도 같다.
 *   태세수 을축: (가)(나) 21, (다) 20 → 21
 *   일진수 정유: (나)(다) 16, (가) 15 → 16
 *   일진수 정미: (나)(다) 17, (가) 16 → 17
 *   일진수 무신: (나)(다) 15, (가) 13 → 15
 *   일진수 정사: (나)(다) 13, (가) 17 → 13
 *   일진수 무오: (나)(다) 12, (가) 14 → 12
 *
 * 세계일보 공개 예시(https://www.segye.com/newsView/20060927000592)는 병술년 태세수 20 만
 * 확인해 준다. 월건수·일진수가 어느 간지의 값인지 적지 않아 위 여섯을 가르지 못한다.
 */

import { dayGanji, monthGanji, yearGanji, type Ganji } from "../calendar/ganji";
import { lunarMonthDays, lunarToSolar, type LunarDate, type SolarDate } from "../calendar/lunar";
import { resolveBirth } from "./birth";

export type CalendarInput = "lunar" | "solar";

export type TojeongInput =
  | { calendar: "lunar"; birth: LunarDate; targetYear: number }
  | { calendar: "solar"; birth: SolarDate; targetYear: number };

/** `key` 는 세 수를 이은 「811」 꼴이다. */
export type GuaNumber = {
  upper: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  middle: 1 | 2 | 3 | 4 | 5 | 6;
  lower: 1 | 2 | 3;
  key: string;
};

/**
 * 괘를 낸 근거. 양력으로 넣었으면 `lunarBirth` 는 바꾼 음력 날짜다.
 *
 * `birthDay` 는 하괘를 셈한 날이다. 보려는 해에 30일이 없어 29일로 셈했으면 29 이고
 * `lunarBirth.day` 에는 30 이 그대로 남는다.
 */
export type GuaBasis = {
  koreanAge: number;
  lunarBirth: LunarDate;
  convertedFromSolar: boolean;
  taese: { ganji: Ganji; number: number };
  wolgeon: { ganji: Ganji; number: number };
  iljin: { ganji: Ganji; number: number; solarDate: SolarDate };
  birthMonthDays: 29 | 30;
  birthDay: number;
};

/** 보려는 해에 없는 달·날을 대신 쓴 기록. */
export type TojeongSubstitution =
  | { kind: "leap_month_as_regular"; month: number }
  | { kind: "missing_day_as_last_day"; month: number; from: 30; to: 29 };

export type TojeongError = "invalid_date" | "birth_after_target" | "year_out_of_range";

export type TojeongResult =
  | { ok: true; gua: GuaNumber; basis: GuaBasis; substitutions: readonly TojeongSubstitution[] }
  | { ok: false; error: TojeongError };

/** 태세수. 키는 해의 간지다. */
export const TAESE_NUMBER: Readonly<Record<string, number>> = {
  갑자: 20, 을축: 21, 병인: 17, 정묘: 16, 무진: 18, 기사: 18, 경오: 17, 신미: 20, 임신: 18, 계유: 17,
  갑술: 22, 을해: 19, 병자: 18, 정축: 19, 무인: 15, 기묘: 19, 경진: 21, 신사: 16, 임오: 15, 계미: 18,
  갑신: 21, 을유: 20, 병술: 20, 정해: 17, 무자: 16, 기축: 22, 경인: 18, 신묘: 17, 임진: 19, 계사: 14,
  갑오: 18, 을미: 21, 병신: 19, 정유: 18, 무술: 18, 기해: 20, 경자: 19, 신축: 20, 임인: 16, 계묘: 15,
  갑진: 22, 을사: 17, 병오: 16, 정미: 19, 무신: 17, 기유: 21, 경술: 21, 신해: 18, 임자: 17, 계축: 18,
  갑인: 19, 을묘: 18, 병진: 20, 정사: 15, 무오: 14, 기미: 22, 경신: 20, 신유: 19, 임술: 19, 계해: 16,
};

/** 월건수. 키는 달의 간지다. */
export const WOLGEON_NUMBER: Readonly<Record<string, number>> = {
  갑자: 18, 을축: 16, 병인: 14, 정묘: 12, 무진: 10, 기사: 13, 경오: 17, 신미: 15, 임신: 13, 계유: 11,
  갑술: 14, 을해: 12, 병자: 16, 정축: 14, 무인: 12, 기묘: 15, 경진: 13, 신사: 11, 임오: 15, 계미: 13,
  갑신: 16, 을유: 14, 병술: 12, 정해: 10, 무자: 14, 기축: 17, 경인: 15, 신묘: 13, 임진: 11, 계사: 9,
  갑오: 18, 을미: 16, 병신: 14, 정유: 12, 무술: 10, 기해: 13, 경자: 17, 신축: 15, 임인: 13, 계묘: 11,
  갑진: 14, 을사: 12, 병오: 16, 정미: 14, 무신: 12, 기유: 15, 경술: 13, 신해: 11, 임자: 15, 계축: 13,
  갑인: 16, 을묘: 14, 병진: 12, 정사: 10, 무오: 14, 기미: 17, 경신: 15, 신유: 13, 임술: 11, 계해: 9,
};

/** 일진수. 키는 날의 간지다. */
export const ILJIN_NUMBER: Readonly<Record<string, number>> = {
  갑자: 18, 을축: 19, 병인: 15, 정묘: 14, 무진: 16, 기사: 16, 경오: 15, 신미: 18, 임신: 16, 계유: 15,
  갑술: 20, 을해: 17, 병자: 16, 정축: 17, 무인: 13, 기묘: 17, 경진: 19, 신사: 14, 임오: 13, 계미: 16,
  갑신: 19, 을유: 18, 병술: 18, 정해: 15, 무자: 14, 기축: 20, 경인: 16, 신묘: 15, 임진: 17, 계사: 12,
  갑오: 16, 을미: 19, 병신: 17, 정유: 16, 무술: 16, 기해: 18, 경자: 17, 신축: 18, 임인: 14, 계묘: 13,
  갑진: 20, 을사: 15, 병오: 14, 정미: 17, 무신: 15, 기유: 19, 경술: 19, 신해: 16, 임자: 15, 계축: 16,
  갑인: 17, 을묘: 16, 병진: 18, 정사: 13, 무오: 12, 기미: 20, 경신: 18, 신유: 17, 임술: 17, 계해: 14,
};

/**
 * 두 출처가 (가)와 갈린 일진수 다섯의 (가) 쪽 값이다. 셈에는 쓰지 않고 조견표에서 다른 책의 수로만 보인다.
 * 출처: 김혁제 『송정 토정비결』 전재 https://www.theqi.com/fs/kim/intro.html (2026-12-22 에 읽음)
 */
export const ILJIN_NUMBER_OTHER_BOOK: Readonly<Record<string, number>> = {
  정유: 15, 정미: 16, 무신: 13, 정사: 17, 무오: 14,
};

/** 괘 키 144개. 「111」 부터 「863」 까지 차례로 든다. */
export const ALL_GUA_KEYS: readonly string[] = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((upper) =>
  [1, 2, 3, 4, 5, 6].flatMap((middle) => [1, 2, 3].map((lower) => `${upper}${middle}${lower}`)),
);

/** 나머지가 0 이면 나누는 수를 쓴다. */
export const guaRemainder = (sum: number, divisor: number) => sum % divisor || divisor;

/**
 * 출생일과 보려는 해로 괘를 낸다. 던지지 않는다.
 *
 * 생월 날수·월건·일진은 모두 보려는 해의 달력에서 읽는다. 윤달 출생은 같은 번호의
 * 평달로 셈하고, 그 달에 30일이 없으면 29일로 셈한다. 둘 다 `substitutions` 에 남긴다.
 */
export function computeTojeongGua(input: TojeongInput): TojeongResult {
  const { targetYear } = input;
  const resolved = resolveBirth(input, targetYear);
  if (!resolved.ok) return resolved;

  const { lunar } = resolved;
  const { month } = lunar;
  const substitutions: TojeongSubstitution[] = [];
  if (lunar.leap) substitutions.push({ kind: "leap_month_as_regular", month });

  // 지원하는 해에는 평달 열둘이 모두 있어 두 값이 null 이 되지 않는다.
  const birthMonthDays = lunarMonthDays(targetYear, month, false)!;
  let birthDay = lunar.day;
  if (birthDay > birthMonthDays) {
    substitutions.push({ kind: "missing_day_as_last_day", month, from: 30, to: 29 });
    birthDay = birthMonthDays;
  }
  const solarDate = lunarToSolar({ year: targetYear, month, day: birthDay, leap: false })!;

  const koreanAge = targetYear - lunar.year + 1;
  const taeseGanji = yearGanji(targetYear);
  const wolgeonGanji = monthGanji(targetYear, month);
  const iljinGanji = dayGanji(solarDate);
  const taese = { ganji: taeseGanji, number: TAESE_NUMBER[taeseGanji.label]! };
  const wolgeon = { ganji: wolgeonGanji, number: WOLGEON_NUMBER[wolgeonGanji.label]! };
  const iljin = { ganji: iljinGanji, number: ILJIN_NUMBER[iljinGanji.label]!, solarDate };

  const upper = guaRemainder(koreanAge + taese.number, 8) as GuaNumber["upper"];
  const middle = guaRemainder(birthMonthDays + wolgeon.number, 6) as GuaNumber["middle"];
  const lower = guaRemainder(birthDay + iljin.number, 3) as GuaNumber["lower"];

  return {
    ok: true,
    gua: { upper, middle, lower, key: `${upper}${middle}${lower}` },
    basis: {
      koreanAge,
      lunarBirth: lunar,
      convertedFromSolar: input.calendar === "solar",
      taese,
      wolgeon,
      iljin,
      birthMonthDays,
      birthDay,
    },
    substitutions,
  };
}
