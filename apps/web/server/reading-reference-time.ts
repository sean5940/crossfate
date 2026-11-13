/**
 * luck-deep·match-deep 본문이 「지금 지나는 대운」을 셀 때 쓰는 기준 시각이다.
 * 이 본문은 `getNow()` 를 쓰지 않는다. 요청 시각을 넘기면 해마다 유료 본문이 달라지므로
 * 기존 동작대로 2026-09-06 0시(한국 시간)에 고정한다.
 *
 * OG 이미지와 시험이 함께 읽는 파일이라 `server-only` 를 import 하지 않는다.
 */
export const FIXED_READING_REFERENCE_TIME: Date = new Date("2026-09-06T00:00:00+09:00");
