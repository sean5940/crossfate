// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다. 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));

// 저장된 입력 하나만 돌려주는 가짜 저장소다. 이 입력은 2026-12-31 과 2027-01-01 사이에서
// 지금 시각을 넘기면 유형 이름이 「그때그때 다른 돌 위의 황금 벌」→「종잡을 수 없는 돌 위의 황금 벌」로 바뀌었다.
const STORED = { input: { date: "1990-05-15", time: "14:30", gender: "male" as const } };
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) => (id === "r-fixed" ? STORED : null),
}));

import { buildResultReading } from "../result-reading";
import { RESULT_READING_REFERENCE_TIME, getResultReadingSource } from "../result-reading-source";

const MOMENTS = [
  "2026-10-14T12:00:00+09:00",
  "2026-12-31T23:59:59+09:00",
  "2027-01-01T00:00:00+09:00",
  "2027-06-01T12:00:00+09:00",
] as const;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("결과 읽기 원천의 기준 시각", () => {
  it("요청 시각이 해를 넘어가도 유형 이름과 모든 문장이 같다", async () => {
    const readings = [];
    for (const moment of MOMENTS) {
      vi.setSystemTime(new Date(moment));
      readings.push(await getResultReadingSource().reading("r-fixed", "ko"));
    }
    const names = readings.map((r) => r?.typeBlock.name);
    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
    for (const reading of readings.slice(1)) expect(reading).toEqual(readings[0]);
  });

  it("기준 시각은 엔진 기본값(옛 결과 페이지의 computeAll(stored.input))과 같다", async () => {
    vi.setSystemTime(new Date("2027-01-01T00:00:00+09:00"));
    const fromSource = await getResultReadingSource().reading("r-fixed", "en");
    const expected = await buildResultReading(STORED.input, "en", RESULT_READING_REFERENCE_TIME);
    expect(fromSource).toEqual({ ...expected, resultId: "r-fixed" });
    expect(RESULT_READING_REFERENCE_TIME.toISOString()).toBe("2026-09-06T00:00:00.000Z");
  });

  it("모르는 결과면 null 이다", async () => {
    expect(await getResultReadingSource().reading("r-none", "ko")).toBeNull();
  });
});
