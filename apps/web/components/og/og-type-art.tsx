/**
 * 공유 이미지(ImageResponse) 안에서 유형 그림을 원 안에 띠를 둘러 그리는 부품이다(Product ADR-0051 2.3·6절, UXDR-0044).
 *
 * 바깥 원은 lilac 한 색 바탕이고 지름이 `diameter + 2 × band` 다. 음수 바깥 여백 `-band` 로 띠를 그림 상자 밖에 두어
 * 이웃 요소의 자리가 띠가 없을 때와 같다. 그림은 원에 꽉 차게(`objectFit: cover`) 놓는다.
 * 색은 파스텔 토큰에서만 읽는다. Satori 가 그리는지 불확실한 `outline`·상자 그림자는 쓰지 않는다.
 */
import type { JSX } from "react";

import { PASTEL_TOKENS } from "@/lib/design/pastel-tokens";

export function OgTypeArt({ src, diameter, band }: { src: string; diameter: number; band: number }): JSX.Element {
  const outer = diameter + 2 * band;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: outer,
        height: outer,
        borderRadius: 9999,
        background: PASTEL_TOKENS.lilac,
        margin: -band,
      }}
    >
      <img
        src={src}
        alt=""
        width={diameter}
        height={diameter}
        style={{ width: diameter, height: diameter, borderRadius: 9999, objectFit: "cover" }}
      />
    </div>
  );
}
