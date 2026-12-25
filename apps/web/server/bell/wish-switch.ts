/** 소원줄을 여는 때와 끄는 스위치다. */
import { WISH_END } from "@/lib/bell/wish";

/**
 * 정월대보름 밤까지 연다. 환경 변수 `BELL_WISH_LINE` 이 `off` 면 때와 상관없이 닫는다.
 * 제야 밤에 줄이 말썽이면 이 값 하나로 줄만 내리고 종은 그대로 둔다.
 */
export function isWishLineOpen(now: Date, env: { BELL_WISH_LINE?: string } = { BELL_WISH_LINE: process.env.BELL_WISH_LINE }): boolean {
  return env.BELL_WISH_LINE?.trim().toLowerCase() !== "off" && now.getTime() < WISH_END.getTime();
}
