/**
 * 삭 시각과 중기 시각.
 *
 * 음력의 한 달은 삭(달이 해와 같은 방향에 오는 순간)이 든 날에서 시작한다.
 * 날짜 경계를 가르려면 삭 시각이 몇 시인지까지 알아야 해서, 달 위치를
 * 근사한 값으로는 모자란다. 오차가 서른 분만 나도 자정 근처에서 하루가
 * 밀린다.
 *
 * 그래서 삭만은 Meeus 의 삭망 공식으로 따로 구한다. 오차가 몇 분 수준이다.
 */

import { DEG, normalizeDegrees } from "../julian";

/** 삭에서 다음 삭까지의 평균 길이. */
const SYNODIC_MONTH = 29.53058886;

/**
 * k 번째 삭의 시각을 율리우스일로 구한다.
 *
 * k 는 2000년 1월 6일 삭을 0으로 세는 값이다. 음수면 그 이전이다.
 */
export function newMoonJde(k: number): number {
  const t = k / 1236.85;
  const t2 = t * t;
  const t3 = t2 * t;
  const t4 = t3 * t;

  // 평균 삭.
  let jde =
    2451550.09766 +
    SYNODIC_MONTH * k +
    0.00015437 * t2 -
    0.00000015 * t3 +
    0.00000000073 * t4;

  // 지구 궤도의 이심률 보정.
  const e = 1 - 0.002516 * t - 0.0000074 * t2;

  // 태양의 평균 근점이각.
  const m = normalizeDegrees(2.5534 + 29.1053567 * k - 0.0000014 * t2 - 0.00000011 * t3) * DEG;
  // 달의 평균 근점이각.
  const mp = normalizeDegrees(201.5643 + 385.81693528 * k + 0.0107582 * t2 + 0.00001238 * t3) * DEG;
  // 달의 위도 인수.
  const f = normalizeDegrees(160.7108 + 390.67050284 * k - 0.0016118 * t2 - 0.00000227 * t3) * DEG;
  // 달 궤도의 승교점.
  const omega = normalizeDegrees(124.7746 - 1.56375588 * k + 0.0020672 * t2 + 0.00000215 * t3) * DEG;

  // 주요 주기항. 큰 것부터 열넷을 쓴다.
  jde +=
    -0.4072 * Math.sin(mp) +
    0.17241 * e * Math.sin(m) +
    0.01608 * Math.sin(2 * mp) +
    0.01039 * Math.sin(2 * f) +
    0.00739 * e * Math.sin(mp - m) -
    0.00514 * e * Math.sin(mp + m) +
    0.00208 * e * e * Math.sin(2 * m) -
    0.00111 * Math.sin(mp - 2 * f) -
    0.00057 * Math.sin(mp + 2 * f) +
    0.00056 * e * Math.sin(2 * mp + m) -
    0.00042 * Math.sin(3 * mp) +
    0.00042 * e * Math.sin(m + 2 * f) +
    0.00038 * e * Math.sin(m - 2 * f) -
    0.00024 * e * Math.sin(2 * mp - m) -
    0.00017 * Math.sin(omega);

  return jde;
}

/**
 * 지구시(TT)와 세계시(UT)의 차이 ΔT(초). `year` 는 소수 해다.
 *
 * Espenak·Meeus 의 구간 다항식(NASA 「Polynomial Expressions for Delta T」)에서
 * 1920년부터의 구간만 쓴다. 그 앞은 1920년 값으로 두고 2050년 뒤는 마지막 식을 잇는다.
 */
export function deltaTSeconds(year: number): number {
  if (year < 1941) {
    const t = Math.max(year, 1920) - 1920;
    return 21.2 + 0.84493 * t - 0.0761 * t ** 2 + 0.0020936 * t ** 3;
  }
  if (year < 1961) {
    const t = year - 1950;
    return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547;
  }
  if (year < 1986) {
    const t = year - 1975;
    return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718;
  }
  const t = year - 2000;
  if (year < 2005) {
    return (
      63.86 +
      0.3345 * t -
      0.060374 * t ** 2 +
      0.0017275 * t ** 3 +
      0.000651814 * t ** 4 +
      0.00002373599 * t ** 5
    );
  }
  return 62.92 + 0.32217 * t + 0.005589 * t ** 2;
}

/** 한 해에 드는 삭의 개수. `newMoonJde` 의 k 를 소수 해로 옮길 때 쓴다. */
const NEW_MOONS_PER_YEAR = 12.3685;

/** k 번째 삭의 세계시. 유닉스 밀리초(소수 포함)다. */
export function newMoonUtMs(k: number): number {
  const ttMs = (newMoonJde(k) - 2_440_587.5) * 86_400_000;
  return ttMs - deltaTSeconds(2000 + k / NEW_MOONS_PER_YEAR) * 1000;
}

/** 한국 음력이 날짜를 가르는 오프셋의 이력. `from` 은 그 오프셋을 쓰기 시작한 양력 날짜다. */
export const LUNAR_DAY_OFFSET_HISTORY: readonly { from: string; offsetMinutes: number }[] = [
  { from: "1900-01-01", offsetMinutes: 540 },
];

/** 그 순간에 음력 날짜를 가르던 오프셋(분). 이력보다 앞선 순간은 첫 줄로 읽는다. */
export function lunarDayOffsetMinutes(utcMs: number): number {
  let offset = LUNAR_DAY_OFFSET_HISTORY[0]!.offsetMinutes;
  for (const { from, offsetMinutes } of LUNAR_DAY_OFFSET_HISTORY) {
    // 시작 날짜의 자정도 그 줄의 오프셋으로 센다.
    if (utcMs >= Date.parse(`${from}T00:00:00Z`) - offsetMinutes * 60_000) offset = offsetMinutes;
  }
  return offset;
}

/** 주어진 율리우스일 언저리의 삭 순번을 어림한다. */
export function approximateK(jd: number): number {
  return Math.floor((jd - 2451550.09766) / SYNODIC_MONTH);
}

/**
 * 태양의 황경이 주어진 각도가 되는 시각.
 *
 * 절기를 찾는 데 쓴다. 황경이 30도의 배수가 되는 순간이 중기이고, 음력에서
 * 윤달을 정할 때 이 중기가 든 달인지 아닌지를 본다.
 */
export function solarLongitudeTime(targetDeg: number, guessJd: number): number {
  let jd = guessJd;

  // 태양은 하루에 약 0.9856도 움직인다. 그 비율로 좁혀 나간다.
  for (let i = 0; i < 30; i += 1) {
    const n = jd - 2451545.0;
    const meanLon = 280.46 + 0.9856474 * n;
    const meanAnomaly = (357.528 + 0.9856003 * n) * DEG;
    const lon = normalizeDegrees(
      meanLon + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly),
    );

    let diff = normalizeDegrees(targetDeg - lon);
    if (diff > 180) diff -= 360;

    if (Math.abs(diff) < 0.000001) break;
    jd += diff / 0.9856474;
  }

  return jd;
}
