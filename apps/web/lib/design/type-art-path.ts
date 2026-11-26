/**
 * 유형 그림 이름으로 그림 파일 이름과 화면 주소를 만든다(Product ADR-0051 6절).
 *
 * 클라이언트 부품 `TypeArt` 가 `@crossfate/narrate` 를 브라우저 번들로 끌어오지 않게 하려고
 * 유형 키를 받는 `type-art.ts` 와 나눴다. 소스에서 `/types/` 그림 주소를 글자로 만드는 곳은 이 파일 하나다.
 */
import { ART_VERSION } from "../artVersion";

export type TypeArtFormat = "webp" | "jpg";

/** 그림 이름(`stone-bee.webp` 꼴)에서 확장자를 떼고 `format` 을 붙인 파일 이름이다. */
export function typeArtFileNameForArt(art: string, format: TypeArtFormat): string {
  return `${art.replace(/\.[a-z0-9]+$/i, "")}.${format}`;
}

/** 그림 파일 이름의 공개 주소다. 그림은 1년 캐시라 판 값 쿼리를 붙인다. 공유 이미지가 jpg 를 자기 주소로 받을 때도 쓴다. */
export function typeArtUrlForFile(fileName: string): string {
  return `/types/${fileName}?v=${ART_VERSION}`;
}

/** 그림 이름의 화면용 웹피 주소다. */
export function typeArtSrcForArt(art: string): string {
  return typeArtUrlForFile(typeArtFileNameForArt(art, "webp"));
}
