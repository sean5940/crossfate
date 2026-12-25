import { ImageResponse } from "next/og";

import { newyearOgElement } from "@/components/newyear/newyear-og";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { pageLocale } from "@/i18n/server";
import { newyearOgFonts, OG_SEAL_FONT } from "@/server/newyear/og-fonts";
import { loadNewyearReadings } from "@/server/newyear/texts";
import { buildSharedNewyearView } from "@/server/newyear/view";

export const size: { width: 1200; height: 630 } = { width: 1200, height: 630 };
export const contentType = "image/png";

/** 공유 토큰의 신년 결과로 그린 이미지다(ADR-0077 6절). 읽지 못하는 토큰이나 글이 없는 언어면 404 다. */
export default async function Image({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale: rawLocale, token } = await params;
  const locale = pageLocale(rawLocale);
  if (!isNewyearLocale(locale)) return new Response(null, { status: 404 });
  await loadNewyearReadings(locale);
  const view = buildSharedNewyearView(locale, token);
  if (view === null) return new Response(null, { status: 404 });
  const [element, fonts] = await Promise.all([
    newyearOgElement({ locale, ddi: view.ddi.ipchun, summary: view.summary }),
    newyearOgFonts(),
  ]);
  // 제목 글꼴에는 한국어 일부와 라틴 글자만 있다. 그 밖의 언어에 넘기면 숫자만 그 글꼴로 그려져 한 줄에 두 글꼴이 섞인다.
  const own = locale === "ko" || locale === "en" ? fonts : fonts?.filter(({ name }) => name === OG_SEAL_FONT);
  return new ImageResponse(element, { ...size, fonts: own });
}
