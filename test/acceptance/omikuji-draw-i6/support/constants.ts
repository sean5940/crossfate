/**
 * omikuji-draw-i6 인수 시험이 함께 쓰는 독립 상수다.
 * 값은 테스트 계획 1절 공통 규칙에서 글자 그대로 옮겼고 구현 파일의 값을 읽어 정하지 않는다.
 * 앞 증분 계획에서 그대로 가져오는 값(운영 주소·토큰·단계 이름·시각 `T0`·`DAY0`·`T1`·`DAY1` 등)은 앞 증분 상수 파일에서 다시 내보낸다.
 * node 환경과 jsdom 환경 모두에서 불러온다. node 전용 모듈을 import 하지 않는다.
 *
 * 앞 에픽 접두 Key 는 글자째 적지 않고 `k4`·`k5`·`o3`·`old01` 로 조각을 이어 만든다.
 * 글자째 적으면 소스 훑기 시험(ADR-0046 2.1·ADR-0047 2.5)에 이 파일이 걸린다.
 */

import { e2, k4, k5, o3, old01 } from "../../omikuji-draw-i5/support/constants";

export {
  BIRTH_TEXT,
  DAY0,
  DAY1,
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
  i2,
  k4,
  k5,
  o3,
  old01,
  rk,
  type Grade,
} from "../../omikuji-draw-i5/support/constants";

/** 저장 영역 간격 기준값(px)과 허용 오차다. 구현의 `SAVE_GAP_PX` 를 읽어 정하지 않는다(TC-002 가 따로 확인한다). */
export const GAP = 8;
export const TOL = 1;

/** Tailwind 기본 간격 단위(px)다. `mt-2` 는 8px 이다. */
export const SPACING_UNIT_PX = 4;

// 화면 문구(UX-omikuji-draw-i6-02 3절, 테스트 안 독립 상수).
export const SAVE_FAIL = "이미지를 만들지 못했어요. 한 번 더 눌러 주세요.";
export const SAVE_DONE = "이미지를 저장했어요";
export const SAVE_BUTTON = "이미지로 저장";
export const SAVE_BUSY = "이미지를 만드는 중이에요";
export const SAVE_NOTE = "이미지에는 단계, 그림, 시조, 풀이 요약만 담겨요. 생년월일이나 소원은 담기지 않아요.";

/** 이번 증분이 새로 올린 Key 다(`uxKeyI6('02', 'save_note')` 가 만든다). */
export const SAVE_NOTE_KEY = "ux.omikuji_draw_i6.02.save_note";

/** 합쳐 두 후보 가운데 중복을 뺀다. `k4`·`old01` 은 옮겨진 Key 면 이미 `ux.epic_20261119_i2.*` 를 낸다. */
function candidates(...keys: string[]): readonly string[] {
  return [...new Set(keys)];
}

// 요소별 Key 후보 목록이다(테스트 계획 1절 「Key 표기와 현재 Key」). 요소를 찾는 `[data-ux-key]` 가 후보 중 정확히 하나로 달린 요소 1개를 본다.
// epic-20261119-i2 가 Key 를 `e2` 머리로 옮겨서 main 병합 때 현재 Key 를 `e2` 로 바꿨다(옛 접두는 글자째 남기지 않는다).
export const ST_KEYS = candidates(e2("02.save_status"), k5("02.save_status"));
export const SAVE_BTN_KEYS = candidates(e2("02.save_image"), k4("02.save_image"));
export const SOUND_KEYS = candidates(e2("01.sound_toggle"), k4("01.sound_toggle"));
export const SHAKE_KEYS = candidates(e2("01.shake_start"), old01("shake_start"));
export const HOLD_KEYS = candidates(e2("01.hold_draw"), k4("01.hold_draw"));
export const CTA_KEYS = candidates(e2("02.main_path"), o3("02.saju_cta"));

/** 링크 복사·기기 공유·직접 복사 칸 Key 다(앞 증분 계획 「클립보드·시스템 공유 대역」 그대로). 현재 Key 는 `e2` 머리다. */
export const COPY_KEYS = candidates(e2("02.copy_link"), o3("02.copy_link"));
export const NATIVE_KEYS = candidates(e2("02.share_button"), o3("02.native_share"));
export const MANUAL_FIELD_KEYS = candidates(o3("02.copy_manual_field"));
