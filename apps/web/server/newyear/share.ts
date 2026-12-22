/** 공유 토큰과 공유 주소다(ADR-0077 6절). 토큰에는 괘 키와 띠만 담고 생년월일을 담지 않는다. 아직 빈 값을 낸다. */
import type { DdiSlug } from "./constants";
import type { NewyearLocale } from "./texts";

export type ShareToken = { guaKey: string | null; slug: DdiSlug };

/** `811-goat` 꼴이다. 괘가 없으면 `goat` 만 낸다. */
export function shareTokenOf(guaKey: string | null, branch: number): string {
  void guaKey;
  void branch;
  return "";
}

/** 괘 키나 slug 를 모르면 null 이다. */
export function parseShareToken(token: string): ShareToken | null {
  void token;
  return null;
}

export function newyearSharePath(locale: NewyearLocale, token: string): string {
  void locale;
  void token;
  return "";
}

/** 쿼리 없는 전체 주소다. */
export function newyearShareUrl(locale: NewyearLocale, token: string): string {
  void locale;
  void token;
  return "";
}

export function newyearOgImageUrl(locale: NewyearLocale, token: string): string {
  void locale;
  void token;
  return "";
}

export function newyearShareTitle(locale: NewyearLocale, ddiName: string): string {
  void locale;
  void ddiName;
  return "";
}
