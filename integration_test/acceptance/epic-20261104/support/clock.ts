/**
 * epic-20261104 인수 테스트가 법 고지 판을 고르는 렌더에 넘기는 시각과 시계 도우미다.
 *
 * - `T_OLD`: `CHECKOUT_LEGAL_EDITIONS` 첫 판 `liveAt` 과 `HAEYO_EDITION_LIVE_AT` 의 가운데 시각이다. 옛 판이 서 있는 시각이다.
 * - `T_NEW`: `HAEYO_EDITION_LIVE_AT` 의 1분 뒤다. 새 판이 서 있는 시각이다.
 * - 둘 다 호출마다 새 `Date` 를 낸다. 같은 객체를 돌려주면 한 TC 가 바꾼 값이 다른 TC 로 샌다.
 * - 값은 호출 때 운영 상수 두 개를 읽어 정한다. 첫 판의 실제 `liveAt` 이 바뀌어도 가운데 시각이 맞는다.
 *   `T_OLD()` 가 동기 함수여야 해서 이 상수 모듈(`legal-editions`)만 정적 import 한다. 서버 전용 모듈이 아니다.
 * - 시계는 `Date` 만 가짜로 바꾼다. `setTimeout` 같은 타이머는 실제 그대로 돌아야 한다. `TZ` 를 정하지 않는다.
 */

import { CHECKOUT_LEGAL_EDITIONS, HAEYO_EDITION_LIVE_AT } from "@/components/open-step/legal-editions";

export { restoreClock, useFakeDate } from "../../e2-e3-54-23/support/fixtures";

/** 첫 판 `liveAt` 과 새 판 `liveAt` 의 가운데 시각이다. */
export const T_OLD = (): Date => {
  const first = Date.parse(CHECKOUT_LEGAL_EDITIONS[0]!.liveAt);
  return new Date(Math.floor((first + Date.parse(HAEYO_EDITION_LIVE_AT)) / 2));
};

/** 새 판 `liveAt` 1분 뒤다. */
export const T_NEW = (): Date => new Date(Date.parse(HAEYO_EDITION_LIVE_AT) + 60_000);
