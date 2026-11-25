/**
 * 유형 그림 이름으로 그림 파일 이름과 화면 주소를 만든다(Product ADR-0051 6절).
 *
 * 클라이언트 부품 `TypeArt` 가 `@crossfate/narrate` 를 브라우저 번들로 끌어오지 않게 하려고
 * 유형 키를 받는 `type-art.ts` 와 나눴다. 지금은 스텁이라 빈 글을 돌려준다. 실제 값은 TASK-1 이 채운다.
 */

export type TypeArtFormat = "webp" | "jpg";

/** 그림 이름(`stone-bee.webp` 꼴)에서 확장자를 떼고 `format` 을 붙인 파일 이름이다. */
export function typeArtFileNameForArt(art: string, format: TypeArtFormat): string {
  void art;
  void format;
  return "";
}

/** 그림 이름의 화면용 웹피 주소다. 판 값 쿼리를 붙인다. */
export function typeArtSrcForArt(art: string): string {
  void art;
  return "";
}
