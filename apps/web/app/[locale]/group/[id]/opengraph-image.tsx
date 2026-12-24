import { ImageResponse } from "next/og";

import { OgBrandCard } from "@/components/og/kr-og";
import { getMessages } from "@/i18n/messages";
import { newyearOgFonts } from "@/server/newyear/og-fonts";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 그룹 공유 그림이다 (ADR-0007 6절). 저장소를 읽지 않는 고정 그림이다.
 * 그룹 구성원이나 점수는 그리지 않는다. 주간 열람 기록도 남기지 않는다.
 */
export default async function Image(_props: { params: Promise<{ locale: string; id: string }> }) {
  const { ui } = getMessages("ko");
  return new ImageResponse(<OgBrandCard locale="ko" brand={ui.meta.brand} line="친구, 동료와 함께 보는 그룹 운세예요" />, {
    ...size,
    fonts: await newyearOgFonts(),
  });
}
