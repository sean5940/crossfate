/**
 * 로또 영역 문구 검사다 (ADR-0006 6절 `lotto-copy.ts`, NFR-fortune-calendar-02).
 * 금지 표현 목록은 REQ-fortune-calendar-015 대조 결과가 나오면 그 목록으로 바꾼다.
 */

import { LOTTO_NOTE_KO, periodCheckoutMessagesKo, periodDeepMessagesKo } from "@/components/fortune-calendar/messages";

import { WEEK_DEEP_SECTION_TITLES } from "./weekly-content";

/**
 * UXDR-0006 2절의 피할 낱말 여섯에 2026-10-29 대조(배포 체크리스트 3.2)에서 뽑은 표현을 더했다.
 * 공정위 2017-10 로또 예상 번호 업체 제재(적중률·당첨 실적 광고), 2021 경고(조작한 1등 용지),
 * 동행복권 입장("분석·예측할 수 없다")이 근거다. "대박"·"보장" 은 같은 성격이라 함께 막는다.
 * 일치는 부분 문자열이라 앞 목록 낱말을 품는 짧은 낱말("행운"·"분석")은 넣지 않는다. 한 표현이 두 번 세진다.
 */
export const LOTTO_BANNED_PHRASES_KO: readonly string[] = [
  "행운 번호",
  "당첨",
  "확률",
  "적중",
  "분석으로 고른",
  "운이 좋은 번호",
  "예측",
  "예상 번호",
  "추천 번호",
  "1등",
  "2등",
  "실적",
  "배출",
  "과학적",
  "인증",
  "대박",
  "보장",
];

/** 건강·의료·투자 조언 금지 표현. 첫 목록은 보수적인 제안이다. 운영자의 대조 기록이 나오면 바꾼다. */
export const ADVICE_BANNED_PHRASES_KO: readonly string[] = ["투자", "주식", "코인", "수익 보장", "원금", "치료", "진단", "처방", "완치", "질병"];

/** 인자 없는 목록이라 기준 주를 고정한다. 결제 화면 문구 시험(TC-083)의 대상 줄이 이 주다. */
const SURFACE_WEEK_KEY = "2026-10-12";

/** 로또 섹션 제목, 로또 아래 한 줄, 이번 주 상세 결제 화면 메시지 칸 전부, 사지 않은 주 소개 */
export function lottoCopySurfaces(): ReadonlyArray<{ name: string; text: string }> {
  const checkout = periodCheckoutMessagesKo("week-deep", SURFACE_WEEK_KEY);
  const notBought = periodDeepMessagesKo("week-deep", SURFACE_WEEK_KEY, true).notBought;
  return [
    ...WEEK_DEEP_SECTION_TITLES.filter((title) => title.includes("로또")).map((title) => ({ name: "01 로또 섹션 제목", text: title })),
    { name: "01 로또 아래 한 줄", text: LOTTO_NOTE_KO },
    ...Object.entries(checkout).map(([field, text]) => ({ name: `02 결제 화면 ${field}`, text })),
    { name: "01 사지 않은 주 소개", text: notBought.intro },
    ...notBought.contents.map((text, index) => ({ name: `01 사지 않은 주 담긴 것 ${index + 1}`, text })),
    { name: "01 사지 않은 주 구매 버튼", text: notBought.buyButton },
  ];
}

/** 부분 문자열 일치로 센다. 같은 낱말이 목록에 두 번 있어도 한 번만 센다. */
export function countBannedMatches(
  texts: ReadonlyArray<{ name: string; text: string }>,
  phrases: readonly string[],
): { count: number; hits: Array<{ name: string; phrase: string }> } {
  const uniquePhrases = [...new Set(phrases)];
  const hits: Array<{ name: string; phrase: string }> = [];
  for (const { name, text } of texts) {
    for (const phrase of uniquePhrases) {
      if (phrase !== "" && text.includes(phrase)) hits.push({ name, phrase });
    }
  }
  return { count: hits.length, hits };
}
