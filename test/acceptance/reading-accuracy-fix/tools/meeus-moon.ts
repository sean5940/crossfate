/**
 * 달 황경 기준값을 뽑는 도구다. Meeus 「Astronomical Algorithms」 2판 47장의 주기항 표 47.A·47.B 를 모두 쓴다.
 * 시험 대상과 섞이지 않게 제품 코드를 import 하지 않는다. 시계와 난수도 읽지 않아 돌릴 때마다 같은 파일이 나온다.
 *
 * 사용법: `node test/acceptance/reading-accuracy-fix/tools/meeus-moon.ts --out <기준값 json> [--times-out <시각 목록 json>]`
 * 시각 목록은 바꾸기 전 덤프(`apps/web/scripts/dump-reading-base.ts --moon-times`)에 넘기는 파일이다.
 */

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const SOURCE = "Meeus Astronomical Algorithms 2nd ed. ch.47 full periodic terms";
/** 이 도구로 값을 뽑은 날. 다시 뽑으면 함께 고친다. */
const EXTRACTED_AT = "2026-12-22";

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

/** 표 47.A. 칸은 D, M, M', F, 황경 계수(sin, 1e-6 도), 거리 계수(cos, 1e-3 km)다. */
const TABLE_47A: readonly (readonly [number, number, number, number, number, number])[] = [
  [0, 0, 1, 0, 6288774, -20905355],
  [2, 0, -1, 0, 1274027, -3699111],
  [2, 0, 0, 0, 658314, -2955968],
  [0, 0, 2, 0, 213618, -569925],
  [0, 1, 0, 0, -185116, 48888],
  [0, 0, 0, 2, -114332, -3149],
  [2, 0, -2, 0, 58793, 246158],
  [2, -1, -1, 0, 57066, -152138],
  [2, 0, 1, 0, 53322, -170733],
  [2, -1, 0, 0, 45758, -204586],
  [0, 1, -1, 0, -40923, -129620],
  [1, 0, 0, 0, -34720, 108743],
  [0, 1, 1, 0, -30383, 104755],
  [2, 0, 0, -2, 15327, 10321],
  [0, 0, 1, 2, -12528, 0],
  [0, 0, 1, -2, 10980, 79661],
  [4, 0, -1, 0, 10675, -34782],
  [0, 0, 3, 0, 10034, -23210],
  [4, 0, -2, 0, 8548, -21636],
  [2, 1, -1, 0, -7888, 24208],
  [2, 1, 0, 0, -6766, 30824],
  [1, 0, -1, 0, -5163, -8379],
  [1, 1, 0, 0, 4987, -16675],
  [2, -1, 1, 0, 4036, -12831],
  [2, 0, 2, 0, 3994, -10445],
  [4, 0, 0, 0, 3861, -11650],
  [2, 0, -3, 0, 3665, 14403],
  [0, 1, -2, 0, -2689, -7003],
  [2, 0, -1, 2, -2602, 0],
  [2, -1, -2, 0, 2390, 10056],
  [1, 0, 1, 0, -2348, 6322],
  [2, -2, 0, 0, 2236, -9884],
  [0, 1, 2, 0, -2120, 5751],
  [0, 2, 0, 0, -2069, 0],
  [2, -2, -1, 0, 2048, -4950],
  [2, 0, 1, -2, -1773, 4130],
  [2, 0, 0, 2, -1595, 0],
  [4, -1, -1, 0, 1215, -3958],
  [0, 0, 2, 2, -1110, 0],
  [3, 0, -1, 0, -892, 3258],
  [2, 1, 1, 0, -810, 2616],
  [4, -1, -2, 0, 759, -1897],
  [0, 2, -1, 0, -713, -2117],
  [2, 2, -1, 0, -700, 2354],
  [2, 1, -2, 0, 691, 0],
  [2, -1, 0, -2, 596, 0],
  [4, 0, 1, 0, 549, -1423],
  [0, 0, 4, 0, 537, -1117],
  [4, -1, 0, 0, 520, -1571],
  [1, 0, -2, 0, -487, -1739],
  [2, 1, 0, -2, -399, 0],
  [0, 0, 2, -2, -381, -4421],
  [1, 1, 1, 0, 351, 0],
  [3, 0, -2, 0, -340, 0],
  [4, 0, -3, 0, 330, 0],
  [2, -1, 2, 0, 327, 0],
  [0, 2, 1, 0, -323, 1165],
  [1, 1, -1, 0, 299, 0],
  [2, 0, 3, 0, 294, 0],
  [2, 0, -1, -2, 0, 8752],
];

/** 표 47.B. 칸은 D, M, M', F, 황위 계수(sin, 1e-6 도)다. 황경에는 쓰지 않고 예제 47.a 로 셈을 확인할 때 쓴다. */
const TABLE_47B: readonly (readonly [number, number, number, number, number])[] = [
  [0, 0, 0, 1, 5128122],
  [0, 0, 1, 1, 280602],
  [0, 0, 1, -1, 277693],
  [2, 0, 0, -1, 173237],
  [2, 0, -1, 1, 55413],
  [2, 0, -1, -1, 46271],
  [2, 0, 0, 1, 32573],
  [0, 0, 2, 1, 17198],
  [2, 0, 1, -1, 9266],
  [0, 0, 2, -1, 8822],
  [2, -1, 0, -1, 8216],
  [2, 0, -2, -1, 4324],
  [2, 0, 1, 1, 4200],
  [2, 1, 0, -1, -3359],
  [2, -1, -1, 1, 2463],
  [2, -1, 0, 1, 2211],
  [2, -1, -1, -1, 2065],
  [0, 1, -1, -1, -1870],
  [4, 0, -1, -1, 1828],
  [0, 1, 0, 1, -1794],
  [0, 0, 0, 3, -1749],
  [0, 1, -1, 1, -1565],
  [1, 0, 0, 1, -1491],
  [0, 1, 1, 1, -1475],
  [0, 1, 1, -1, -1410],
  [0, 1, 0, -1, -1344],
  [1, 0, 0, -1, -1335],
  [0, 0, 3, 1, 1107],
  [4, 0, 0, -1, 1021],
  [4, 0, -1, 1, 833],
  [0, 0, 1, -3, 777],
  [4, 0, -2, 1, 671],
  [2, 0, 0, -3, 607],
  [2, 0, 2, -1, 596],
  [2, -1, 1, -1, 491],
  [2, 0, -2, 1, -451],
  [0, 0, 3, -1, 439],
  [2, 0, 2, 1, 422],
  [2, 0, -3, -1, 421],
  [2, 1, -1, 1, -366],
  [2, 1, 0, 1, -351],
  [4, 0, 0, 1, 331],
  [2, -1, 1, 1, 315],
  [2, -2, 0, -1, 302],
  [0, 0, 1, 3, -283],
  [2, 1, 1, -1, -229],
  [1, 1, 0, -1, 223],
  [1, 1, 0, 1, 223],
  [0, 1, -2, -1, -220],
  [2, 1, -1, -1, -220],
  [1, 0, 1, 1, -185],
  [2, -1, -2, -1, 181],
  [0, 1, 2, 1, -177],
  [4, 0, -2, -1, 176],
  [4, -1, -1, -1, 166],
  [1, 0, 1, -1, -164],
  [4, 0, 1, -1, 132],
  [1, 0, -1, -1, -119],
  [4, -1, 0, -1, 115],
  [2, -2, 0, 1, 107],
];

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180);
const mod360 = (degrees: number) => ((degrees % 360) + 360) % 360;

/** 역학시 율리우스일의 달 위치. 황경은 그날의 평균 분점 기준이고 장동을 더하지 않은 값이다. */
function moonAt(jde: number) {
  const t = (jde - 2_451_545) / 36_525;
  const meanLongitude = 218.3164477 + 481267.88123421 * t - 0.0015786 * t ** 2 + t ** 3 / 538841 - t ** 4 / 65194000;
  const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t ** 2 + t ** 3 / 545868 - t ** 4 / 113065000;
  const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t ** 2 + t ** 3 / 24490000;
  const mp = 134.9633964 + 477198.8675055 * t + 0.0087414 * t ** 2 + t ** 3 / 69699 - t ** 4 / 14712000;
  const f = 93.272095 + 483202.0175233 * t - 0.0036539 * t ** 2 - t ** 3 / 3526000 + t ** 4 / 863310000;
  const a1 = 119.75 + 131.849 * t;
  const a2 = 53.09 + 479264.29 * t;
  const a3 = 313.45 + 481266.484 * t;
  /** 지구 궤도 이심률 보정. M 의 배수만큼 거듭 곱한다. */
  const e = 1 - 0.002516 * t - 0.0000074 * t ** 2;

  let sumL = 3958 * sin(a1) + 1962 * sin(meanLongitude - f) + 318 * sin(a2);
  let sumR = 0;
  for (const [cd, cm, cmp, cf, l, r] of TABLE_47A) {
    const argument = cd * d + cm * m + cmp * mp + cf * f;
    const scale = e ** Math.abs(cm);
    sumL += l * scale * sin(argument);
    sumR += r * scale * cos(argument);
  }
  let sumB =
    -2235 * sin(meanLongitude) + 382 * sin(a3) + 175 * sin(a1 - f) + 175 * sin(a1 + f) +
    127 * sin(meanLongitude - mp) - 115 * sin(meanLongitude + mp);
  for (const [cd, cm, cmp, cf, b] of TABLE_47B) {
    sumB += b * e ** Math.abs(cm) * sin(cd * d + cm * m + cmp * mp + cf * f);
  }
  return { sumL, sumB, sumR, longitude: mod360(meanLongitude + sumL / 1e6) };
}

/** 책의 예제 47.a(1992-04-12 0시 역학시). 세 합이 책의 값과 맞아야 표를 바르게 옮긴 것이다. */
function assertExample47a() {
  const { sumL, sumB, sumR, longitude } = moonAt(2_448_724.5);
  const actual = [Math.round(sumL), Math.round(sumB), Math.round(sumR), longitude.toFixed(6)].join(" ");
  const expected = "-1127527 -3229126 -16590875 133.162655";
  if (actual !== expected) throw new Error(`예제 47.a 와 다르다: ${actual} (책 ${expected})`);
}

/** 역학시와 세계시의 차(초). Espenak·Meeus 다항식 가운데 1920~2050 구간이다. */
function deltaT(year: number): number {
  if (year < 1941) {
    const t = year - 1920;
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
    return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  return 62.92 + 0.32217 * t + 0.005589 * t ** 2;
}

/** 황경 장동(도). 22장의 짧은 식이라 0.5 초각까지 맞는다. */
function nutation(jde: number): number {
  const t = (jde - 2_451_545) / 36_525;
  const node = 125.04452 - 1934.136261 * t;
  const sun = 280.4665 + 36000.7698 * t;
  const moon = 218.3165 + 481267.8813 * t;
  return (-17.2 * sin(node) - 1.32 * sin(2 * sun) - 0.23 * sin(2 * moon) + 0.21 * sin(2 * node)) / 3600;
}

/** 세계시 시각의 달 겉보기 황경. */
function apparentLongitude(ms: number): number {
  const jd = ms / DAY_MS + 2_440_587.5;
  const year = 2000 + (jd - 2_451_544.5) / 365.25;
  const jde = jd + deltaT(year) / 86_400;
  return mod360(moonAt(jde).longitude + nutation(jde));
}

/** 테스트 계획 2.2 의 고른 시각 240개. */
function evenTimes(): number[] {
  return Array.from(
    { length: 240 },
    (_, i) =>
      Date.UTC(1920, 0, 1) +
      Math.floor((i * 40_542) / 239) * DAY_MS +
      ((i * 5) % 24) * HOUR_MS +
      ((i * 17) % 60) * 60_000,
  );
}

/** 별자리 경계 열둘마다 하나씩. 경계 k 는 1924 + 9k 년부터 한 시간씩 보며 처음 0.4도 안에 든 시각이다. */
function boundaryTimes(): number[] {
  return Array.from({ length: 12 }, (_, k) => {
    for (let ms = Date.UTC(1924 + 9 * k, 0, 1); ; ms += HOUR_MS) {
      const gap = Math.abs(apparentLongitude(ms) - 30 * k);
      if (Math.min(gap, 360 - gap) < 0.4) return ms;
    }
  });
}

const { values: args } = parseArgs({ options: { out: { type: "string" }, "times-out": { type: "string" } } });
if (args.out === undefined) throw new Error("--out <json 경로> 가 필요하다.");
assertExample47a();

const values = [...evenTimes(), ...boundaryTimes()].map((ms) => ({
  utc: new Date(ms).toISOString(),
  longitude: Number(apparentLongitude(ms).toFixed(6)),
}));
writeFileSync(args.out, `${JSON.stringify({ source: SOURCE, extractedAt: EXTRACTED_AT, values }, null, 2)}\n`);
if (args["times-out"] !== undefined) {
  writeFileSync(args["times-out"], `${JSON.stringify(values.map(({ utc }) => ({ utc })))}\n`);
}
console.log(`달 황경 기준값 ${values.length}개를 썼다: ${args.out}`);
