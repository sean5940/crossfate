/**
 * 종 그림의 자리다. 굽는 스크립트(`scripts/bell-art/bake.mjs`)와 화면이 함께 읽는다. Node 가 직접 읽으므로 import 를 두지 않는다.
 * 길이는 세상 좌표다. 종 입의 반지름이 1 이고 땅 쪽이 y=0 이다.
 */

/** 그림을 바꾸면 판 번호를 올린다. 1년 동안 캐시하므로 주소가 바뀌어야 새 그림이 보인다. */
export const BELL_ART_BASE = "/bell-art/v1";

/** 그림이 담은 자리: 왼쪽, 아래, 오른쪽, 위 */
export type ArtBox = readonly [number, number, number, number];
export const BELL_BOX: ArtBox = [-1.2, -0.24, 1.2, 4.84];
export const STRIKER_BOX: ArtBox = [-4.4, 0.4, -0.5, 4.7];

/** 무대가 꼭 담아야 하는 폭과 높이, 가운데의 x, 바닥의 y 다. */
export const STAGE_VIEW = { width: 2.72, height: 4.02, centerX: -0.06, bottom: -0.26 } as const;

/** 당좌(치는 자리)의 가운데. 빛의 물결이 여기서 퍼진다. */
export const DANGJWA: readonly [number, number] = [-0.74, 0.8];

/** 당목을 매단 밧줄 위끝의 y 와, 뒤로 1 물러날 때 화면에서 기우는 정도(탄젠트)다. */
export const STRIKER_ROPE_TOP = 4.25;
export const STRIKER_SKEW = 0.193;
/** 쉬는 자리에서 종 겉까지의 거리다. */
export const STRIKER_GAP = 0.42;

const two = (n: number) => String(n).padStart(2, "0");

export function bellStepSrc(pieces: number): string {
  return `${BELL_ART_BASE}/step/${two(pieces)}.webp`;
}

export function bellPreviewSrc(pieces: number): string {
  return `${BELL_ART_BASE}/og/${two(pieces)}.jpg`;
}

/** 소원 주소의 공유 그림이다. 소원 글이 적힌 한지 한 장이라 언어마다 다르다. */
export function bellWishPreviewSrc(locale: string, wish: number): string {
  return `${BELL_ART_BASE}/wish/${locale}/${two(wish)}.jpg`;
}

export const BELL_STEP_SIZE = { width: 684, height: 1448 } as const;
export const STRIKER_SIZE = { width: 1186, height: 1307 } as const;
export const STRIKER_SRC = `${BELL_ART_BASE}/striker.webp`;
/** 첫 화면 입구의 작은 종이다. 비율은 단계 그림과 같다. */
export const BELL_ENTRY_SRC = `${BELL_ART_BASE}/entry.webp`;
export const BELL_LAYERS = {
  base: `${BELL_ART_BASE}/base.webp`,
  shells: [`${BELL_ART_BASE}/shell-0.webp`, `${BELL_ART_BASE}/shell-1.webp`, `${BELL_ART_BASE}/shell-2.webp`],
  map: `${BELL_ART_BASE}/map.webp`,
} as const;
