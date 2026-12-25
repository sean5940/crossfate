/** 엔진이 내는 사주 값의 목록과 오행이다. 엔진을 부르지 않아 첫 묶음에 들어가도 가볍다. */
import type { DailyIljin } from "@crossfate/engines/date-tools";

export type Stem = DailyIljin["dayMaster"];
export type Branch = DailyIljin["iljin"]["branch"];
export type TenGod = DailyIljin["relation"];
export type SajuElement = "목" | "화" | "토" | "금" | "수";

export const STEMS: readonly Stem[] = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
export const BRANCHES: readonly Branch[] = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
export const ELEMENTS: readonly SajuElement[] = ["목", "화", "토", "금", "수"];
export const TEN_GODS: readonly TenGod[] = [
  "비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인",
];

export const STEM_ELEMENT: Readonly<Record<Stem, SajuElement>> = {
  갑: "목", 을: "목", 병: "화", 정: "화", 무: "토", 기: "토", 경: "금", 신: "금", 임: "수", 계: "수",
};

export const BRANCH_ELEMENT: Readonly<Record<Branch, SajuElement>> = {
  인: "목", 묘: "목", 사: "화", 오: "화", 진: "토", 술: "토", 축: "토", 미: "토", 신: "금", 유: "금", 해: "수", 자: "수",
};
