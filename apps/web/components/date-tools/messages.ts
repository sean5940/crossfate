// 만세력·오늘의 일진·택일 화면의 글과 요소 Key. 규칙 글·참고용 글·하루 글·까닭 글은 엔진이 낸다.
import type { TaekilPurpose } from "@crossfate/engines/date-tools";

import type { BirthDraftError, DateToolBirthDraft } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";

const SCREEN_NO: Readonly<Record<DateTool, string>> = { manse: "01", iljin: "02", taekil: "03" };

export function dateToolKey(tool: DateTool, name: string): string {
  return `ux.manse_daily_taekil_i2.${SCREEN_NO[tool]}.${name}`;
}

export const BIRTH_ERROR_TEXT: Readonly<Record<BirthDraftError, string>> = {
  empty: "생년월일을 넣어 주세요.",
  invalid_date: "이 달에는 그런 날이 없어요. 날짜를 다시 확인해 주세요.",
  future: "생년월일이 오늘보다 뒤예요. 태어난 날짜를 다시 확인해 주세요.",
  out_of_range: "이 해는 아직 계산할 수 없어요. 태어난 해를 다시 확인해 주세요.",
};

export const WAITING_TEXT: Readonly<Record<DateTool, string>> = {
  manse: "네 기둥을 세우고 있어요",
  iljin: "오늘의 일진을 찾고 있어요",
  taekil: "맞는 날을 고르고 있어요",
};

export const FAIL_TITLE: Readonly<Record<DateTool, string>> = {
  manse: "네 기둥을 계산하지 못했어요",
  iljin: "오늘의 일진을 계산하지 못했어요",
  taekil: "맞는 날을 고르지 못했어요",
};

export const GENDERS = [
  { value: "female", label: "여성" },
  { value: "male", label: "남성" },
] as const;

/** `empty` 는 고른 날이 없을 때의 까닭 앞머리다. */
export const PURPOSES: readonly { value: TaekilPurpose; label: string; empty: string }[] = [
  { value: "move", label: "이사", empty: "이사는 손 없는 날이면서 내 일간과 맞는 날만 골라요." },
  { value: "marriage", label: "혼인", empty: "혼인은 내 일간과 맞는 날만 골라요." },
  { value: "opening", label: "개업", empty: "개업은 내 일간과 맞는 날만 골라요." },
  { value: "contract", label: "계약", empty: "계약은 내 일간과 맞는 날만 골라요." },
];

export function emptyReason(purpose: TaekilPurpose, month: number): string {
  const rule = PURPOSES.find(({ value }) => value === purpose)?.empty ?? "";
  const none = purpose === "move" ? "둘을 함께 채우는 날이 없어요." : "그런 날이 없어요.";
  return `${rule} ${month}월에는 ${none}`;
}

export function placeName(place: string): string {
  return place.split("|")[2] ?? "";
}

/** 넣은 값만 이은 한 줄이다. 시각은 「1400」 으로 들어와도 「14:00」 으로 읽힌다. */
export function birthSummary(draft: DateToolBirthDraft): string {
  const time = draft.time.replace(/\D/g, "");
  return [
    `${Number(draft.year)}년 ${Number(draft.month)}월 ${Number(draft.day)}일`,
    time === "" ? "" : `${time.slice(0, 2)}:${time.slice(2)}`,
    GENDERS.find(({ value }) => value === draft.gender)?.label ?? "",
    placeName(draft.place),
  ]
    .filter((part) => part !== "")
    .join(" · ");
}

export function lunarText(lunar: { month: number; day: number; leap: boolean }): string {
  return `음력 ${lunar.leap ? "윤" : ""}${lunar.month}월 ${lunar.day}일`;
}

const WEEKDAYS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];

/** `YYYY-MM-DD` 나 `YYYY-MM` 을 화면 글로 나눈다. 기기 시간대와 무관하게 읽는다. */
export function dateWords(key: string): { yearMonth: string; month: number; day: number; weekday: string } {
  const date = new Date(`${key.length === 7 ? `${key}-01` : key}T00:00:00Z`);
  const month = date.getUTCMonth() + 1;
  return {
    yearMonth: `${date.getUTCFullYear()}년 ${month}월`,
    month,
    day: date.getUTCDate(),
    weekday: WEEKDAYS[date.getUTCDay()] ?? "",
  };
}

export type Element = "목" | "화" | "토" | "금" | "수";

const ELEMENT_OF: Readonly<Record<string, Element>> = {
  갑: "목", 을: "목", 병: "화", 정: "화", 무: "토", 기: "토", 경: "금", 신: "금", 임: "수", 계: "수",
};

const BRANCH_ELEMENT_OF: Readonly<Record<string, Element>> = {
  인: "목", 묘: "목", 사: "화", 오: "화", 진: "토", 술: "토", 축: "토", 미: "토", 신: "금", 유: "금", 해: "수", 자: "수",
};

export function stemElement(stem: string): Element | "" {
  return ELEMENT_OF[stem] ?? "";
}

export function branchElement(branch: string): Element | "" {
  return BRANCH_ELEMENT_OF[branch] ?? "";
}

/** 천간과 오행을 붙인 말의 조사다. 붙는 글자가 다섯뿐이라 표로 둔다. */
const JOSA: Readonly<Record<Element, { and: string; topic: string }>> = {
  목: { and: "과", topic: "은" },
  화: { and: "와", topic: "는" },
  토: { and: "와", topic: "는" },
  금: { and: "과", topic: "은" },
  수: { and: "와", topic: "는" },
};

/** `when` 은 읽는 날을 부르는 말이다. */
export function relationLead(dayMaster: string, dayStem: string, when: "오늘" | "이날"): string {
  const mine = stemElement(dayMaster);
  const theirs = stemElement(dayStem);
  if (mine === "" || theirs === "") return "";
  return `내 일간 ${dayMaster}${mine}${JOSA[mine].and} ${when} ${dayStem}${theirs}${JOSA[theirs].topic}`;
}
