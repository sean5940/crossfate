import { ImageResponse } from "next/og";

import { getMessages } from "@/i18n/messages";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 그룹 공유 그림의 스텁이다 (ADR-0007 6절). 저장소를 읽지 않는 고정 그림이다.
 * 그룹 구성원이나 점수는 그리지 않는다. 채울 때도 고정 그림을 유지한다.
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
          background: "#0d0f16",
          color: "#d8b26a",
          fontSize: 48,
        }}
      >
        {ui.meta.brand}
      </div>
    ),
    size,
  );
}
