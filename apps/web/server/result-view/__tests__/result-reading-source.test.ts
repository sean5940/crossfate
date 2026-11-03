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
import type { ResultReading } from "../result-reading-source";
import { RESULT_READING_REFERENCE_TIME, getResultReadingSource } from "../result-reading-source";

// 한국 시간 해 경계의 바로 앞과 바로 뒤다.
const LAST_OF_2026 = "2026-12-31T23:59:59+09:00";
const FIRST_OF_2027 = "2027-01-01T00:00:00+09:00";

const savedTz = process.env.TZ;

beforeEach(() => {
  // 페이지가 넘기는 시각만 써야 한다. 시스템 시계는 엉뚱한 해에 둬서 몰래 읽으면 드러나게 한다.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2031-03-03T03:00:00Z"));
});
afterEach(() => {
  vi.useRealTimers();
  if (savedTz === undefined) delete process.env.TZ;
  else process.env.TZ = savedTz;
});

async function readAt(moment: string, locale: "ko" | "en" = "ko"): Promise<ResultReading> {
  const reading = await getResultReadingSource().reading("r-fixed", locale, new Date(moment));
  if (reading === null) throw new Error("읽기가 없다");
  return reading;
}

/** 올해 운세 요약 한 줄만 뺀 나머지 읽기 */
function withoutSummary(reading: ResultReading): Omit<ResultReading, "yearFortune"> {
  const rest: Partial<ResultReading> = { ...reading };
  delete rest.yearFortune;
  return rest as Omit<ResultReading, "yearFortune">;
}

function summaryText(reading: ResultReading): string {
  return reading.yearFortune.map((s) => s.text).join(" ");
}

describe("결과 읽기 원천의 기준 시각", () => {
  it("같은 한국 시간 해 안에서는 시각이 달라도 읽기 전체가 같다", async () => {
    const moments = ["2026-01-01T00:00:00+09:00", "2026-10-14T12:00:00+09:00", LAST_OF_2026];
    const readings = await Promise.all(moments.map((m) => readAt(m)));
    for (const reading of readings.slice(1)) expect(reading).toEqual(readings[0]);
    expect(summaryText(readings[0]!)).toContain("2026");
  });

  it("한국 시간 1월 1일 0시에 올해 운세 요약 한 줄만 바뀌고 유형 이름·판정·나머지 문장은 같다", async () => {
    const before = await readAt(LAST_OF_2026);
    const after = await readAt(FIRST_OF_2027);

    expect(summaryText(before)).toContain("2026");
    expect(summaryText(after)).toContain("2027");
    expect(summaryText(after)).not.toBe(summaryText(before));

    expect(after.typeBlock).toEqual(before.typeBlock);
    expect(after.typeBlock.name).toBeTruthy();
    expect(withoutSummary(after)).toEqual(withoutSummary(before));
  });

  it("런타임 시간대가 UTC 여도 해 경계는 한국 시간 1월 1일 0시다", async () => {
    for (const tz of ["UTC", "Pacific/Kiritimati", "Pacific/Pago_Pago", "Asia/Seoul"]) {
      process.env.TZ = tz;
      // 2026-12-31T15:00:00Z 가 한국 시간 2027-01-01 00:00:00 이다. UTC 로는 아직 2026년이다.
      const before = await readAt("2026-12-31T14:59:59.999Z");
      const after = await readAt("2026-12-31T15:00:00.000Z");
      expect(summaryText(before), tz).toContain("2026");
      expect(summaryText(after), tz).toContain("2027");
      expect(withoutSummary(after), tz).toEqual(withoutSummary(before));
    }
  });

  it("요약 밖의 읽기는 고정 기준 시각(옛 결과 페이지의 computeAll(stored.input))으로 만든다", async () => {
    const fromSource = await readAt(FIRST_OF_2027, "en");
    const expected = await buildResultReading(STORED.input, "en", RESULT_READING_REFERENCE_TIME, 2027);
    expect(fromSource).toEqual({ ...expected, resultId: "r-fixed" });
    expect(RESULT_READING_REFERENCE_TIME.toISOString()).toBe("2026-09-06T00:00:00.000Z");

    // 2026 년 안에서는 요약까지 옛 결과 페이지(고정 기준 시각 하나로 만든 읽기)와 같다.
    const in2026 = await readAt("2026-10-14T12:00:00+09:00", "en");
    const legacy = await buildResultReading(STORED.input, "en", RESULT_READING_REFERENCE_TIME);
    expect(in2026).toEqual({ ...legacy, resultId: "r-fixed" });
  });

  it("모르는 결과면 null 이다", async () => {
    expect(await getResultReadingSource().reading("r-none", "ko", new Date(FIRST_OF_2027))).toBeNull();
  });
});
