// @vitest-environment node
/** 한국어 사주 해설의 보기와 물음에 적은 값을 엔진에서 다시 얻어 견준다. */
import { crossRead } from "@crossfate/axes";
import { birthInstant, BRANCH_MAIN_STEM, branchTenGod, computeBirthReadings, computePillars, computeSajuBirth, daysToTerm, jieEntry, pillarClock, type JieTermId } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { branchElement, stemElement, stemPolarity, type Branch, type Stem } from "../../../../../../packages/engines/src/saju/ganzhi";
import { birthIn, PERSON, writtenIn } from "./person";

const { tables, text, answers } = writtenIn("ko", "saju");
const [letters, luck] = tables;
const [twins, start, tojeong] = answers;

const ELEMENTS = { 목: "나무", 화: "불", 토: "흙", 금: "쇠", 수: "물" } as const;
/** 글이 십신 묶음마다 붙인 「나와의 사이」 다. */
const TIES = { 비겁: "나와 같아요", 식상: "내가 도와요", 재성: "내가 눌러요", 관성: "나를 눌러요", 인성: "나를 도와요" } as const;
const GROUP_OF: Readonly<Record<string, keyof typeof TIES>> = {
  비견: "비겁", 겁재: "비겁", 식신: "식상", 상관: "식상", 편재: "재성", 정재: "재성", 편관: "관성", 정관: "관성", 편인: "인성", 정인: "인성",
};

const person = birthIn("ko");
const pillars = computePillars(person);
const { raw } = computeSajuBirth(person);
const me = raw.dayStem as Stem;
const hourAt = (time: string) => computePillars(birthIn("ko", { time })).hour;
const luckOf = (gender: "male" | "female") => computeSajuBirth(birthIn("ko", { gender })).raw;
/** 분을 시계 글자로 바꾼다. */
const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
/** 글이 적는 열두 시간제다. */
const spoken = (minutes: number) => `${Math.floor(minutes / 60) - 12}시 ${minutes % 60}분`;

/** 천간의 십신은 그 천간을 본기로 품은 지지에서 얻는다. */
const stemTenGod = (stem: string) => {
  const branch = Object.entries(BRANCH_MAIN_STEM).find(([, main]) => main === stem)?.[0];
  return branchTenGod(me, branch as Branch);
};

describe("한국어 사주 해설의 보기", () => {
  it("네 기둥과 고친 시각이 엔진과 같다", () => {
    expect(text).toContain(`네 기둥은 ${pillars.year}년, ${pillars.month}월, ${pillars.day}일, ${pillars.hour}시예요.`);
    expect([PERSON.date, PERSON.time, new Date(PERSON.date).getUTCDay()]).toEqual(["1995-04-12", "19:20", 3]);
    expect(text).toContain("1995년 4월 12일 수요일 저녁 7시 20분에 서울에서");
    const solar = pillarClock(person)!;
    expect(solar.date).toBe(PERSON.date);
    // 32분보다 조금 더 빼서 6시 48분이 아니라 47분이 된다. 그래서 글이 「남짓」 이라고 적는다.
    expect(-solar.correctionMinutes % 1).toBeGreaterThan(0);
    expect(text).toContain(`시계에서 ${Math.floor(-solar.correctionMinutes)}분 남짓을 빼고 저녁 ${spoken(minutesOf(solar.time))}으로`);
  });

  it("일곱 글자의 오행과 십신이 엔진과 같다", () => {
    const rows = (["year", "month", "day", "hour"] as const).flatMap((key, i) => {
      const [stem, branch] = [pillars[key]![0] as Stem, pillars[key]![1] as Branch];
      const name = ["연주", "월주", "일주", "시주"][i];
      const tie = (god: string) => `${god}, ${TIES[GROUP_OF[god]!]}`;
      const below = [`${name} 아래`, `${branch} (${ELEMENTS[branchElement(branch)]})`, tie(branchTenGod(me, branch))];
      const above = [`${name} 위`, `${stem} (${ELEMENTS[stemElement(stem)]})`, tie(stemTenGod(stem))];
      return key === "day" ? [below] : [above, below];
    });
    expect(letters?.rows).toEqual(rows);
    // 표가 센 십신과 엔진이 센 십신이 같다.
    const counted = Object.fromEntries(Object.entries(raw.tenGods).filter(([, n]) => n > 0));
    const written: Record<string, number> = {};
    for (const [, , cell] of letters!.rows) written[cell!.split(",")[0]!] = (written[cell!.split(",")[0]!] ?? 0) + 1;
    expect(written).toEqual(counted);
    expect(letters?.caption).toContain(`‘${raw.dayStem}’를 나로`);
    expect(text).toContain(`첫 글자 ‘${raw.dayStem}’가 나예요. ‘${raw.dayStem}’는 ${ELEMENTS[raw.dayElement]}이에요.`);
  });

  it("가장 많은 갈래와 하나도 없는 갈래를 바르게 읽는다", () => {
    expect(Object.entries(raw.groups).toSorted((a, b) => b[1] - a[1])[0]?.[0]).toBe("인성");
    expect(Object.entries(raw.elements).toSorted((a, b) => b[1] - a[1])[0]?.[0]).toBe("금");
    expect(text).toContain("가장 많은 건 나를 돕는 쇠예요.");
    expect([raw.elements.화, raw.groups.재성]).toEqual([0, 0]);
    expect(Object.values(raw.elements).filter((n) => n === 0)).toHaveLength(1);
    expect(text).toContain("불은 한 글자도 없어요.");

    const sajuScore = (axis: string) => crossRead(computeBirthReadings(person)).verdicts.find((v) => v.axis.id === axis)?.scores.find((s) => s.system === "saju")?.score;
    // A4 감정 표현, B2 돈을 모으는지 쓰는지는 음수 쪽이고 B1 고정 수입과 변동 수입은 0 이다.
    expect(sajuScore("A4")).toBeLessThan(0);
    expect(sajuScore("B2")).toBeLessThan(0);
    expect(sajuScore("B1")).toBe(0);
    expect(text).toContain("감정을 속에 두고 들어온 돈을 모으는 쪽");
    expect(text).toContain("이 사람은 재성이 없으니 사주만으로는 어느 쪽인지 말하지 않아요.");
    // 모으는 쪽이라는 풀이는 편재와 식상을 정재와 인성에 견준 값이다. 재성이 없으니 식신과 인성만 남는다.
    expect([raw.tenGods.상관, raw.groups.식상, raw.groups.인성]).toEqual([0, 1, 4]);
    expect(text).toContain("인성과 식신을 견줘서 나온 거예요.");
  });

  it("남녀의 대운 첫 셋과 나아가는 방향이 엔진과 같다", () => {
    const [male, female] = [luckOf("male"), luckOf("female")];
    const cell = (person_: typeof male, i: number) => {
      const { fromAge, toAge, pillar } = person_.luck![i]!;
      return `${fromAge}~${toAge}세 ${pillar.stem}${pillar.branch}`;
    };
    expect(luck?.rows).toEqual(["첫째", "둘째", "셋째"].map((name, i) => [name, cell(male, i), cell(female, i)]));
    expect([male.luckDirection, female.luckDirection]).toEqual(["backward", "forward"]);
    expect(stemPolarity(pillars.year[0] as Stem)).toBe("음");
    expect(text).toContain(`월주 ${pillars.month}에서 한 칸씩`);
    expect(text).toContain(`${pillars.year}년의 첫 글자 ‘${pillars.year[0]}’은 음의 글자예요. 이런 해에 태어난 남자는 예순 간지를 거꾸로 세고 여자는 차례대로`);
    const yang = computeSajuBirth(birthIn("ko", { date: "1996-04-12", gender: "male" })).raw;
    expect(yang.luckDirection).toBe("forward");
  });
});

describe("한국어 사주 해설의 물음", () => {
  it("시주가 이어지는 시계 시각과 다음 시주가 엔진과 같다", () => {
    const now = minutesOf(PERSON.time);
    let from = now;
    while (hourAt(clock(from - 1)) === pillars.hour) from -= 1;
    let to = now;
    while (hourAt(clock(to + 1)) === pillars.hour) to += 1;
    expect(to - from + 1).toBe(120);
    expect(twins).toContain(`시계로 오후 ${spoken(from)}부터 ${spoken(to)}까지가 모두 ${pillars.hour}시예요.`);
    expect(twins).toContain(`동생이 ${spoken(to + 1)}에 태어났다면 시주가 ${hourAt(clock(to + 1))}로 바뀌어요.`);
  });

  it("절기까지의 날수를 3으로 나눈 값이 대운의 시작 나이다", () => {
    const offset = birthInstant(person)!.utcOffsetMinutes;
    const dayOf = (term: JieTermId) => {
      const local = new Date(jieEntry(1995, term)!.at.getTime() + offset * 60_000);
      return `${local.getUTCMonth() + 1}월 ${local.getUTCDate()}일`;
    };
    const days = (direction: 1 | -1) => Math.abs(daysToTerm(1995, 4, 12, direction, offset));
    const [back, ahead] = [days(-1), days(1)];
    expect([Math.round(back / 3), ahead / 3]).toEqual([luckOf("male").luck![0]!.fromAge, luckOf("female").luck![0]!.fromAge]);
    expect(start).toContain(`${dayOf("cheongmyeong")} 청명까지 세요. ${back}일을 3으로 나눠 반올림하면 ${luckOf("male").luck![0]!.fromAge}세예요.`);
    expect(start).toContain(`${dayOf("ipha")} 입하까지 ${ahead}일이라 ${luckOf("female").luck![0]!.fromAge}세예요.`);
  });

  it("토정비결은 태어난 시를 받지 않는다", () => {
    expect(tojeong).toContain("토정비결은 태어난 시를 쓰지 않고");
    expect(computePillars(birthIn("ko", { time: null })).hour).toBeNull();
  });
});
