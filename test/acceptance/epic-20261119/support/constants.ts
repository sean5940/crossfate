/**
 * 에픽 20261119 인수 시험이 함께 쓰는 독립 상수다. 값은 테스트 계획 1절과 ADR-0047 표에서 옮겼고
 * 구현 상수(`OMIKUJI_GRADE_WEIGHTS`·`SHAKE_TARGET` 등)를 import 하지 않는다. 구현이 표를 잘못 바꿔도 이 값은 같이 움직이지 않는다.
 * 이 파일은 앱 모듈을 불러오지 않아 node·jsdom 시험이 모두 쓴다.
 */

/** 시각과 날짜. KST 2026-12-01 12:00 과 그 다음 날이다. */
export const T0 = "2026-12-01T03:00:00.000Z";
export const DAY0 = "2026-12-01";
export const T1 = "2026-12-02T03:00:00.000Z";
export const DAY1 = "2026-12-02";

export type Grade = "daeun" | "jungun" | "soun" | "botong" | "sohyung" | "junghyung" | "daehyung";

/** 단계 일곱, 흉 셋, 길·보통 넷. */
export const GRADES: readonly Grade[] = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"];
export const HYUNG: readonly Grade[] = ["sohyung", "junghyung", "daehyung"];
export const NON_HYUNG: readonly Grade[] = ["daeun", "jungun", "soun", "botong"];

/** PRD 확률표(백분율). */
export const EXPECT_PERCENT: Readonly<Record<Grade, number>> = {
  daeun: 3.75,
  jungun: 5.625,
  soun: 9.375,
  botong: 11.25,
  sohyung: 42,
  junghyung: 21,
  daehyung: 7,
};

/** `EXPECT_PERCENT` 에 1000 을 곱한 십만분율 정수 가중치다(독립 계산). */
export const EXPECT_UNITS: Readonly<Record<Grade, number>> = Object.fromEntries(
  GRADES.map((grade) => [grade, Math.round(EXPECT_PERCENT[grade] * 1000)]),
) as Record<Grade, number>;

/** 단계별 roll 구간 `[시작, 끝)` 이다. */
export const ROLL_RANGES: Readonly<Record<Grade, readonly [number, number]>> = {
  daeun: [0, 3750],
  jungun: [3750, 9375],
  soun: [9375, 18750],
  botong: [18750, 30000],
  sohyung: [30000, 72000],
  junghyung: [72000, 93000],
  daehyung: [93000, 100000],
};

/** 구간 경계 양옆 열네 값과 그 값이 가야 할 단계다. */
export const ROLL_BOUNDARIES: ReadonlyArray<readonly [number, Grade]> = [
  [0, "daeun"],
  [3749, "daeun"],
  [3750, "jungun"],
  [9374, "jungun"],
  [9375, "soun"],
  [18749, "soun"],
  [18750, "botong"],
  [29999, "botong"],
  [30000, "sohyung"],
  [71999, "sohyung"],
  [72000, "junghyung"],
  [92999, "junghyung"],
  [93000, "daehyung"],
  [99999, "daehyung"],
];

/** 뽑기(01) 화면 레지스트리 열둘이다(ux/keys.md 2절). */
export const REGISTRY_DRAW: readonly string[] = [
  "ux.epic_20261119_i2.01.remaining",
  "ux.epic_20261119_i2.01.sound_toggle",
  "ux.epic_20261119_i2.01.bucket",
  "ux.epic_20261119_i2.01.pulled_stick",
  "ux.epic_20261119_i2.01.gauge",
  "ux.epic_20261119_i2.01.shake_start",
  "ux.epic_20261119_i2.01.hold_draw",
  "ux.epic_20261119_i2.01.waiting_message",
  "ux.epic_20261119_i2.01.fail_message",
  "ux.epic_20261119_i2.01.retry_button",
  "ux.epic_20261119_i2.01.sold_out_message",
  "ux.epic_20261119_i2.01.last_result_link",
];

/** 결과(02) 화면 레지스트리 열셋이다. */
export const REGISTRY_RESULT: readonly string[] = [
  "ux.epic_20261119_i2.02.grade_name",
  "ux.epic_20261119_i2.02.result_art",
  "ux.epic_20261119_i2.02.ink_art",
  "ux.epic_20261119_i2.02.reading",
  "ux.epic_20261119_i2.02.today_task",
  "ux.epic_20261119_i2.02.save_image",
  "ux.epic_20261119_i2.02.save_status",
  "ux.epic_20261119_i2.02.share_button",
  "ux.epic_20261119_i2.02.copy_link",
  "ux.epic_20261119_i2.02.redraw",
  "ux.epic_20261119_i2.02.main_path",
  "ux.epic_20261119_i2.02.not_found_title",
  "ux.epic_20261119_i2.02.not_found_link",
];

/** 공유(03) 화면 레지스트리 일곱이다. */
export const REGISTRY_SHARE: readonly string[] = [
  "ux.epic_20261119_i2.03.shared_date",
  "ux.epic_20261119_i2.03.grade_name",
  "ux.epic_20261119_i2.03.ink_art",
  "ux.epic_20261119_i2.03.reading_summary",
  "ux.epic_20261119_i2.03.join_draw",
  "ux.epic_20261119_i2.03.not_found_title",
  "ux.epic_20261119_i2.03.not_found_link",
];

/** 레지스트리 32개 전체다. */
export const REGISTRY: readonly string[] = [...REGISTRY_DRAW, ...REGISTRY_RESULT, ...REGISTRY_SHARE];

/** 게이지 기대값이다(테스트 안 독립 식). 구현 상수가 아니라 이 식을 쓴다. */
export function expectedGauge(total: number, target: number): number {
  return Math.min(100, Math.floor((total / target) * 100));
}

/** 센서 표식 값이다. 요청에 이 글자가 실리면 안 된다. */
export const SENSOR_MARKS = ["7.123456", "-3.654321", "9.876543"] as const;

/**
 * 게이지에 쌓이는 값이 정확히 `total` 이 되는 흔들기 표본 열이다. 표본은 `total + 1` 개다.
 * 첫 표본은 기준이고 이후 표본마다 앞 표본과 벡터 크기 차이(4)에서 노이즈 바닥(3)을 뺀 1 이 쌓인다.
 * 짝수 번째는 x 가 0, 홀수 번째는 x 가 바닥 + 1 이고 y·z 는 늘 같아 차이가 정확히 0 이다.
 * y·z 에 센서 표식 값을 싣는다. 바닥은 구현의 `SHAKE_NOISE_FLOOR` 를 받는다(기본 3).
 */
export function shakeAmps(total: number, noiseFloor = 3): Array<{ x: number; y: number; z: number }> {
  const y = Number(SENSOR_MARKS[0]);
  const z = Number(SENSOR_MARKS[1]);
  return Array.from({ length: total + 1 }, (_, index) => ({ x: index % 2 === 0 ? 0 : noiseFloor + 1, y, z }));
}
