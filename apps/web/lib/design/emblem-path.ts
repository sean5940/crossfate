/**
 * 유형 그림 이름을 SVG 공개 경로로 옮긴다. 다른 모듈을 import 하지 않아 클라이언트 컴포넌트가 써도
 * 유형 문구 묶음(`@crossfate/narrate`)이 브라우저 번들에 딸려 가지 않는다.
 *
 * 그림 이름은 유형 이름 대응(`bright-falcon.webp` 처럼 옛 확장자가 붙어 있다)이고 확장자만 `.svg` 로 바꾼다.
 */
export function emblemPathForArt(art: string): string {
  return `/types/${art.replace(/\.[a-z0-9]+$/i, "")}.svg`;
}
