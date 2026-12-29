/**
 * 연하장 화면에 펼쳐 두는 완성된 카드 열두 장이다. 만들기 전에 어떤 카드가 나오는지 보이고 길게 눌러 그대로 저장하게 한다.
 * 그림은 `newyear:cards` 가 「그림 저장」 과 같은 코드로 그려 `public/newyear/cards/` 에 둔다.
 */
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import type { GreetingKind } from "@/lib/newyear/card-link";
import type { CardStyle } from "@/lib/newyear/card-scene";
import type { DdiSlug } from "@/server/newyear/constants";

import { SHELF_VERSION } from "./card-shelf-version";

export const SHELF_SIZE = { width: 864, height: 1080 } as const;

/** 누구에게 보내도 되게 높임말 글로 그린다. */
export const SHELF_TO: GreetingKind = "parent";

/** 두 모양이 번갈아 보인다. */
export function shelfStyle(index: number): CardStyle {
  return index % 2 === 0 ? "jogak" : "jagae";
}

/** `public/` 아래의 파일이다. 저장하면 이 이름으로 남는다. */
export function shelfFile(locale: NewyearCardLocale, slug: DdiSlug): string {
  return `/newyear/cards/${locale}/new-year-card-2027-${slug}.jpg`;
}

/** 브라우저가 그림을 한 해 동안 들고 있다(`public/_headers`). 그림이 바뀌면 판 값이 바뀌어 새로 받는다. */
export function shelfPicture(locale: NewyearCardLocale, slug: DdiSlug): string {
  return `${shelfFile(locale, slug)}?v=${SHELF_VERSION}`;
}
