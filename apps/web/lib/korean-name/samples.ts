/** 첫 화면에 보이는 보기 카드 세 장이다. `names:samples` 가 미리 굽는다. */
import { nameCardLocale, type KoreanNameLocale } from "@/i18n/korean-name-locales";

import type { CardShape } from "./shapes";

/** 놓는 차례다. 왼쪽, 오른쪽, 가운데 앞이다. 가운데 카드에 가려도 한글이 보이도록 도장은 왼쪽에 자개는 오른쪽에 둔다. */
export const SAMPLE_CARDS: readonly { shape: CardShape; id: number }[] = [
  { shape: "dojang", id: 6 },
  { shape: "najeon", id: 42 },
  { shape: "jogak", id: 123 },
];

/** 카드 그림을 고치면 올린다. 오래 캐시하므로 주소가 바뀌어야 새 그림이 보인다. */
const SAMPLE_VERSION = 1;

export function sampleCardSrc(locale: KoreanNameLocale, shape: CardShape): string {
  return `/korean-name/v${SAMPLE_VERSION}/${nameCardLocale(locale)}-${shape}.webp`;
}
