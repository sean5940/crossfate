/**
 * 메인 카드에서 넘어온 시작 의도(start 인자). 서버·클라이언트 공용이다.
 * 지금은 몸체 없는 스텁이라 판정은 null, 주소는 빈 문자열이다.
 */
import type { AppLocale } from "@/i18n/config";

export type StartIntent = "group" | "match";

export const START_INTENT_PARAM = "start";

export function parseStartIntent(raw: unknown, locale: AppLocale): StartIntent | null {
  void raw;
  void locale;
  return null;
}

export function withStartIntent(path: string, intent: StartIntent | null): string {
  void path;
  void intent;
  return "";
}

export function stripStartIntent(url: string): string {
  void url;
  return "";
}

export function resultPathAfterBirth(
  locale: AppLocale,
  resultId: string,
  intent: StartIntent | null,
): string {
  void locale;
  void resultId;
  void intent;
  return "";
}

export function resolveStartSlot(input: {
  intent: StartIntent | null;
  hasGroupSlot: boolean;
  hasMatchInviteSlot: boolean;
}): StartIntent | null {
  void input;
  return null;
}
