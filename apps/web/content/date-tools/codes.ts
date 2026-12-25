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

/** 주소 조각과 공유 주소, 그림 파일 이름에 쓰는 일간 코드다. 유형 소개가 쓰는 코드와 같다. */
export const STEM_IDS = ["gap", "eul", "byeong", "jeong", "mu", "gi", "gyeong", "sin", "im", "gye"] as const;
export type StemId = (typeof STEM_IDS)[number];

export function stemIdOf(stem: Stem): StemId {
  return STEM_IDS[STEMS.indexOf(stem)] ?? "gap";
}

export function stemOfId(id: string): Stem | null {
  return STEMS[(STEM_IDS as readonly string[]).indexOf(id)] ?? null;
}

/** 간지 스물두 글자의 한자다. 활자에 새기는 글자라 화면 언어와 무관하게 같다. */
export const STEM_GLYPHS = "\u7532\u4e59\u4e19\u4e01\u620a\u5df1\u5e9a\u8f9b\u58ec\u7678";
export const BRANCH_GLYPHS = "\u5b50\u4e11\u5bc5\u536f\u8fb0\u5df3\u5348\u672a\u7533\u9149\u620c\u4ea5";
