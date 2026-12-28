// 일본어 「사주」 쪽의 보기와 물음에 적은 값을 도쿄로 다시 셈해 견준다. 한자는 이름 자료로 만든다.
import { crossRead } from "@crossfate/axes";
import { branchTenGod, computeAll, computePillars, computeSajuBirth, daysToTerm, pillarClock, type SajuBirthRaw } from "@crossfate/engines";
import { axisNames, sajuElementName, stemName, tenGodName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { BRANCH_MAIN_STEM, branchElement, branchPolarity, stemElement, stemPolarity, type Pillar } from "../../../../../../packages/engines/src/saju/ganzhi";
import { tenGod } from "../../../../../../packages/engines/src/saju/tenGods";
import { jaPillar, numbersOf } from "../../../guides/__tests__/examples/ja-example";
import { birthIn, PERSON, writtenIn } from "./person";

const page = writtenIn("ja", "saju");
const [charts, lucks] = page.tables;
const [twins, luckAge, korea] = page.answers;
const paragraphs = page.text.split("\n");

const raw = computeSajuBirth(birthIn("ja")).raw;
const pillar = ({ stem, branch }: Pillar) => jaPillar(`${stem}${branch}`);
const pillarsOf = (r: Pick<SajuBirthRaw, "year" | "month" | "day" | "hour">) => [r.year, r.month, r.day, r.hour!].map(pillar);
/** 그 시각에 태어난 사람의 일주와 시주다. */
function at(time: string, date?: string) {
  const { day, hour } = computePillars(birthIn("ja", { time, ...(date === undefined ? {} : { date }) }));
  return { day: jaPillar(day), hour: jaPillar(hour!) };
}
const clock =(minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
/** 하루의 그 분에 태어난 사람의 기둥이다. */
const minuteOf = (minute: number) => at(clock(minute));
/** 한자로 적은 1~9 다. 글이 글자 수를 한자로 적은 자리에 쓴다. */
const KANJI = ["", "\u4e00", "\u4e8c", "\u4e09", "\u56db", "\u4e94", "\u516d", "\u4e03", "\u516b", "\u4e5d"];
const LETTERS = "\u6587\u5b57";

describe("ja 사주 보기", () => {
  it("첫 문단의 날짜와 시각, 진태양시 차이, 네 기둥이 엔진과 같다", () => {
    const [year, month, day] = PERSON.date.split("-").map(Number);
    const [hour, minute] = PERSON.time.split(":").map(Number);
    const ahead = Math.round(pillarClock(birthIn("ja"))!.correctionMinutes);
    expect(numbersOf(paragraphs[0]!)).toEqual([year, month, day, hour! - 12, minute, ahead]);
    expect(new Date(PERSON.date).getUTCDay()).toBe(3);
    for (const name of pillarsOf(raw)) expect(paragraphs[0]).toContain(name);
  });

  it("일간과 일곱 글자의 오행, 십신이 엔진과 같다", () => {
    const { stem: me } = raw.day;
    expect(paragraphs[1]).toContain(stemName(me, "ja"));
    expect(paragraphs[1]).toContain(sajuElementName(stemElement(me), "ja"));
    expect(stemPolarity(me)).toBe("음");
    const stemRow = ({ stem }: Pillar) => [jaPillar(`${stem}\uc790`)[0], stemElement(stem), tenGod(stemElement(me), stemPolarity(me), stemElement(stem), stemPolarity(stem))] as const;
    const branchRow = ({ branch }: Pillar) => [jaPillar(`\uac11${branch}`)[1], branchElement(branch), branchTenGod(me, branch)] as const;
    const { year, month, day, hour } = raw;
    const seven = [stemRow(year), branchRow(year), stemRow(month), branchRow(month), branchRow(day), stemRow(hour!), branchRow(hour!)];
    expect(charts!.rows.map((row) => [row[1], row[2]!.split("\uff08")[0]])).toEqual(seven.map(([letter, element, god]) => [`${letter}\uff08${sajuElementName(element, "ja")}\uff09`, tenGodName(god, "ja")]));
    // 같은 금인데 이름이 갈리는 두 글자와 본기의 음양을 따르는 해수를 글이 맞게 적었는지 본다.
    const [YANG, YIN] = ["\u967d", "\u9670"];
    const godAt = (i: number) => charts!.rows[i]![2]!.split("\uff08")[0];
    expect([stemPolarity(month.stem), branchPolarity(day.branch), branchPolarity(year.branch)]).toEqual(["양", "음", "양"]);
    expect(paragraphs[1]).toContain(`${YANG}\u306e${seven[2]![0]}\u306f${godAt(2)}`);
    expect(paragraphs[1]).toContain(`${YIN}\u306e${seven[4]![0]}\u306f${godAt(4)}`);
    expect(paragraphs[1]).toContain(`${seven[1]![0]}\u306e\u672c\u6c17\u306f${stemName(BRANCH_MAIN_STEM[year.branch], "ja")}`);
  });

  it("묶음의 글자 수와 두 항목의 기울기가 엔진과 같다", () => {
    const { groups, elements } = raw;
    expect([groups.비겁, groups.관성, groups.인성, groups.식상, groups.재성]).toEqual([2, 2, 2, 1, 0]);
    expect(paragraphs[2]).toContain(`${KANJI[groups.비겁]}${LETTERS}`);
    expect(paragraphs[2]).toContain(`${KANJI[groups.비겁 + groups.식상]}${LETTERS}`);
    expect(paragraphs[2]).toContain(`${KANJI[groups.인성 + groups.관성]}${LETTERS}`);
    expect(elements.화).toBe(0);
    expect(tenGod(raw.dayElement, "음", "화", "양")).toBe("정재");
    expect(paragraphs[3]).toContain(sajuElementName("화", "ja"));
    const verdicts = crossRead(computeAll(birthIn("ja"), new Date("2026-12-28T00:00:00Z"))).verdicts;
    const score = (id: string) => verdicts.find(({ axis }) => axis.id === id)!.scores.find(({ system }) => system === "saju")!.score;
    expect([score("A1"), score("B1"), score("B2")]).toEqual([-1, 0, -1]);
    expect(paragraphs[2]).toContain(axisNames("A1", "ja").label);
    expect(paragraphs[2]).toContain(axisNames("A1", "ja").negative);
    expect(paragraphs[3]).toContain(axisNames("B1", "ja").label);
    expect(paragraphs[3]).toContain(axisNames("B2", "ja").label);
  });

  it("대운 표와 스무 살의 대운이 엔진과 같다", () => {
    const luckOf = (gender: "male" | "female") => computeSajuBirth(birthIn("ja", { gender })).raw.luck!;
    const [male, female] = [luckOf("male"), luckOf("female")];
    const cell = (luck: typeof male, i: number) => [pillar(luck[i]!.pillar), luck[i]!.fromAge, luck[i]!.toAge];
    const written = (text: string) => [text.slice(0, 2), ...numbersOf(text)];
    expect(lucks!.rows.map(([order, m, f]) => [...numbersOf(order!), written(m!), written(f!)])).toEqual([0, 1, 2].map((i) => [i + 1, cell(male, i), cell(female, i)]));
    const last = paragraphs.at(-1)!;
    expect(last).toContain(pillar(raw.month));
    for (const luck of [male, female]) {
      const now = luck.find(({ fromAge, toAge }) => fromAge <= 20 && 20 <= toAge)!;
      expect(last).toContain(`${tenGodName(now.tenGod, "ja")}\u306e${pillar(now.pillar)}`);
    }
    expect(last).toContain(stemName(raw.year.stem, "ja"));
    expect(stemPolarity(raw.year.stem)).toBe("음");
    const yang = (gender: "male" | "female") => computeSajuBirth(birthIn("ja", { date: "1994-04-12", gender })).raw.luckDirection;
    expect([yang("male"), yang("female")]).toEqual(["forward", "backward"]);
  });
});

describe("ja 사주 물음", () => {
  it("시주가 이어지는 시각과 그다음 시주가 엔진과 같다", () => {
    const start = 19 * 60 + 20;
    let [from, to] = [start, start];
    while (minuteOf(from - 1).hour === pillar(raw.hour!)) from -= 1;
    while (minuteOf(to + 1).hour === pillar(raw.hour!)) to += 1;
    const hm = (minute: number) => [Math.floor(minute / 60), minute % 60];
    expect(numbersOf(twins!)).toEqual([...hm(from), ...hm(to), ...hm(to + 1)]);
    expect(twins).toContain(pillar(raw.hour!));
    expect(twins).toContain(minuteOf(to + 1).hour);
    expect(minuteOf(to + 1).day).toBe(pillar(raw.day));
  });

  it("앞뒤 절기의 날짜와 날수, 시작하는 나이가 엔진과 같다", () => {
    const [y, m, d] = PERSON.date.split("-").map(Number) as [number, number, number];
    const [back, forward] = [Math.abs(daysToTerm(y, m, d, -1)), Math.abs(daysToTerm(y, m, d, 1))];
    const dateAt = (days: number) => new Date(Date.UTC(y, m - 1, d + days));
    const md = (date: Date) => [date.getUTCMonth() + 1, date.getUTCDate()];
    const age = (gender: "male" | "female") => computeSajuBirth(birthIn("ja", { gender })).raw.luck![0]!.fromAge;
    expect(numbersOf(luckAge!)).toEqual([...md(dateAt(-back)), back, 3, age("male"), ...md(dateAt(forward)), forward, age("female")]);
    expect([Math.round(back / 3), Math.round(forward / 3)]).toEqual([age("male"), age("female")]);
  });

  it("밤 11시대에 일주가 갈리는 시계 시각이 엔진과 같다", () => {
    const zi0 = jaPillar("\uac11\uc790")[1]!;
    let zi = 20 * 60;
    while (!minuteOf(zi).hour.endsWith(zi0)) zi += 1;
    let next = zi;
    while (minuteOf(next).day === minuteOf(zi).day) next += 1;
    expect(minuteOf(zi).day).toBe(pillar(raw.day));
    expect(minuteOf(next).day).toBe(at("12:00", "1995-04-13").day);
    // 밤 11시대의 시주는 날이 바뀐 뒤의 자시와 같은 글자다.
    expect(minuteOf(zi).hour).toBe(at("00:20", "1995-04-13").hour);
    const hm = (minute: number) => [Math.floor(minute / 60), minute % 60];
    expect(numbersOf(korea!)).toEqual([11, 0, 11, 1, ...hm(zi), ...hm(next - 1)]);
  });
});
