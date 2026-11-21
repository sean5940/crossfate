import { ImageResponse } from "next/og";

import { getMessages } from "@/i18n/messages";
import { PASTEL_TOKENS } from "@/lib/design/pastel-tokens";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 그룹 공유 그림이다 (ADR-0007 6절). 저장소를 읽지 않는 고정 그림이다.
 * 그룹 구성원이나 점수는 그리지 않는다. 주간 열람 기록도 남기지 않는다.
 * 색은 결과·궁합 공유 그림처럼 파스텔 토큰(`PASTEL_TOKENS`)에서만 가져온다(ADR-0029 2.10).
 */
export default async function Image(_props: { params: Promise<{ locale: string; id: string }> }) {
  const { ui } = getMessages("ko");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: PASTEL_TOKENS.ink,
          color: PASTEL_TOKENS.gold,
          fontSize: 48,
        }}
      >
        {ui.meta.brand}
      </div>
    ),
    size,
  );
}
