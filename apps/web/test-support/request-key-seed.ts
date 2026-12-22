// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.

const FNV_OFFSET_BASIS = 2_166_136_261;
const FNV_PRIME = 16_777_619;

/** 요청 키를 `createSeededRandom` 의 시드로 바꾼다. UTF-8 바이트에 FNV-1a 32비트를 돌린 값이다. */
export function seedOfRequestKey(requestKey: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (const byte of new TextEncoder().encode(requestKey)) {
    hash = Math.imul(hash ^ byte, FNV_PRIME) >>> 0;
  }
  return hash;
}
