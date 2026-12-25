/**
 * 그룹 화면과 들어오기 화면이 함께 쓰는 페이지 머리다. 메신저 미리보기 카드의 제목과 설명이 여기서 나온다.
 * 저장소를 읽지 않아 그룹 구성원이나 점수가 실리지 않는다. 그룹 화면이 없는 언어는 페이지가 한국어로 옮기므로 한국어 글이다.
 */
import type { Metadata } from "next";

import { groupOgLine, linkActionMessages } from "@/components/fortune-calendar/group-messages";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";

export function groupHead(locale: string): Metadata {
  const copy = isFortuneCalendarLocale(locale) ? fortuneScreens(locale) : undefined;
  return {
    // 제목과 설명만 적는다. `openGraph` 를 직접 적으면 `opengraph-image` 그림이 카드에서 빠질 수 있다.
    title: groupOgLine(copy),
    description: linkActionMessages(copy).inviteShareText,
    robots: { index: false, follow: false },
  };
}
