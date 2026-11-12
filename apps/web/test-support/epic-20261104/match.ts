// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
import { createElement, Fragment, type JSX } from "react";

import type { AppLocale } from "@/i18n/config";

/** 스텁이라 빈 Fragment 를 낸다. 운영 궁합 route 전체를 그리는 일은 구현 task 가 채운다. */
export async function lockedMatchPageElement(
  locale: AppLocale,
  matchId: string,
  opts?: { creatorResultIds?: readonly string[] },
): Promise<JSX.Element> {
  void locale;
  void matchId;
  void opts;
  return createElement(Fragment);
}
