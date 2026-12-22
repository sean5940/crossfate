/** 결과를 기다리는 동안의 움직임 자산이다(ADR-0077 2.14·6절). 순수 모듈이다. */
import { MOTION_VERSION } from "./motion-version";

export { MOTION_VERSION };

export const NEWYEAR_MOTION_FILE = "gfx-06.json";

/** 움직임 파일의 주소를 만드는 유일한 곳이다. */
export function newyearMotionSrc(): string {
  return `/newyear/motion/${NEWYEAR_MOTION_FILE}?v=${MOTION_VERSION}`;
}

/** 용량 상한이다. 재생기는 gzip 바이트, 움직임은 파일 바이트로 잰다. */
export const NEWYEAR_MOTION_BUDGET: { playerGzipBytes: 61440; animationBytes: 40960 } = {
  playerGzipBytes: 61440,
  animationBytes: 40960,
};

/** 결과 띠 패의 낙관에 다는 속성이다. 레이아웃 CSS 가 이 속성을 한 번 움직인다. */
export const SEAL_STAMP_ATTR = "data-seal-stamp";
