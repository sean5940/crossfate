// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// ScreenId 는 loadCopyReview83 의 반환형도 써서 fixtures.ts 에 둔다.
import type { AppLocale } from "@/i18n/config";

import type { ScreenId } from "./fixtures";

/** 스텁이라 빈 문자열을 낸다. 화면 렌더 글을 모으는 일은 구현 task 가 채운다. */
export async function screenTextForTest(
  screen: ScreenId,
  fixture: { locale: AppLocale; subjectId?: string; route?: string },
): Promise<string> {
  void screen;
  void fixture;
  return "";
}

/** 스텁이라 빈 HTML 과 0 을 낸다. */
export async function streamRouteForTest(input: {
  route: "result" | "checkout" | "invite" | "match";
  locale: AppLocale;
  subjectId: string;
  storeDelayMs: number;
}): Promise<{ firstChunkHtml: string; firstChunkAtMs: number; fullHtml: string }> {
  void input;
  return { firstChunkHtml: "", firstChunkAtMs: 0, fullHtml: "" };
}

/** 스텁이라 상태 0 과 빈 값을 낸다. */
export async function fetchOgImageForTest(
  kind: "result" | "match",
  id: string,
): Promise<{ status: number; contentType: string; width: number; height: number }> {
  void kind;
  void id;
  return { status: 0, contentType: "", width: 0, height: 0 };
}
