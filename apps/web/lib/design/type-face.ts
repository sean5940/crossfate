/**
 * 궁합 화면과 친구 궁합판에 놓는 작은 유형 그림이다. 원본(`public/types`)의 가운데를 잘라 `scripts/type-faces.mts` 가 만든다.
 * 스크립트도 읽는 순수 모듈이다. `/type-faces/` 주소를 글자로 만드는 곳은 이 파일 하나다.
 */

/** 그림을 바꾸면 v2 로 올린다. 1년 캐시라 주소가 같으면 옛 그림이 남는다. */
export const TYPE_FACE_DIR = "/type-faces/v1";

/** 파일 한 변의 픽셀이다. 가장 크게 놓는 자리(80px)의 두 배가 넘는다. */
export const TYPE_FACE_SIZE = 192;

/** `art` 는 유형 이름 묶음의 그림 이름(`mist-fox.webp` 꼴)이다. 원본과 파일 이름이 같다. */
export function typeFaceSrc(art: string): string {
  return `${TYPE_FACE_DIR}/${art}`;
}
