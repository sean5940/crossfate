// @vitest-environment node
/** 오늘의 일진과 이번 주, 택일 보기의 값이 한국 날짜와 천문연구원 자료에 맞는지 본다. */
import { readFileSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { iljinOf, iljinWeek, nowInKorea, taekilSample } from "../first-look";

/** 천문연구원 음양력 자료에서 옮긴 하루들이다. */
const KASI = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, "../../../../../test/acceptance/manse-daily-taekil/fixtures/kasi-samples.json"), "utf8"),
) as { date: string; iljin: string }[];

afterEach(() => {
  vi.useRealTimers();
});

describe("오늘", () => {
  it.each([
    ["2026-12-31T14:59:59Z", "2026-12-31"],
    ["2026-12-31T15:00:00Z", "2027-01-01"],
    ["2027-01-01T14:59:59Z", "2027-01-01"],
  ])("%s 는 한국에서 %s 다", (now, today) => {
    vi.useFakeTimers({ now: new Date(now) });
    expect(nowInKorea()).toBe(today);
  });

  it("일진이 천문연구원 자료와 같다", () => {
    expect(KASI.length).toBeGreaterThan(10);
    const differ = KASI.filter(({ date, iljin }) => {
      const { stem, branch } = iljinOf(date).pillar;
      return `${stem}${branch}` !== iljin;
    });
    expect(differ).toEqual([]);
  });
});

describe("이번 주", () => {
  it.each([
    ["2026-12-21", "2026-12-21"],
    ["2026-12-27", "2026-12-21"],
    ["2027-01-01", "2026-12-28"],
    ["2027-01-04", "2027-01-04"],
  ])("%s 이 든 주는 월요일 %s 에 시작하는 이레다", (today, monday) => {
    const week = iljinWeek(today).map(({ date }) => date);
    expect(week).toHaveLength(7);
    expect(week[0]).toBe(monday);
    expect(week).toContain(today);
  });
});

describe("택일 보기", () => {
  it("세 해 동안 어느 날에 열어도 다음 달 뒤의 고른 날이 있는 달을 보인다", () => {
    for (let month = 0; month < 36; month += 1) {
      for (const day of [1, 28]) {
        const today = new Date(Date.UTC(2026, 11 + month, day)).toISOString().slice(0, 10);
        const sample = taekilSample(today);
        expect(sample.month > today.slice(0, 7), today).toBe(true);
        expect(sample.picked.picks.length, today).toBeGreaterThan(0);
        // 이사는 손 없는 날만 고른다.
        expect(sample.picked.picks.every(({ sonFree }) => sonFree), today).toBe(true);
      }
    }
  });
});
