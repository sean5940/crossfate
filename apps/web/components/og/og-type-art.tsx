/**
 * 공유 이미지(ImageResponse) 안에서 유형 그림을 원 안에 띠를 둘러 그리는 부품이다(Product ADR-0051 6절).
 *
 * 지금은 스텁이라 빈 div 만 낸다. 실제 모양과 색은 TASK-1 이 채운다. 색은 파스텔 토큰에서만 읽는다.
 */
import type { JSX } from "react";

export function OgTypeArt(props: { src: string; diameter: number; band: number }): JSX.Element {
  void props;
  return <div />;
}
