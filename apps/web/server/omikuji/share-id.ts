/**
 * 결과별 공유 ID 다 (ADR-0041 2.2). 순수 모듈이다.
 *
 * 뽑기 ID·뽑기 토큰·날짜와 잇지 않는 12자 base62 무작위 값이라 주소만 보고는 누구의 뽑기인지 알 수 없다.
 */

export const SHARE_ID_LENGTH = 12;

export const SHARE_ID_PATTERN = /^[0-9A-Za-z]{12}$/;

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** 256 을 62 로 나눈 몫(4) 곱하기 62. 이 값 이상의 바이트는 버린다. 그대로 나머지를 취하면 앞쪽 글자가 더 자주 나온다. */
const ACCEPT_BELOW = 248;

/** Web Crypto 로 바이트를 받아 248 미만만 62 로 나눈 나머지를 글자로 쓴다. 모자라면 바이트를 더 받는다. */
export function newShareId(): string {
  let id = "";
  while (id.length < SHARE_ID_LENGTH) {
    for (const byte of crypto.getRandomValues(new Uint8Array(SHARE_ID_LENGTH))) {
      if (byte >= ACCEPT_BELOW) continue;
      id += ALPHABET[byte % ALPHABET.length];
      if (id.length === SHARE_ID_LENGTH) break;
    }
  }
  return id;
}
