import { ImageResponse } from "next/og";

import { OgBrandCard } from "@/components/og/kr-og";
import { ogTitleFonts } from "@/server/newyear/og-fonts";

/**
 * 그 언어의 글꼴을 받지 못했을 때 대신 내는 그림이다. 서비스 이름만 라틴 글자로 쓴다.
 * 라틴 글자는 번들에 실은 글꼴에도 `next/og` 의 기본 글꼴에도 있어, 어느 쪽이든 바깥에 묻지 않고 200 으로 끝난다.
 */
export async function ogPlainImage(size: { width: number; height: number }): Promise<ImageResponse> {
  return new ImageResponse(<OgBrandCard locale="en" brand="Crossfate" />, { ...size, fonts: (await ogTitleFonts("en")) ?? undefined });
}
