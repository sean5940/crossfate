import { ImageResponse } from "next/og";

import { groupOgLine } from "@/components/fortune-calendar/group-messages";
import { OgBrandCard } from "@/components/og/kr-og";
import { ogElement } from "@/components/og/og-element";
import { ogPlainImage } from "@/components/og/og-plain-image";
import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { fortuneScreens } from "@/i18n/fortune-calendar-screens";
import { getMessages } from "@/i18n/messages";
import { ogTitleFonts } from "@/server/newyear/og-fonts";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 그룹 공유 그림이다 (ADR-0007 6절). 저장소를 읽지 않는 고정 그림이다.
 * 그룹 구성원이나 점수는 그리지 않는다. 주간 열람 기록도 남기지 않는다.
 * 그룹 화면이 없는 언어 주소는 페이지가 한국어로 옮기므로 그림도 한국어다.
 */
export default async function Image({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw } = await params;
  const locale = isFortuneCalendarLocale(raw) ? raw : "ko";
  const { ui } = getMessages(locale);
  const line = groupOgLine(fortuneScreens(locale));
  const fonts = await ogTitleFonts(locale);
  if (fonts === null) return ogPlainImage(size);
  return new ImageResponse(ogElement(<OgBrandCard locale={locale} brand={ui.meta.brand} line={line} />, fonts), { ...size, fonts });
}
