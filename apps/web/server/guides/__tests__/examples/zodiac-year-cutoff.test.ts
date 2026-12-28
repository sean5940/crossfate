/** 「띠 기준 입춘」 글의 표와 본문에 적은 셈을 엔진에서 다시 얻어 견준다. */
import { computeDdi, computeSajuBirth, DDI_NAMES } from "@crossfate/engines";
import { yearTurn } from "@crossfate/engines/birth-year";
import { solarToLunar } from "@crossfate/engines/date-tools";
import { describe, expect, it } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";

const DAY_MS = 86_400_000;
const FIRST_YEAR = 1940;
const LAST_YEAR = 2030;
const TABLE_YEARS = Array.from({ length: 11 }, (_, index) => 2020 + index);

interface Day {
  year: number;
  month: number;
  day: number;
}

const article = getGuideArticles().find(({ lang, slug }) => lang === "ko" && slug === "zodiac-year-cutoff");
const blocks = article?.body ?? [];
const text = blocks.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");
const tables = blocks.flatMap((block) => (block.kind === "table" ? [block.rows] : []));

const stamp = ({ year, month, day }: Day) => Date.UTC(year, month - 1, day);
const dayAt = (ms: number): Day => {
  const at = new Date(ms);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
};
const label = ({ month, day }: Omit<Day, "year">) => `${month}월 ${day}일`;
const sign = (branch: number) => `${DDI_NAMES[branch]}띠`;

function signsOf(birth: Day, birthTime?: { hour: number; minute: number }) {
  const ddi = computeDdi({ birth, targetYear: LAST_YEAR, ...(birthTime === undefined ? {} : { birthTime }) });
  if (!ddi.ok) throw new Error(ddi.error);
  return { bySeol: sign(ddi.seol.ddi.branch), byIpchun: sign(ddi.ipchun.ddi.branch), split: ddi.split };
}

const turns = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, index) => yearTurn(FIRST_YEAR + index));
const gapOf = (turn: (typeof turns)[number]) => (stamp(turn.ipchun.date) - stamp(turn.newYear)) / DAY_MS;

/** 그해에 두 띠가 다른 날이다. 시각을 봐야 하는 입춘날은 뺀다. */
function splitDays(turn: (typeof turns)[number]): readonly Day[] {
  const days = Array.from({ length: 70 }, (_, index) => dayAt(Date.UTC(turn.year, 0, 1) + index * DAY_MS));
  return days.filter((day) => stamp(day) !== stamp(turn.ipchun.date) && signsOf(day).split);
}

describe("띠 기준 입춘 글의 셈", () => {
  it("둘째 표는 2020년부터 2030년까지의 설날과 입춘이다", () => {
    const expected = TABLE_YEARS.map((year) => {
      const turn = yearTurn(year);
      return [`${year}년`, label(turn.newYear), label(turn.ipchun.date), gapOf(turn) > 0 ? "설날" : "입춘"];
    });
    expect(tables[1]).toEqual(expected);
  });

  it("첫 표는 두 띠가 다른 생일의 처음과 끝이다", () => {
    const expected = TABLE_YEARS.map((year) => {
      const days = splitDays(yearTurn(year));
      const [first, last] = [days[0], days.at(-1)];
      if (first === undefined || last === undefined) throw new Error(`${year}년에는 띠가 다른 날이 없다`);
      // 날이 끊기지 않아야 처음과 끝만 적어도 된다.
      expect((stamp(last) - stamp(first)) / DAY_MS + 1).toBe(days.length);
      const range = days.length === 1 ? `${label(first)} 하루` : `${label(first)}~${label(last)}`;
      const { bySeol, byIpchun } = signsOf(first);
      return [`${year}년 ${range}`, bySeol, byIpchun];
    });
    expect(tables[0]).toEqual(expected);
  });

  it("입춘은 2027년까지 한국천문연구원 자료이고 2028년부터 우리 셈이다", () => {
    for (const year of TABLE_YEARS) expect(yearTurn(year).ipchun.basis).toBe(year <= 2027 ? "kasi" : "computed");
    expect(text).toContain("입춘은 2027년까지 한국천문연구원 자료를 따랐고 2028년부터는 우리가 셈한 날짜예요.");
  });

  it("아흔한 해의 설날 범위와 먼저 온 쪽을 센 값이 맞다", () => {
    const order = [...turns].sort((a, b) => a.newYear.month * 100 + a.newYear.day - (b.newYear.month * 100 + b.newYear.day));
    expect(text).toContain(`가장 이른 해가 ${label(order[0]!.newYear)}이고 가장 늦은 해가 ${label(order.at(-1)!.newYear)}이에요.`);
    expect(turns).toHaveLength(91);

    const before = turns.filter((turn) => gapOf(turn) > 0).length;
    const after = turns.filter((turn) => gapOf(turn) < 0).length;
    expect(text).toContain(`설날이 먼저 온 해는 ${before}번이고 입춘이 먼저 온 해는 ${after}번이에요.`);
    const same = turns.filter((turn) => gapOf(turn) === 0).map(({ year }) => `${year}년`);
    expect(text).toContain(`${same.join("과 ")}에는 두 날이 겹쳤어요.`);
  });

  it("띠가 둘인 날의 수가 맞다", () => {
    const total = (Date.UTC(LAST_YEAR + 1, 0, 1) - Date.UTC(FIRST_YEAR, 0, 1)) / DAY_MS;
    // 1940년 설날 앞은 음력 표가 1939년을 담지 않아 두 날의 사이로 센다.
    const between = turns.reduce((sum, turn) => sum + Math.abs(gapOf(turn)) - (gapOf(turn) < 0 ? 1 : 0), 0);
    const counted = turns.slice(1).reduce((sum, turn) => sum + splitDays(turn).length, 0);
    const first = gapOf(turns[0]!);
    expect(counted + Math.abs(first) - (first < 0 ? 1 : 0)).toBe(between);
    expect(text).toContain(`${total.toLocaleString("en-US")}일 가운데 ${between}일이에요. 쉰 날에 하루꼴이에요.`);
    expect(Math.round(total / between / 10) * 10).toBe(50);
  });

  it("입춘 날짜마다 센 해의 수가 맞다", () => {
    const on = (day: number) => turns.filter(({ ipchun }) => ipchun.date.month === 2 && ipchun.date.day === day).map(({ year }) => year);
    expect(on(3).length + on(4).length + on(5).length).toBe(turns.length);
    expect(text).toContain(`2월 4일인 해가 ${on(4).length}번이에요. 2월 5일인 해는 ${on(5).length}번이고 ${on(5).at(-1)}년이 마지막이에요.`);
    expect(text).toContain(`2월 3일인 해는 ${on(3).map((year) => `${year}년`).join("과 ")}이에요.`);
  });

  it("지어낸 두 생일의 띠와 음력이 맞다", () => {
    const people = [
      { birth: { year: 1993, month: 1, day: 28 }, key: "1993-01-28", said: "설날로 세면 닭띠이고 입춘으로 세면 원숭이띠예요.", lunar: "1993년 1월 28일은 음력으로 1993년 1월 6일이라 닭띠예요." },
      { birth: { year: 2027, month: 2, day: 5 }, key: "2027-02-05", said: "집에서는 말띠라고 부를 텐데 사주를 보면 양띠로 나와요.", lunar: "2027년 2월 5일은 음력으로 아직 2026년 12월 29일이라 말띠예요." },
    ];
    for (const { birth, key, said, lunar } of people) {
      const { bySeol, byIpchun } = signsOf(birth);
      expect(text).toContain(said);
      expect(said.indexOf(bySeol)).toBeGreaterThan(-1);
      expect(said.indexOf(byIpchun)).toBeGreaterThan(said.indexOf(bySeol));
      const day = solarToLunar(key);
      expect(day?.leap).toBe(false);
      expect(text).toContain(lunar);
      expect(lunar).toContain(`${day?.year}년 ${day?.month}월 ${day?.day}일이라 ${bySeol}`);
    }
    const [y1993, y2027] = [yearTurn(1993), yearTurn(2027)];
    expect(text).toContain(`그해 설날은 ${label(y1993.newYear)}이고 입춘은 ${label(y1993.ipchun.date)}이에요.`);
    expect(text).toContain(`입춘은 ${label(y2027.ipchun.date)}이고 설날은 ${label(y2027.newYear)}이에요.`);
  });

  it("2025년 입춘날은 시각으로 사주의 띠가 바뀐다", () => {
    const { ipchun } = yearTurn(2025);
    expect(text).toContain(`2025년에는 ${label(ipchun.date)} 밤 ${ipchun.hour - 12}시 ${ipchun.minute}분이었어요.`);
    const birth = { year: 2025, month: 2, day: 3 };
    expect(signsOf(birth, { hour: 15, minute: 0 })).toMatchObject({ bySeol: "뱀띠", byIpchun: "용띠" });
    expect(signsOf(birth, { hour: 23, minute: 30 })).toMatchObject({ bySeol: "뱀띠", byIpchun: "뱀띠" });
    expect(computeSajuBirth({ date: "2025-02-03", time: "15:00" }).raw.year).toMatchObject({ stem: "갑", branch: "진" });
    expect(computeSajuBirth({ date: "2025-02-03", time: "23:30" }).raw.year).toMatchObject({ stem: "을", branch: "사" });
    expect(text).toContain("오후 3시에 태어난 아기는 사주에서 아직 용띠이고 밤 11시 30분에 태어난 아기는 뱀띠예요.");
  });
});
