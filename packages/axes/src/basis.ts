/**
 * 판정 근거.
 *
 * 근거는 문장이 아니라 값으로 담는다. 문장은 화면 언어에 맞게 서술
 * 레이어(@crossfate/narrate 의 renderBasis)가 짓는다. 여기에 한국어 문장을
 * 박아 두면 다른 언어에서 근거를 보여 줄 수 없다.
 *
 * 십신·요일·궁·별자리 같은 이름도 코드 값(엔진이 쓰는 값)으로 담는다.
 * 표시 이름은 언어별 사전에 있다.
 */

import type { TaksaHouseKey, TenGod, ThaiDayKey } from "@crossfate/engines";

/** 십신이나 십신 묶음(식상·비겁·인성·관성·재성) 여럿과 그 개수. */
export interface BasisTerm {
  gods: string[];
  n: number;
}

/** 서양 점성술의 태양·달·상승 가운데 하나와 그 별자리 번호. */
export interface BasisBody {
  body: "sun" | "moon" | "asc";
  sign: number;
}

export type Basis =
  // 사주
  | { key: "saju.list"; items: BasisTerm[] }
  | { key: "saju.vs"; left: BasisTerm[]; right: BasisTerm[] }
  | { key: "saju.wealthPosition"; early: number; late: number }
  | { key: "saju.pillarPosition"; early: number; late: number }
  | { key: "saju.luckNow"; age: number; luck: TenGod; year: TenGod }
  | { key: "saju.yearPillar"; year: number; stem: string; branch: string; god: TenGod }
  | { key: "saju.yearGod"; god: TenGod }
  // 태국 점성술
  | { key: "thai.born"; day: ThaiDayKey }
  | { key: "thai.planetKeyword"; day: ThaiDayKey }
  | { key: "thai.planet"; day: ThaiDayKey }
  | { key: "thai.house"; house: TaksaHouseKey; day: ThaiDayKey }
  | {
      key: "thai.twoHouses";
      a: { house: TaksaHouseKey; day: ThaiDayKey };
      b: { house: TaksaHouseKey; day: ThaiDayKey };
    }
  // 서양 점성술
  | { key: "western.elements"; parts: BasisBody[] }
  | { key: "western.modes"; parts: BasisBody[] }
  | { key: "western.asc"; sign: number }
  | { key: "western.noAsc"; sun: number }
  // 수비학
  | { key: "numerology.blend"; life: number; gift: number }
  | { key: "numerology.life"; life: number; master: boolean }
  | { key: "numerology.personalYear"; year: number | null; n: number }
  // 궁합: 두 사람의 축별 점수
  | { key: "match.pairs"; pairs: Array<{ axis: string; a: number; b: number }> };
