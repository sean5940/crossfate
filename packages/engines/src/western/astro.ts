/**
 * 천체 위치 계산.
 *
 * 천체력 파일 없이 근사식으로 구한다. 별자리 한 칸이 30도이므로 태양은
 * 0.01도, 달은 0.5도 안쪽 오차면 판정에 지장이 없다. 정밀 점성술이 목적이
 * 아니라 별자리와 상승궁을 가르는 것이 목적이다.
 */

import { DEG, daysSinceJ2000, normalizeDegrees } from "../julian";

/** 황도 경사각. 세기당 변화를 반영한다. */
export function obliquity(n: number): number {
  return 23.439291 - 0.0000003563 * n;
}

/**
 * 태양의 황경.
 *
 * Meeus의 저정밀 공식. 1950년부터 2050년 사이에서 오차 0.01도 이내다.
 */
export function sunLongitude(jd: number): number {
  const n = daysSinceJ2000(jd);
  const meanLon = 280.46 + 0.9856474 * n;
  const meanAnomaly = (357.528 + 0.9856003 * n) * DEG;
  return normalizeDegrees(
    meanLon + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly),
  );
}

/**
 * 달의 황경.
 *
 * 주요 항 몇 개만 쓴 근사식이라 1920~2030년에서 오차를 0.5도 안으로 본다.
 * 별자리 경계에서 한 시간쯤 차이가 날 수 있고 그 한계는 화면에서 밝힌다.
 */
export function moonLongitude(jd: number): number {
  const n = daysSinceJ2000(jd);
  const meanLon = 218.316 + 13.176396 * n;
  const meanAnomaly = (134.963 + 13.064993 * n) * DEG;
  /** 달이 태양에서 떨어진 평균 이각. */
  const elongation = (297.8502 + 12.190749 * n) * DEG;
  const sunAnomaly = (357.528 + 0.9856003 * n) * DEG;

  return normalizeDegrees(
    meanLon +
      6.289 * Math.sin(meanAnomaly) -
      1.274 * Math.sin(meanAnomaly - 2 * elongation) +
      0.658 * Math.sin(2 * elongation) -
      0.186 * Math.sin(sunAnomaly),
  );
}

/** 그리니치 평균 항성시를 도 단위로 구한다. */
export function greenwichSiderealTime(jd: number): number {
  const n = daysSinceJ2000(jd);
  return normalizeDegrees(280.46061837 + 360.98564736629 * n);
}

/**
 * 상승궁의 황경.
 *
 * 출생 시각의 동쪽 지평선이 황도와 만나는 지점이다. 출생 시각과 좌표가
 * 둘 다 있어야 의미가 있고, 시각이 4분만 달라져도 1도가 움직인다.
 */
export function ascendant(jd: number, lat: number, lon: number): number {
  const n = daysSinceJ2000(jd);
  const ramc = normalizeDegrees(greenwichSiderealTime(jd) + lon) * DEG;
  const eps = obliquity(n) * DEG;
  const latRad = lat * DEG;

  const y = Math.cos(ramc);
  const x = -(
    Math.sin(ramc) * Math.cos(eps) +
    Math.tan(latRad) * Math.sin(eps)
  );

  return normalizeDegrees(Math.atan2(y, x) / DEG);
}
