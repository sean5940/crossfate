import type { ReactElement } from "react";

import type { NewyearLocale } from "@/server/newyear/texts";
import type { DdiCard } from "@/server/newyear/view";

/**
 * 공유 이미지로 그릴 요소다(ADR-0077 6절). 아직 빈 요소다.
 * 그림을 `kitOgDataUri` 로 읽어야 해서 비동기다. Satori 가 비동기 부품을 풀지 못하므로 다 읽은 요소를 낸다.
 */
export async function newyearOgElement(input: {
  locale: NewyearLocale;
  ddi: DdiCard;
  summary: string;
}): Promise<ReactElement> {
  void input;
  return <div />;
}
