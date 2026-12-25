/** 첫 화면에 보이는 보기 카드 세 장이다. `names:samples` 가 미리 굽는다. */
import type { KoreanNameLocale } from "@/i18n/korean-name-locales";

import type { CardShape } from "./shapes";

/** 놓는 차례다. 끝의 것이 가운데 앞에 온다. */
export const SAMPLE_CARDS: readonly { shape: CardShape; id: number }[] = [
  { shape: "najeon", id: 42 },
  { shape: "dojang", id: 6 },
  { shape: "jogak", id: 123 },
];

/** 카드 그림을 고치면 올린다. 오래 캐시하므로 주소가 바뀌어야 새 그림이 보인다. */
const SAMPLE_VERSION = 1;

export function sampleCardSrc(locale: KoreanNameLocale, shape: CardShape): string {
  return `/korean-name/v${SAMPLE_VERSION}/${locale}-${shape}.webp`;
}
