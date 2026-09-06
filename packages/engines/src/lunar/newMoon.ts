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
