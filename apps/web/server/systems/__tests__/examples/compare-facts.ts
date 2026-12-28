/** 비교 여섯 쪽이 글에 적는 셈이다. 다섯 언어가 같은 값을 쓴다. `compare-facts.test.ts` 가 엔진으로 다시 센다. */
import type { ComparePair } from "./compare-person";

/** 1970~2009년의 모든 날이다. 서울에서 태어난 것으로 놓고 시각은 하루마다 7시간 11분씩 옮겨 넣는다. */
export const AGREEMENT_DAYS = 14_610;
/** 그 생일들에서 두 방식이 모두 한쪽을 고른 물음 가운데 같은 쪽을 고른 비율(%)이다. */
export const AGREEMENT: Readonly<Record<ComparePair, number>> = {
  "saju-vs-thai": 49.8,
  "saju-vs-western": 49.9,
  "thai-vs-western": 52.0,
  "saju-vs-numerology": 52.9,
  "thai-vs-numerology": 51.5,
  "western-vs-numerology": 53.3,
};

/** 두 방식이 서로 상관없이 답해도 같은 쪽이 나올 비율(%)이다. 물음마다 답이 쏠린 정도로 셈한다. 위의 비율과 거의 같다. */
export const BY_CHANCE: Readonly<Record<ComparePair, number>> = {
  "saju-vs-thai": 49.7,
  "saju-vs-western": 50.2,
  "thai-vs-western": 51.8,
  "saju-vs-numerology": 52.4,
  "thai-vs-numerology": 51.6,
  "western-vs-numerology": 53.3,
};

/** 1998년 2월 10일 하루에 태어난 사람의 갈래다. 사주는 여덟 글자, 태국 점성술은 요일, 수비학은 생명수를 센다. */
export const ONE_DAY = { saju: 14, thai: 2, numerology: 1 } as const;
/** 그다음 날인 수요일은 태국 점성술에서 새벽(화요일), 낮, 밤으로 갈린다. */
export const WEDNESDAY_THAI = 3;
/** 일주일 168시간 가운데 달력의 요일과 태국 점성술의 요일이 다른 시간이다. */
export const THAI_SHIFTED_HOURS = 48;
/** 생명수로 나올 수 있는 수다. 1970~2009년 생일에서 모두 나온다. */
export const LIFE_PATHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33] as const;
/** 하루 사이에 달의 별자리가 바뀌는 날의 비율(%)이다. 1990~1999년 서울에서 셌다. */
export const MOON_CHANGES = 44;
