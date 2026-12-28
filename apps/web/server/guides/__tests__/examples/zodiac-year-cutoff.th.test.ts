/** 태국어 띠 기준 글의 표와 셈을 중국 달력의 설날과 태국 시각의 입춘으로 다시 얻어 견준다. */
import { computeDdi, computeSajuBirth, type BirthInput } from "@crossfate/engines";
import { yearTurn } from "@crossfate/engines/birth-year";
import { thaiZodiac } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { solarToLunar } from "../../../../../../packages/engines/src/lunar";
import { getGuideArticles } from "@/server/guides/guide-source";

const DAY_MS = 86_400_000;
const THAI_OFFSET = 420;
const CHINA_OFFSET = 480;
const YEARS = Array.from({ length: 91 }, (_, index) => 1940 + index);
const TABLE_YEARS = YEARS.filter((year) => year >= 2020);
const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค."];
const FULL_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม"];
const BANGKOK = {
  lat: 13.754,
  lon: 100.501,
  tzOffsetMinutes: THAI_OFFSET,
  place: { country: "TH", city: 1609350, name: "กรุงเทพมหานคร", tz: "Asia/Bangkok" },
} as const satisfies Partial<BirthInput>;

interface Day {
  year: number;
  month: number;
  day: number;
}

const article = getGuideArticles().find(({ lang, slug }) => lang === "th" && slug === "zodiac-year-cutoff");
const blocks = article?.body ?? [];
const text = blocks.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");
const tables = blocks.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const stamp = ({ year, month, day }: Day) => Date.UTC(year, month - 1, day);
const dayAt = (ms: number): Day => {
  const at = new Date(ms);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
};
const label = ({ month, day }: Day) => `${day} ${MONTHS[month - 1]}`;
const fullLabel = ({ month, day }: Day) => `${day} ${FULL_MONTHS[month - 1]}`;
const turnOf = (year: number) => yearTurn(year, "chinese", THAI_OFFSET);
const turns = YEARS.map(turnOf);
const gapOf = (turn: (typeof turns)[number]) => (stamp(turn.ipchun.date) - stamp(turn.newYear)) / DAY_MS;
/** 태국 사람이 띠를 부르는 이름이다. 해의 지지 번호로 찾는다. */
const signOf = (year: number) => thaiZodiac((((year - 2020) % 12) + 12) % 12, "th").name.replace(/^ปี/, "");
const byNewYear = (day: Day) => signOf(stamp(day) >= stamp(turnOf(day.year).newYear) ? day.year : day.year - 1);
const byIpchun = (day: Day) => signOf(stamp(day) >= stamp(turnOf(day.year).ipchun.date) ? day.year : day.year - 1);

function splitDays(turn: (typeof turns)[number]): readonly Day[] {
  const days = Array.from({ length: 70 }, (_, index) => dayAt(Date.UTC(turn.year, 0, 1) + index * DAY_MS));
  return days.filter((day) => stamp(day) !== stamp(turn.ipchun.date) && byNewYear(day) !== byIpchun(day));
}

function rangeLabel(first: Day, last: Day): string {
  const year = first.year + 543;
  if (stamp(first) === stamp(last)) return `${label(first)} ${year} วันเดียว`;
  if (first.month === last.month) return `${first.day}–${label(last)} ${year}`;
  return `${label(first)}–${label(last)} ${year}`;
}

describe("태국어 띠 기준 글의 셈", () => {
  it("띠 이름이 엔진의 해 띠와 같다", () => {
    const ddi = computeDdi({ birth: { year: 2027, month: 6, day: 1 }, targetYear: 2027 });
    if (!ddi.ok) throw new Error(ddi.error);
    expect(ddi.seol.ddi.branch).toBe(7);
    expect(signOf(2027)).toBe("มะแม");
  });

  it("두 표가 2563~2573년의 설날과 입춘에서 나온 값과 같다", () => {
    expect(tables[1]).toEqual(
      TABLE_YEARS.map((year) => {
        const turn = turnOf(year);
        return [`${year + 543}`, label(turn.newYear), label(turn.ipchun.date), gapOf(turn) > 0 ? "ตรุษจีน" : "ลี่ชุน"];
      }),
    );
    expect(tables[0]).toEqual(
      TABLE_YEARS.map((year) => {
        const days = splitDays(turnOf(year));
        const [first, last] = [days[0]!, days.at(-1)!];
        expect((stamp(last) - stamp(first)) / DAY_MS + 1).toBe(days.length);
        return [rangeLabel(first, last), byNewYear(first), byIpchun(first)];
      }),
    );
    for (const year of TABLE_YEARS) expect(turnOf(year).ipchun.basis).toBe(year <= 2027 ? "kasi" : "computed");
  });

  it("아흔한 해를 센 값이 맞다", () => {
    const order = turns.toSorted((a, b) => a.newYear.month * 100 + a.newYear.day - (b.newYear.month * 100 + b.newYear.day));
    expect(text).toContain(`ตรุษจีนมาเร็วสุดวันที่ ${fullLabel(order[0]!.newYear)} ช้าสุดวันที่ ${fullLabel(order.at(-1)!.newYear)}`);
    const before = turns.filter((turn) => gapOf(turn) > 0).length;
    const after = turns.filter((turn) => gapOf(turn) < 0).length;
    expect(text).toContain(`ใน ${turns.length} ปีนี้ ตรุษจีนมาก่อน ${before} ครั้ง ลี่ชุนมาก่อน ${after} ครั้ง`);
    expect(turns.filter((turn) => gapOf(turn) === 0).map(({ year }) => year)).toEqual([1992]);
    const total = (Date.UTC(2031, 0, 1) - Date.UTC(1940, 0, 1)) / DAY_MS;
    const between = turns.reduce((sum, turn) => sum + splitDays(turn).length, 0);
    expect(text).toContain(`มี ${between} วันจาก ${total.toLocaleString("en-US")} วัน หรือราวหนึ่งวันในทุกห้าสิบวัน`);
    expect(Math.round(total / between / 10) * 10).toBe(50);
  });

  it("태국 시각으로 읽은 입춘 날짜마다 센 해의 수가 맞다", () => {
    const on = (day: number) => turns.filter(({ ipchun }) => ipchun.date.day === day).map(({ year }) => year + 543);
    expect(turns.every(({ ipchun }) => ipchun.date.month === 2)).toBe(true);
    expect(text).toContain(`ลี่ชุนตรงกับวันที่ 4 กุมภาพันธ์ ${on(4).length} ปี`);
    expect(text).toContain(`ตรงกับวันที่ 5 อยู่ ${on(5).length} ปี ปีสุดท้ายคือ ${on(5).at(-1)}`);
    expect(text).toContain(`ตรงกับวันที่ 3 อยู่ ${on(3).length} ปี คือ ${on(3).slice(0, -1).join(", ")} และ ${on(3).at(-1)}`);
  });

  it("지어낸 두 생일의 띠와 음력이 맞다", () => {
    const people = [
      { birth: { year: 1993, month: 1, day: 28 }, signs: ["ระกา", "วอก"], lunar: "ตรงกับวันที่ 6 เดือน 1 ของปี 2536" },
      { birth: { year: 2027, month: 2, day: 5 }, signs: ["มะเมีย", "มะแม"], lunar: "ยังเป็นวันที่ 29 เดือน 12 ของปี 2569" },
    ];
    for (const { birth, signs, lunar } of people) {
      expect([byNewYear(birth), byIpchun(birth)]).toEqual(signs);
      const { year, month, day, leap } = solarToLunar(birth, CHINA_OFFSET);
      expect(leap).toBe(false);
      expect(text).toContain(lunar);
      expect(lunar).toContain(`วันที่ ${day} เดือน ${month} ของปี ${year + 543}`);
      const turn = turnOf(birth.year);
      expect(text).toContain(`ตรุษจีนคือ ${fullLabel(turn.newYear)}`);
      expect(text).toContain(`ลี่ชุนคือ ${fullLabel(turn.ipchun.date)}`);
    }
  });

  it("2025년 입춘날 방콕에서 태어난 두 아기의 해 기둥이 갈린다", () => {
    const { ipchun } = turnOf(2025);
    expect(text).toContain(`ปี 2568 (ค.ศ. 2025) ตรงกับวันที่ ${fullLabel(ipchun.date)} เวลา ${ipchun.hour}.${ipchun.minute} น. ตามเวลาไทย`);
    const branchAt = (time: string) => computeSajuBirth({ date: "2025-02-03", time, ...BANGKOK }).raw.year.branch;
    expect([branchAt("15:00"), branchAt("21:30")]).toEqual(["진", "사"]);
    expect([signOf(2024), signOf(2025)]).toEqual(["มะโรง", "มะเส็ง"]);
  });

  it("한국 설날은 2570·2571년에 하루 늦다", () => {
    for (const year of [2027, 2028]) expect(stamp(yearTurn(year).newYear) - stamp(turnOf(year).newYear)).toBe(DAY_MS);
    expect(text).toContain("ในปี 2570 และ 2571 ช้ากว่าตรุษจีนหนึ่งวัน");
  });
});
