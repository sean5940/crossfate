/** 이름 카드를 보내는 주소다. 실리는 것은 이름 번호와 모양 번호뿐이고 생일도 오행도 없다. */
import { KOREAN_NAMES, type KoreanName } from "@crossfate/engines/korean-name/names";

import type { KoreanNameLocale } from "@/i18n/korean-name-locales";
import { publicPath } from "@/i18n/public-path";

import { KOREAN_NAME_PATH } from "./paths";
import { CARD_SHAPES, type CardShape } from "./shapes";

export function koreanNameHref(locale: KoreanNameLocale): string {
  return publicPath(locale, KOREAN_NAME_PATH);
}

/** 주소에 싣는 값이다. */
export const nameCardParams = (id: number, shape: CardShape): Readonly<Record<string, string>> => ({ n: String(id), c: String(CARD_SHAPES.indexOf(shape) + 1) });

export function nameCardHref(locale: KoreanNameLocale, id: number, shape: CardShape): string {
  return `${koreanNameHref(locale)}?${new URLSearchParams(nameCardParams(id, shape))}`;
}

export interface SentCard {
  name: KoreanName;
  shape: CardShape;
}

type Param = string | string[] | undefined;

/** 없는 번호면 null 이고 보통 화면을 연다. 모양 번호가 틀리면 첫 모양으로 보인다. */
export function readSentCard({ n, c }: Readonly<Record<string, Param>>): SentCard | null {
  if (typeof n !== "string" || !/^[1-9]\d{0,3}$/.test(n)) return null;
  const name = KOREAN_NAMES.find(({ id }) => id === Number(n));
  if (name === undefined) return null;
  const shape = typeof c === "string" && /^\d$/.test(c) ? CARD_SHAPES[Number(c) - 1] : undefined;
  return { name, shape: shape ?? CARD_SHAPES[0] };
}
