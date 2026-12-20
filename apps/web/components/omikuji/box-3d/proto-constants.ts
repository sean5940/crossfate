/**
 * 시제품 omikuji3d-proto-v2 에서 옮긴 상자 상수다 (ADR-0069 6절).
 * 값은 시제품과 같아야 한다. 바꾸면 ADR 과 시험을 함께 고친다.
 */

/** 상자 안 막대 개수. */
export const STICK_COUNT = 24;

/** 손에 쥔 상자의 기울기(도). 시제품 `proto/app.js` 의 `HOLD_TILT = 0.45` 라디안(약 25.8도)이다. */
export const GRIP_PITCH_DEG = (0.45 * 180) / Math.PI;

/** 뒤집기 시작부터 막대가 입구를 나오기까지(밀리초). */
export const EXIT_AT_MS = 900;

/** 뒤집기 시작부터 막대 번호가 보이기까지(밀리초). */
export const OPEN_AT_MS = 1500;
