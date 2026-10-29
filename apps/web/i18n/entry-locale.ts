// 스텁(TASK-0a). 몸체는 구현 task 가 채운다. 시그니처는 ADR-0014 6절 그대로.
import type { AppLocale } from "./config";

export function pickEntryLocale(acceptLanguage: string | null | undefined): AppLocale {
  void acceptLanguage;
  return "ko";
}

export function entryRedirectLocation(
  url: URL,
  acceptLanguage: string | null | undefined,
  globalLaunch: boolean,
): string | null {
  void url;
  void acceptLanguage;
  void globalLaunch;
  return null;
}

export const ENTRY_REDIRECT_HEADERS: Readonly<Record<string, string>> = {
  Vary: "Accept-Language",
  "Cache-Control": "private, no-store",
};
