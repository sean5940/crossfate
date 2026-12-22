// @vitest-environment node
import { describe, expect, it } from "vitest";

import { DAILY_TEXTS } from "../../manse-texts";
import { dailyIljin, todayKst } from "../daily";

/** 갑술일에 태어난 입력. */
const GAP_DAY = { date: "1900-01-01" };

describe("오늘의 일진", () => {
  it("그날 간지와 태어난 날 천간의 관계와 글을 낸다", () => {
    expect(dailyIljin(GAP_DAY, "2027-02-01")).toMatchObject({
      ok: true,
      date: "2027-02-01",
      iljin: { stem: "신", branch: "해" },
      dayMaster: "갑",
      relation: "정관",
      relationLabel: "정관",
      text: DAILY_TEXTS.갑.신,
    });
  });

  // 서머타임 한 시간을 빼면 1987-07-09 밤 11시 30분이다. 7월 9일은 기, 10일은 경의 날이다.
  it("서머타임을 빼서 전날이 되면 전날 천간으로 본다", () => {
    const input = { date: "1987-07-10", time: "00:30", tzOffsetMinutes: 600, dstMinutes: 60 };
    expect(dailyIljin(input, "2027-02-01")).toMatchObject({ dayMaster: "기", relation: "식신" });
  });

  it.each([
    ["1900-02-30", "2027-02-01", "invalid_date"],
    ["1899-12-31", "2027-02-01", "out_of_range"],
    ["1900-01-01", "2027-02-30", "invalid_date"],
    ["1900-01-01", "2101-01-01", "out_of_range"],
  ])("출생일 %s 과 보는 날 %s 이면 %s 를 낸다", (birth, date, error) => {
    expect(dailyIljin({ date: birth }, date)).toEqual({ ok: false, error });
  });
});

describe("한국 날짜", () => {
  it("서울 자정에 바뀐다", () => {
    const seoulMidnight = Date.UTC(2027, 1, 1, 15);
    expect(todayKst(seoulMidnight - 1)).toBe("2027-02-01");
    expect(todayKst(seoulMidnight)).toBe("2027-02-02");
  });
});
