/**
 * 태국 점성술 기준 데이터.
 *
 * 태국은 수요일을 낮과 밤으로 나눠 여덟 요일로 본다. 밤 수요일은 라후가
 * 지배한다고 보아 별도 요일처럼 다룬다.
 */

export type ThaiDayKey =
  | "sun" | "mon" | "tue" | "wed" | "wedNight" | "thu" | "fri" | "sat";

/** 행성이 가진 성질. 판정 축 매핑이 이 수치를 읽는다. */
export interface PlanetTraits {
  /** 밖으로 뻗는 힘. 양수는 발산, 음수는 축적. */
  outward: number;
  /** 먼저 움직이는 힘. 양수는 선제, 음수는 대응. */
  initiative: number;
  /** 변화를 즐기는 정도. 양수는 이동, 음수는 정착. */
  mobility: number;
  /** 감정을 드러내는 정도. 양수는 직설, 음수는 내재. */
  expressive: number;
  /** 버티는 힘. 압박 내성 축이 본다. */
  endurance: number;
}

export interface ThaiDay {
  key: ThaiDayKey;
  ko: string;
  planet: string;
  planetKo: string;
  color: string;
  colorHex: string;
  avoidColor: string;
  direction: string;
  luckyNumber: number;
  keyword: string;
  traits: PlanetTraits;
}

export const THAI_DAYS: Record<ThaiDayKey, ThaiDay> = {
  sun: {
    key: "sun", ko: "일요일", planet: "Sun", planetKo: "태양",
    color: "빨강", colorHex: "#C8102E", avoidColor: "파랑",
    direction: "북동", luckyNumber: 6, keyword: "존재감",
    traits: { outward: 2, initiative: 2, mobility: 0, expressive: 2, endurance: 1 },
  },
  mon: {
    key: "mon", ko: "월요일", planet: "Moon", planetKo: "달",
    color: "노랑", colorHex: "#E8B93B", avoidColor: "빨강",
    direction: "동", luckyNumber: 15, keyword: "촉",
    traits: { outward: -1, initiative: -1, mobility: 1, expressive: -1, endurance: 0 },
  },
  tue: {
    key: "tue", ko: "화요일", planet: "Mars", planetKo: "화성",
    color: "분홍", colorHex: "#E8618C", avoidColor: "노랑",
    direction: "북서", luckyNumber: 8, keyword: "추진력",
    traits: { outward: 2, initiative: 2, mobility: 1, expressive: 2, endurance: 1 },
  },
  wed: {
    key: "wed", ko: "수요일(낮)", planet: "Mercury", planetKo: "수성",
    color: "초록", colorHex: "#2E9E6B", avoidColor: "분홍",
    direction: "남서", luckyNumber: 17, keyword: "말솜씨",
    traits: { outward: 1, initiative: 1, mobility: 2, expressive: 2, endurance: -1 },
  },
  wedNight: {
    key: "wedNight", ko: "수요일(밤)", planet: "Rahu", planetKo: "라후",
    color: "먹빛 초록", colorHex: "#3B4A44", avoidColor: "밝은 초록",
    direction: "정서", luckyNumber: 12, keyword: "반전",
    traits: { outward: -1, initiative: 1, mobility: 2, expressive: -2, endurance: 2 },
  },
  thu: {
    key: "thu", ko: "목요일", planet: "Jupiter", planetKo: "목성",
    color: "주황", colorHex: "#E5852B", avoidColor: "먹빛",
    direction: "정서", luckyNumber: 19, keyword: "신뢰",
    traits: { outward: 1, initiative: 0, mobility: 0, expressive: 1, endurance: 1 },
  },
  fri: {
    key: "fri", ko: "금요일", planet: "Venus", planetKo: "금성",
    color: "하늘색", colorHex: "#3C8FD1", avoidColor: "먹빛 초록",
    direction: "북", luckyNumber: 21, keyword: "매력",
    traits: { outward: 1, initiative: -1, mobility: 1, expressive: 1, endurance: -1 },
  },
  sat: {
    key: "sat", ko: "토요일", planet: "Saturn", planetKo: "토성",
    color: "보라", colorHex: "#7B54A8", avoidColor: "하늘색",
    direction: "남서", luckyNumber: 10, keyword: "버티는 힘",
    traits: { outward: -2, initiative: -2, mobility: -2, expressive: -2, endurance: 2 },
  },
};

/**
 * 타크사 배치에 쓰는 요일 순환 순서.
 *
 * 일반적인 요일 순서와 다르다. 토요일이 수요일 낮 다음에 오고, 라후가
 * 목요일과 금요일 사이에 들어간다. 이 순서로 원을 만들어 태어난 요일부터
 * 여덟 궁을 매긴다.
 */
export const TAKSA_CYCLE: ThaiDayKey[] = [
  "sun", "mon", "tue", "wed", "sat", "thu", "wedNight", "fri",
];

export type TaksaHouseKey =
  | "boriwan" | "ayu" | "deja" | "sri"
  | "mula" | "utsaha" | "montri" | "kalakini";

export interface TaksaHouse {
  key: TaksaHouseKey;
  ko: string;
  meaning: string;
}

/** 궁의 순서는 고정이다. 태어난 요일이 보리완 자리에 온다. */
export const TAKSA_HOUSES: TaksaHouse[] = [
  { key: "boriwan", ko: "보리완", meaning: "가족과 친구, 따르는 사람" },
  { key: "ayu", ko: "아유", meaning: "수명과 활력" },
  { key: "deja", ko: "데차", meaning: "권위와 명예" },
  { key: "sri", ko: "시", meaning: "재물과 매력" },
  { key: "mula", ko: "물라", meaning: "뿌리와 기반이 되는 재산" },
  { key: "utsaha", ko: "웃사하", meaning: "노력과 추진" },
  { key: "montri", ko: "몬뜨리", meaning: "후원자와 조력자" },
  { key: "kalakini", ko: "깔라끼니", meaning: "장애와 손실" },
];

/** 태국 12지. 2020년이 쥐해다. */
export const THAI_ZODIAC = [
  { ko: "쥐해", copy: "모으는 힘이 좋은 해" },
  { ko: "소해", copy: "끈기로 결과를 만드는 해" },
  { ko: "호랑이해", copy: "기세로 밀고 나가는 해" },
  { ko: "토끼해", copy: "사람 사이를 부드럽게 잇는 해" },
  { ko: "용해", copy: "판을 키우는 해" },
  { ko: "뱀해", copy: "눈치와 감이 뛰어난 해" },
  { ko: "말해", copy: "가만히 못 있는 해" },
  { ko: "양해", copy: "정 많고 오래 품는 해" },
  { ko: "원숭이해", copy: "요령이 좋은 해" },
  { ko: "닭해", copy: "부지런함이 무기인 해" },
  { ko: "개해", copy: "의리로 남는 해" },
  { ko: "돼지해", copy: "복이 늦게 크게 오는 해" },
] as const;
