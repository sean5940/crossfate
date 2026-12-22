/** 신년 그림 13장의 이름과 주소다(ADR-0077 6절). 순수 모듈이고 아직 빈 값을 낸다. */
export { KIT_VERSION } from "./kit-version";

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

/** 띠 열둘이 지지 차례로 오고 책이 끝에 온다. */
export const KIT_ASSETS: readonly KitAsset[] = [];

/** 192 는 쓰는 자리도 사본도 없다. */
export type KitSize = 384 | 160 | 192;

/** 입력·결과 머리 판의 그림이다. */
export const KIT_HEAD_ASSET = "zodiac-sheep" as const;
export const KIT_BOOK_ASSET = "book-tojeong" as const;

/** 7(미)은 slug 가 goat 이지만 그림 이름은 `zodiac-sheep` 이다. */
export function kitAssetOfBranch(branch: number): KitAsset {
  void branch;
  return "zodiac-rat";
}

export function kitFileName(asset: KitAsset, size: KitSize | "og"): string {
  void asset;
  void size;
  return "";
}

/** 화면이 쓰는 유일한 그림 주소다. */
export function kitImageSrc(asset: KitAsset, size: KitSize): string {
  void asset;
  void size;
  return "";
}

/**
 * 공유 이미지에 넣는 PNG data URI 다. `typeArtDataUri` 처럼 자기 주소를 fetch 해 읽으므로 비동기다.
 * ADR-0077 6절은 동기로 적었지만 Workers 에서 정적 자산을 동기로 읽을 길이 없다.
 */
export async function kitOgDataUri(asset: Exclude<KitAsset, "book-tojeong">): Promise<string> {
  void asset;
  return "";
}

/** 머리 판, 옛 책, 띠 패와 현판, 다른 띠 칸이다. */
export type KitSlotRole = "head" | "book" | "ddi" | "grid";

/** 그림 대체 글의 문구 키다. */
export function kitAltKey(role: KitSlotRole, asset: KitAsset): string {
  void role;
  void asset;
  return "";
}
