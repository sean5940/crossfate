/**
 * 약관 나이 문장의 낱말이다 (ADR-0036 2.5). 순수 값뿐이고 import 가 없다.
 *
 * forbidden 은 이 에픽 전 약관에서 지우거나 바꾸는 나이 문장의 낱말이다.
 * 결제 취소 문장(「만 19세 미만 ... 법정대리인 ... 취소」, 「without the consent of a legal guardian」)은
 * 남기는 문장이라 이 낱말들이 그 문장에 들어 있지 않게 골랐다.
 */

export const LEGAL_AGE_CLAUSE_EN = "Children under 13 may not use this service.";

export const LEGAL_AGE_PHRASES = {
  ko: {
    forbidden: ["만 14세 미만", "만 14세 미만 아동의 법정대리인"],
  },
  en: {
    forbidden: ["at least 14 years old", "under 14", "legal guardian of a child"],
    required: ["under 13"],
  },
} as const satisfies {
  ko: { forbidden: readonly string[] };
  en: { forbidden: readonly string[]; required: readonly string[] };
};
