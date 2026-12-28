/** 베트남어 띠 기준 글의 표와 셈을 베트남 설(Tết)과 베트남 시각의 입춘으로 다시 얻어 견준다. */
import { BRANCHES, computePillars, lunarCalendarOffset, solarToLunar } from "@crossfate/engines";
import { yearTurn } from "@crossfate/engines/birth-year";
import { describe, expect, it } from "vitest";

import { dateToolScreenCopy } from "@/content/date-tools";
import { getGuideArticles } from "@/server/guides/guide-source";

const DAY_MS = 86_400_000;
const FIRST_YEAR = 1940;
const LAST_YEAR = 2030;
const TABLE_YEARS = Array.from({ length: 11 }, (_, index) => 2020 + index);
const HANOI = { lat: 21.025, lon: 105.841, tzOffsetMinutes: 420, place: { country: "VN", city: 1581130, name: "Hà Nội", tz: "Asia/Bangkok" } };
const NAMES = dateToolScreenCopy("vi").names;

interface Day {
  year: number;
  month: number;
  day: number;
}

const body = getGuideArticles().find(({ lang, slug }) => lang === "vi" && slug === "zodiac-year-cutoff")?.body ?? [];
const text = body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");
const tables = body.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const stamp = ({ year, month, day }: Day) => Date.UTC(year, month - 1, day);
const dayAt = (ms: number): Day => {
  const at = new Date(ms);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
};
const label = ({ month, day }: Omit<Day, "year">) => `${day}/${month}`;
const sign = (branch: number) => `Tuổi ${NAMES.branches[BRANCHES[branch]!]}`;

const turnOf = (year: number) => yearTurn(year, "vietnamese", lunarCalendarOffset("vietnamese", year));
type Turn = ReturnType<typeof turnOf>;
const turns = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => turnOf(FIRST_YEAR + index));
const gapOf = (turn: Turn) => (stamp(turn.ipchun.date) - stamp(turn.newYear)) / DAY_MS;

/** 설로 센 띠와 입춘으로 센 띠. 입춘날은 시각을 봐야 해서 부르지 않는다. */
function signsOf(turn: Turn, day: Day) {
  const at = (from: Day) => sign((stamp(day) >= stamp(from) ? turn.ganji : turn.previousGanji).branch);
  return { byTet: at(turn.newYear), byIpchun: at(turn.ipchun.date) };
}

function splitDays(turn: Turn): readonly Day[] {
  const days = Array.from({ length: 70 }, (_, index) => dayAt(Date.UTC(turn.year, 0, 1) + index * DAY_MS));
  return days.filter((day) => {
    if (stamp(day) === stamp(turn.ipchun.date)) return false;
    const { byTet, byIpchun } = signsOf(turn, day);
    return byTet !== byIpchun;
  });
}

describe("베트남어 띠 기준 글의 셈", () => {
  it("둘째 표는 2020년부터 2030년까지의 설과 입춘이다", () => {
    expect(tables[1]).toEqual(TABLE_YEARS.map((year) => {
      const turn = turnOf(year);
      return [`${year}`, label(turn.newYear), label(turn.ipchun.date), gapOf(turn) > 0 ? "Tết" : "Lập Xuân"];
    }));
  });

  it("첫 표는 두 띠가 다른 생일의 처음과 끝이다", () => {
    expect(tables[0]).toEqual(TABLE_YEARS.map((year) => {
      const turn = turnOf(year);
      const days = splitDays(turn);
      const [first, last] = [days[0]!, days.at(-1)!];
      expect((stamp(last) - stamp(first)) / DAY_MS + 1).toBe(days.length);
      const range = days.length === 1 ? `Chỉ ${label(first)}/${year}` : `${label(first)}–${label(last)}/${year}`;
      const { byTet, byIpchun } = signsOf(turn, first);
      return [range, byTet, byIpchun];
    }));
  });

  it("입춘은 2027년까지 한국천문연구원 자료이고 2028년부터 우리 셈이다", () => {
    for (const year of TABLE_YEARS) expect(turnOf(year).ipchun.basis).toBe(year <= 2027 ? "kasi" : "computed");
  });

  it("아흔한 해의 설 범위와 먼저 온 쪽과 띠가 둘인 날의 수가 맞다", () => {
    const order = [...turns].sort((a, b) => a.newYear.month * 100 + a.newYear.day - (b.newYear.month * 100 + b.newYear.day));
    expect(text).toContain(`Tết sớm nhất là ngày ${label(order[0]!.newYear)} và muộn nhất là ngày ${label(order.at(-1)!.newYear)}.`);
    const before = turns.filter((turn) => gapOf(turn) > 0).length;
    const after = turns.filter((turn) => gapOf(turn) < 0).length;
    expect(text).toContain(`Trong ${turns.length} năm, Tết đến trước ${before} lần và Lập Xuân đến trước ${after} lần.`);
    const same = turns.filter((turn) => gapOf(turn) === 0).map(({ year }) => `năm ${year}`);
    expect(text.toLowerCase()).toContain(`${same.join(" và ")}, hai ngày trùng nhau.`);

    const total = (Date.UTC(LAST_YEAR + 1, 0, 1) - Date.UTC(FIRST_YEAR, 0, 1)) / DAY_MS;
    const between = turns.reduce((sum, turn) => sum + splitDays(turn).length, 0);
    expect(text).toContain(`${turns.length} năm ấy có ${total.toLocaleString("de-DE")} ngày thì chỉ ${between} ngày như vậy.`);
    expect(text).toContain(`Cứ khoảng ${Math.round(total / between)} ngày`);
  });

  it("입춘 날짜마다 센 해의 수가 맞다", () => {
    const on = (day: number) => turns.filter(({ ipchun }) => ipchun.date.month === 2 && ipchun.date.day === day).map(({ year }) => year);
    expect(on(3).length + on(4).length + on(5).length).toBe(turns.length);
    expect(text).toContain(`có ${on(4).length} năm rơi vào ngày 4/2. Có ${on(5).length} năm rơi vào ngày 5/2, lần cuối là năm ${on(5).at(-1)}.`);
    expect(text).toContain(`Có ${on(3).length} năm rơi vào ngày 3/2, là các năm ${on(3).slice(0, -1).join(", ")} và ${on(3).at(-1)}.`);
  });

  it("지어낸 두 생일의 띠와 베트남 음력이 맞다", () => {
    const [y1993, y2027] = [turnOf(1993), turnOf(2027)];
    expect(signsOf(y1993, { year: 1993, month: 1, day: 28 })).toEqual({ byTet: "Tuổi Dậu", byIpchun: "Tuổi Thân" });
    expect(signsOf(y2027, { year: 2027, month: 2, day: 5 })).toEqual({ byTet: "Tuổi Ngọ", byIpchun: "Tuổi Mùi" });
    expect(text).toContain(`Năm đó Tết là ngày ${label(y1993.newYear)}, Lập Xuân là ngày ${label(y1993.ipchun.date)}.`);
    expect(text).toContain(`Lập Xuân là ngày ${label(y2027.ipchun.date)}, Tết là ngày ${label(y2027.newYear)}.`);
    expect(solarToLunar({ year: 1993, month: 1, day: 28 }, 420)).toEqual({ year: 1993, month: 1, day: 6, leap: false });
    expect(solarToLunar({ year: 2027, month: 2, day: 5 }, 420)).toEqual({ year: 2026, month: 12, day: 29, leap: false });
    expect(text).toContain("Ngày 28/1/1993 là mùng 6 tháng 1 năm 1993 âm lịch");
    expect(text).toContain("Ngày 5/2/2027 vẫn là ngày 29 tháng 12 năm 2026 âm lịch");
  });

  it("1985년 설은 베트남과 중국이 한 달 다르다", () => {
    expect(text).toContain(`Tết năm đó ở Việt Nam là ngày ${label(turnOf(1985).newYear)}, còn ở Trung Quốc là ngày ${label(yearTurn(1985, "chinese", 480).newYear)}.`);
  });

  it("2025년 입춘날은 시각으로 사주의 띠가 바뀐다", () => {
    const { ipchun } = turnOf(2025);
    expect(text).toContain(`thời điểm đó là ${ipchun.hour} giờ ${ipchun.minute} ngày ${label(ipchun.date)} theo giờ Việt Nam.`);
    const yearAt = (time: string) => computePillars({ date: "2025-02-03", time, ...HANOI }).year;
    expect([yearAt("15:00"), yearAt("21:30")]).toEqual(["갑진", "을사"]);
    expect([NAMES.branches["진"], NAMES.branches["사"]]).toEqual(["Thìn", "Tỵ"]);
  });
});
