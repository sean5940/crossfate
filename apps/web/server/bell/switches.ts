/**
 * 운영 DB 에 표가 있어야 도는 두 기능의 스위치다. 값이 `on` 일 때만 켠다. 값이 없으면 꺼진 것이다.
 * 요청마다 Worker 값을 읽는다. 문제가 나면 다시 배포하지 않고 비밀값만 바꿔 끈다.
 */
import { WISH_END } from "@/lib/bell/wish";

const isOn = (value: string | undefined) => value?.trim().toLowerCase() === "on";

/** 여럿이 이어 치는 종. 꺼져 있으면 종 API 는 404 이고 `/bell/<아이디>` 는 혼자 치는 종으로 보낸다. */
export function isTogetherOn(): boolean {
  return isOn(process.env.BELL_TOGETHER);
}

/** 모두의 소원줄. 꺼져 있으면 소원줄 API 가 404 이고 화면은 표가 필요 없는 「내 줄」 을 보인다. */
export function isWishLineOn(): boolean {
  return isOn(process.env.BELL_WISH_LINE);
}

/** 어느 줄이든 정월대보름 밤까지 연다. */
export function isWishSeason(now: Date): boolean {
  return now.getTime() < WISH_END.getTime();
}
