/** 일간 카드를 보내는 주소다. 실리는 것은 일간 코드 하나뿐이고 생년월일은 어디에도 없다. */
import { stemOfId, type Stem, type StemId } from "@/content/date-tools/codes";
import type { AppLocale } from "@/i18n/config";

import { dateToolHref } from "./entries";

export const SHARED_DAY_PARAM = "day";

export function sharedDayHref(locale: AppLocale, id: StemId): string {
  return `${dateToolHref("manse", locale)}?${SHARED_DAY_PARAM}=${id}`;
}

/** 열 가지 코드가 아니면 null 이다. 그때는 보통 만세력 화면을 연다. */
export function parseSharedDay(value: string | string[] | undefined): Stem | null {
  return typeof value === "string" ? stemOfId(value) : null;
}

/** 미리 그려 둔 카드 그림의 자리다. 공유 미리보기와 저장이 같은 파일을 쓴다. */
export function dayCardFile(id: StemId): string {
  return `manse-${id}`;
}

/**
 * 카드 그림 예순 장의 판이다. `/og/*` 는 1년 동안 캐시하므로 저장 단추의 주소에도 판을 붙인다.
 * 카드의 글이나 그림이 바뀌면 `day-card-version.test.ts` 가 새 값을 알려 준다.
 */
export const DAY_CARD_VERSION = "7fb0c531";

export function dayCardImage(locale: AppLocale, id: StemId): string {
  return `/og/${locale}/${dayCardFile(id)}.jpg?v=${DAY_CARD_VERSION}`;
}
