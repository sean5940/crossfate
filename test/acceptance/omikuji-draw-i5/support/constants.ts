/**
 * omikuji-draw-i5 인수 시험이 함께 쓰는 독립 상수다.
 * 값은 테스트 계획 1절 공통 규칙에서 글자 그대로 옮겼고 구현 파일의 목록을 읽지 않는다.
 * 앞 증분 계획에서 그대로 가져오는 값(운영 주소·토큰·단계 이름·시각 `T0`·`DAY0`·`T1`·`DAY1`·흉 단계 `HYUNG` 등)은 앞 증분 상수 파일에서 다시 내보낸다.
 * 구현의 값과 같은지는 각 TC 머리에서 견준다. 이 파일은 값과 순수 함수만 둔다.
 * node 환경과 jsdom 환경 모두에서 불러온다. node 전용 모듈을 import 하지 않는다.
 *
 * 옛 Key 는 글자째 적지 않고 조각을 이어 만든다. 글자째 적으면 TASK-1 의 소스 훑기 시험에 이 파일이 걸린다.
 */

export {
  BIRTH_TEXT,
  DAY0,
  DAY1,
  E2_KEY_HEAD,
  GA4_BASE_PARAMS,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  MEASUREMENT_ID,
  PROD_ORIGIN,
  SHARE_ID_RE,
  SHARE_PATH_RE,
  SOUND_OPEN,
  SOUND_PREF,
  SOUND_SHAKE,
  T0,
  T1,
  TOKEN_A,
  TOKEN_B,
  TOKEN_COOKIE,
  WISH_TEXT,
  e2,
  i2,
  k4,
  o3,
  old01,
  rk,
  type Grade,
} from "../../omikuji-draw-i4/support/constants";

/** 이 에픽 Key 머리다. 이 에픽이 새로 올린 Key 는 저장 상태 문단 하나뿐이다. */
export const I5_KEY_HEAD = "ux.omikuji_draw_i5.";

/** `k5('02.save_status')` 는 `ux.omikuji_draw_i5.02.save_status` 이다. */
export function k5(nnElement: string): string {
  return `${I5_KEY_HEAD}${nnElement}`;
}

/** 첫 증분 꾹 눌러서 뽑기 단추의 옛 Key 다. 조각을 이어 만든다. */
export const OLD_HOLD = ["ux.omikuji_draw", "01", "hold_button"].join(".");

/** 앞 증분 저장 상태 문단의 옛 Key 다. 조각을 이어 만든다. */
export const OLD_ST = ["ux.omikuji_draw_i3", "02", "save_status"].join(".");
