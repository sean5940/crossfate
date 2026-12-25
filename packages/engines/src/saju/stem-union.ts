import { STEMS, type Stem } from "./ganzhi";

/** 두 천간이 옛 책이 합이라고 부르는 짝인가. 갑·기, 을·경, 병·신, 정·임, 무·계처럼 차례가 다섯 자리 떨어진 둘이다. */
export function isStemUnion(a: Stem, b: Stem): boolean {
  return Math.abs(STEMS.indexOf(a) - STEMS.indexOf(b)) === 5;
}
