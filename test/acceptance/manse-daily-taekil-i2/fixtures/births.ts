/**
 * 기준 표본 여섯과 손으로 적은 지지 십신 표다(PRD 2절, 테스트 계획 1절).
 * 표본은 시각 없음·성별 없음·출생지 없음을 하나 이상씩 담고, 네 기둥 지지에 자·사·오·해가 모두 든다.
 * 지지 십신 표는 엔진 값을 옮긴 것이 아니다. 화면과 엔진이 함께 틀려도 드러나게 하는 셋째 기준이다.
 */
import type { TenGod } from "../../../../packages/engines/src/index";
import type { Pillar } from "../../../../packages/engines/src/saju/ganzhi";
import { BIRTH_PLACE_VALUES } from "../../../../apps/web/test-support/manse-daily-taekil-i2";

export interface BirthSample {
  name: string;
  year: string;
  month: string;
  day: string;
  /** 시간 칸에 넣는 네 자리 `HHmm` 이다. 모르면 빈 문자열이다. */
  time: string;
  gender: "" | "female" | "male";
  /** 출생지 칸에서 찾는 이름이다. */
  place: "" | "서울" | "부산";
}

export const B1: BirthSample = { name: "B1", year: "1965", month: "3", day: "21", time: "1400", gender: "female", place: "서울" };
export const B2: BirthSample = { name: "B2", year: "1990", month: "6", day: "15", time: "", gender: "male", place: "서울" };
export const B3: BirthSample = { name: "B3", year: "1996", month: "10", day: "5", time: "0900", gender: "", place: "서울" };
export const B4: BirthSample = { name: "B4", year: "1995", month: "8", day: "20", time: "2200", gender: "female", place: "" };
export const B5: BirthSample = { name: "B5", year: "1989", month: "5", day: "20", time: "", gender: "", place: "" };
export const B6: BirthSample = { name: "B6", year: "1984", month: "12", day: "10", time: "1130", gender: "male", place: "부산" };

export const BIRTHS: readonly BirthSample[] = [B1, B2, B3, B4, B5, B6];

/** `toBirthInput` 이 받는 꼴이다. */
export function draftOf(birth: BirthSample) {
  const place = { "": "", 서울: BIRTH_PLACE_VALUES.seoul, 부산: BIRTH_PLACE_VALUES.busan }[birth.place];
  return { year: birth.year, month: birth.month, day: birth.day, time: birth.time, gender: birth.gender, place };
}

type Stem = Pillar["stem"];
type Branch = Pillar["branch"];

/** 지지마다 지장간의 정기다. */
const MAIN_HIDDEN_STEM: Readonly<Record<Branch, Stem>> = {
  자: "계",
  축: "기",
  인: "갑",
  묘: "을",
  진: "무",
  사: "병",
  오: "정",
  미: "기",
  신: "경",
  유: "신",
  술: "무",
  해: "임",
};

/** 천간의 오행과 음양이다. 오행은 목·화·토·금·수를 0~4 로 적는다. */
const STEM_NATURE: Readonly<Record<Stem, { element: number; yang: boolean }>> = {
  갑: { element: 0, yang: true },
  을: { element: 0, yang: false },
  병: { element: 1, yang: true },
  정: { element: 1, yang: false },
  무: { element: 2, yang: true },
  기: { element: 2, yang: false },
  경: { element: 3, yang: true },
  신: { element: 3, yang: false },
  임: { element: 4, yang: true },
  계: { element: 4, yang: false },
};

/** 일간에서 상생 차례로 몇 칸 떨어졌는지에 따른 십신이다. 앞이 음양이 같을 때, 뒤가 다를 때다. */
const TEN_GOD_BY_DISTANCE: readonly (readonly [same: TenGod, other: TenGod])[] = [
  ["비견", "겁재"],
  ["식신", "상관"],
  ["편재", "정재"],
  ["편관", "정관"],
  ["편인", "정인"],
];

/** 지지의 정기로 정한 십신이다. */
export function branchTenGodByHand(dayMaster: Stem, branch: Branch): TenGod {
  const me = STEM_NATURE[dayMaster];
  const other = STEM_NATURE[MAIN_HIDDEN_STEM[branch]];
  const pair = TEN_GOD_BY_DISTANCE[(other.element - me.element + 5) % 5];
  if (pair === undefined) throw new Error(`십신 표에 없는 짝이다: ${dayMaster} ${branch}`);
  return me.yang === other.yang ? pair[0] : pair[1];
}
