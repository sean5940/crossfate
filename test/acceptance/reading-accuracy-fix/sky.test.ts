/** 달·태양 황경과 상승궁(TC-008·010). */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReadingBaseDump, ReferenceSet } from "@/test-support/reading-accuracy";

import { MOON_TOLERANCE_DEG, SEOUL, compareMoon, distanceToSignBoundary, loadReadingAccuracy, type MoonRow } from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const DAY_MS = 86_400_000;

/** 테스트 계획 2.2 의 고른 시각 240개다. */
const EVEN_TIMES: readonly number[] = Array.from(
  { length: 240 },
  (_, i) =>
    Date.UTC(1920, 0, 1) + Math.floor((i * 40542) / 239) * DAY_MS + ((i * 5) % 24) * 3_600_000 + ((i * 17) % 60) * 60_000,
);

let restoreNetwork: () => void = () => undefined;
let baseDump: ReadingBaseDump;
let reference: ReferenceSet<MoonRow>;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  baseDump = await support.loadBaseDump();
  reference = await support.loadReferenceSet<MoonRow>("moon-longitudes");
});

afterAll(() => restoreNetwork());

describe("하늘 위치", () => {
  it("TC-reading-accuracy-fix-008 달 황경이 기준값과 0.5도 안에서 맞고 경계에서 먼 달 별자리가 모두 같다", async () => {
    const times = new Set(reference.values.map(({ utc }) => Date.parse(utc)));
    expect(EVEN_TIMES.filter((time) => !times.has(time)), "묶음에 없는 고른 시각").toEqual([]);
    const even = new Set(EVEN_TIMES);
    const boundaries = reference.values
      .filter(({ utc, longitude }) => !even.has(Date.parse(utc)) && distanceToSignBoundary(longitude) <= MOON_TOLERANCE_DEG)
      .map(({ longitude }) => Math.round(longitude / 30) % 12);
    expect([...new Set(boundaries)].sort((a, b) => a - b), "경계 근처 시각이 덮는 별자리 경계").toEqual(
      Array.from({ length: 12 }, (_, index) => index),
    );

    const moon = await compareMoon(reference.values);
    console.log(`TC-reading-accuracy-fix-008 최대 오차 ${moon.maxError.toFixed(4)}도, 시각 ${moon.maxErrorAt}`);
    expect(moon.signCompared, "별자리까지 견준 시각 수").toBeGreaterThan(0);
    expect.soft(moon.tooFar, "0.5도 넘게 벌어진 시각").toEqual([]);
    expect.soft(moon.wrongSign, "별자리가 다른 시각").toEqual([]);
  });

  it("TC-reading-accuracy-fix-010 기준 시각의 태양 황경과 상승궁이 바꾸기 전과 같다", async () => {
    const { ascendantAt, sunLongitudeAt } = await loadReadingAccuracy();
    expect(baseDump.moonTimes.map(({ utc }) => Date.parse(utc)).sort(), "덤프의 시각이 기준 시각과 같다").toEqual(
      reference.values.map(({ utc }) => Date.parse(utc)).sort(),
    );
    // 덤프를 뽑은 기계와 부동소수 끝자리가 다를 수 있어 원 위 거리 1e-9 도까지 같은 값으로 본다(ADR-0073 2.12).
    // 0~360 도 밖의 값은 거리가 음수로 나와 거저 통과할 수 있으므로 무한히 멀다고 본다.
    const onCircle = (angle: number) => angle >= 0 && angle <= 360;
    const distance = (a: number, b: number) =>
      onCircle(a) && onCircle(b) ? Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) : Number.POSITIVE_INFINITY;
    const changed = baseDump.moonTimes.flatMap(({ utc, sun, asc }) => {
      const at = new Date(utc);
      const actual = { sun: sunLongitudeAt(at), asc: ascendantAt(at, SEOUL.lat, SEOUL.lon) };
      const gap = { sun: distance(actual.sun, sun), asc: distance(actual.asc, asc) };
      if (gap.sun <= 1e-9 && gap.asc <= 1e-9) return [];
      return [`${utc}: 태양 덤프 ${sun}, 지금 ${actual.sun}(차이 ${gap.sun}) / 상승궁 덤프 ${asc}, 지금 ${actual.asc}(차이 ${gap.asc})`];
    });
    expect(changed, `태양 황경이나 상승궁이 바뀐 시각 ${changed.length}건. 첫 시각: ${changed[0] ?? "없음"}`).toEqual([]);
  });
});
