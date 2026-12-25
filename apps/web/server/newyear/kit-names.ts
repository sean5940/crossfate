/**
 * 신년 그림 13장의 이름과 주소다(ADR-0077 6절). 순수 모듈이다.
 *
 * 브라우저에서도 도는 부품은 `./kit` 이 아니라 이 파일에서 가져온다.
 * `./kit` 은 공유 이미지용 함수 때문에 `next/headers` 에 닿아 브라우저 번들에 넣을 수 없다.
 */
import { DDI_SLUGS, ddiSlugOf, type DdiSlug } from "./constants";
import { KIT_VERSION } from "./kit-version";

export { KIT_VERSION };

export type KitAsset =
  | "zodiac-rat"
  | "zodiac-ox"
  | "zodiac-tiger"
  | "zodiac-rabbit"
  | "zodiac-dragon"
  | "zodiac-snake"
  | "zodiac-horse"
  | "zodiac-sheep"
  | "zodiac-monkey"
  | "zodiac-rooster"
  | "zodiac-dog"
  | "zodiac-pig"
  | "book-tojeong";

/** 192 는 쓰는 자리도 사본도 없다. */
export type KitSize = 720 | 384 | 160 | 192;

/** 입력·결과 머리 판의 그림이다. */
export const KIT_HEAD_ASSET = "zodiac-sheep" as const;
export const KIT_BOOK_ASSET = "book-tojeong" as const;

/** 양띠만 slug(goat)와 그림 이름(sheep)이 다르다. */
function assetOfSlug(slug: DdiSlug): KitAsset {
  return slug === "goat" ? "zodiac-sheep" : `zodiac-${slug}`;
}

/** 띠 열둘이 지지 차례로 오고 책이 끝에 온다. */
export const KIT_ASSETS: readonly KitAsset[] = [...DDI_SLUGS.map(assetOfSlug), KIT_BOOK_ASSET];

/** 0~11 밖의 번호는 `ddiSlugOf` 가 던진다. */
export function kitAssetOfBranch(branch: number): KitAsset {
  return assetOfSlug(ddiSlugOf(branch));
}

export function kitFileName(asset: KitAsset, size: KitSize | "og"): string {
  return size === "og" ? `${asset}-og.png` : `${asset}-${size}.webp`;
}

/** 판 값을 붙인 주소다. 그림은 오래 캐시되므로 판 값 없이 쓰지 않는다. */
export function kitUrlForFile(fileName: string): string {
  return `/newyear/kit/${fileName}?v=${KIT_VERSION}`;
}

/** 화면이 쓰는 유일한 그림 주소다. */
export function kitImageSrc(asset: KitAsset, size: KitSize): string {
  return kitUrlForFile(kitFileName(asset, size));
}

/** 머리 판, 옛 책, 띠 패와 현판, 다른 띠 칸이다. */
export type KitSlotRole = "head" | "book" | "ddi" | "grid";

/** 그림 대체 글의 문구 키다. */
export function kitAltKey(role: KitSlotRole, asset: KitAsset): string {
  return `newyear.kit.alt.${role}.${asset}`;
}
