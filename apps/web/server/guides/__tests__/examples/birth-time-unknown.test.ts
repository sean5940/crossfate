// 「태어난 시간 모르면」 글의 표와 셈을 엔진으로 다시 얻어 견준다.
import { computeAxes } from "@crossfate/axes";
import { computePillars, computeWestern, jieEntry, pillarClock, type BirthInput } from "@crossfate/engines";
import { typeNames } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { parseBirthFields } from "@/lib/parse";
import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideArticle, GuideBlock } from "@/server/guides/guide-types";

// 열 해의 모든 날을 스물네 번씩 돌린다.
vi.setConfig({ testTimeout: 60_000 });

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const EXAMPLE = "2000-09-21";
const SEOUL = { country: "KR", city: "1835848", name: "서울", lat: "37.566", lon: "126.978", tz: "Asia/Seoul" };
const NAMES = typeNames("ko");

function article(): GuideArticle {
  const found = getGuideArticles().find(({ lang, slug }) => lang === "ko" && slug === "birth-time-unknown");
  if (!found) throw new Error("한국어 birth-time-unknown 글이 없다");
  return found;
}

function table(caption: string): Extract<GuideBlock, { kind: "table" }> {
  for (const block of article().body) if (block.kind === "table" && block.caption === caption) return block;
  throw new Error(`표가 없다: ${caption}`);
}

const text = () => article().body.flatMap((block) => (block.kind === "paragraph" ? [block.text] : [])).join("\n");

/** 입력 화면에서 서울을 고른 것과 같은 길로 계산 입력을 만든다. */
function birth(date: string, time?: string): BirthInput {
  const parsed = parseBirthFields({ date, time: time ?? "", unknownTime: time === undefined, place: SEOUL });
  if (!parsed.ok) throw new Error(`${date} ${time}: ${parsed.error}`);
  return parsed.input;
}

const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

function valuesAt(date: string, time?: string) {
  const input = birth(date, time);
  const { moon, asc } = computeWestern(input).raw;
  return { ...computePillars(input), moon: moon.sign.ko, asc: asc?.sign.ko ?? null, type: NAMES[computeAxes(input).typeKey]!.name };
}

const distinct = <T>(values: readonly T[]): T[] => [...new Set(values)];

function* everyDay(from: string, to: string): Generator<string> {
  for (let ms = Date.parse(`${from}T00:00:00Z`); ms <= Date.parse(`${to}T00:00:00Z`); ms += 86_400_000) {
    yield new Date(ms).toISOString().slice(0, 10);
  }
}

describe("birth-time-unknown 보기 생일", () => {
  const day = HOURS.map((hour) => valuesAt(EXAMPLE, clock(hour)));

  it("시각마다 나온 시주·상승궁·유형이 표와 같다", () => {
    const rows = HOURS.filter((hour) => hour % 2 === 0).map((hour) => {
      const pair = [day[hour]!, day[hour + 1]!];
      const join = (pick: (value: (typeof day)[number]) => string | null) => distinct(pair.map(pick)).join(", ");
      return [`${hour}시·${hour + 1}시`, join(({ hour: pillar }) => pillar), join(({ asc }) => asc), join(({ type }) => type)];
    });
    expect(table("2000년 9월 21일 서울, 넣은 시각마다 나온 값").rows).toEqual(rows);
  });

  it("가짓수와 바뀌지 않는 기둥, 달이 옮겨 가는 때가 글과 같다", () => {
    expect(distinct(day.map(({ hour }) => hour))).toHaveLength(12);
    expect(distinct(day.map(({ asc }) => asc))).toHaveLength(12);
    expect(distinct(day.map(({ type }) => type))).toHaveLength(5);
    expect(Object.keys(NAMES)).toHaveLength(32);
    expect(text()).toContain("시주는 열두 가지, 상승궁도 열두 가지가 나왔어요. 교차운세의 결과 유형은 서른두 가지 가운데 다섯 가지가 나왔어요.");

    expect(distinct(day.map(({ year, month }) => `${year} ${month}`))).toEqual(["경진 을유"]);
    expect(text()).toContain("연주 경진과 월주 을유는 스물네 번 모두 같았어요.");
    expect(day.map(({ day: pillar }) => pillar)).toEqual(["신사", ...Array.from({ length: 23 }, () => "임오")]);
    expect(text()).toContain("일주는 스물세 번이 임오였어요. 0시 정각에서만 전날 일주인 신사가 나왔어요.");

    expect(distinct(day.slice(0, 14).map(({ moon }) => moon))).toEqual(["쌍둥이자리"]);
    expect(distinct(day.slice(14).map(({ moon }) => moon))).toEqual(["게자리"]);
    expect(text()).toContain("달은 13시와 14시 사이에 쌍둥이자리에서 게자리로 넘어갔어요.");
  });

  it("시각을 비운 유형과 저녁에 한 가지로 모이는 유형이 글과 같다", () => {
    const unknown = valuesAt(EXAMPLE);
    expect(unknown).toMatchObject({ hour: null, asc: null, type: "새벽의 제비" });
    expect(day.filter(({ type }) => type === unknown.type)).toHaveLength(11);
    expect(text()).toContain("시각을 비우면 유형은 「새벽의 제비」예요. 스물네 번 가운데 열한 번이 이것과 같았어요.");

    expect(distinct(day.slice(16).map(({ type }) => type))).toEqual(["봄 여울 다람쥐"]);
    expect(text()).toContain("16시부터 23시까지는 언제를 넣어도 「봄 여울 다람쥐」가 나와요.");
  });

  it("서울의 0시 정각은 전날 밤 11시 27분이다", () => {
    expect(pillarClock(birth(EXAMPLE, "00:00"))).toMatchObject({ date: "2000-09-20", time: "23:27" });
    expect(text()).toContain("전날 밤 11시 27분");
  });
});

describe("birth-time-unknown 절기가 드는 날", () => {
  it("2000년 백로 앞뒤의 월주와 시각을 비운 월주가 글과 같다", () => {
    expect(jieEntry(2000, "baengno").at.toISOString()).toBe("2000-09-07T07:59:00.000Z");
    expect(computePillars(birth("2000-09-07", "16:58")).month).toBe("갑신");
    expect(computePillars(birth("2000-09-07", "16:59")).month).toBe("을유");
    expect(computePillars(birth("2000-09-07")).month).toBe("을유");
    expect(text()).toContain("2000년 9월 7일에는 오후 4시 59분에 백로가 들었어요. 그 전에 태어났으면 갑신월, 그 뒤에 태어났으면 을유월이에요.");
  });
});

describe("birth-time-unknown 열 해를 센 값", () => {
  it("하루 유형 가짓수와 시각이 어긋났을 때 바뀌는 비율이 글과 같다", () => {
    let days = 0;
    let kinds = 0;
    let single = 0;
    let moonMoves = 0;
    const off = { 1: { pairs: 0, hour: 0, type: 0 }, 2: { pairs: 0, hour: 0, type: 0 } };

    for (const date of everyDay("1991-01-01", "2000-12-31")) {
      const all = HOURS.map((hour) => valuesAt(date, clock(hour)));
      const types = distinct(all.map(({ type }) => type)).length;
      days += 1;
      kinds += types;
      if (types === 1) single += 1;
      if (distinct(all.map(({ moon }) => moon)).length > 1) moonMoves += 1;
      for (const gap of [1, 2] as const) {
        for (let hour = 0; hour + gap < 24; hour += 1) {
          off[gap].pairs += 1;
          if (all[hour]!.hour !== all[hour + gap]!.hour) off[gap].hour += 1;
          if (all[hour]!.type !== all[hour + gap]!.type) off[gap].type += 1;
        }
      }
    }

    expect(text()).toContain(
      `1991년부터 2000년까지 ${days.toLocaleString("en-US")}일을 같은 방법으로 넣어 보니 하루에 나오는 유형은 평균 ${(kinds / days).toFixed(1)}가지였어요. 스물네 번 모두 같은 유형이 나온 날은 ${single}일뿐이었어요.`,
    );

    // 「절반쯤」, 「열에 넷쯤」, 「언제나」, 「열에 여섯쯤」
    expect(Math.round((off[1].hour / off[1].pairs) * 10)).toBe(5);
    expect(Math.round((off[1].type / off[1].pairs) * 10)).toBe(4);
    expect(off[2].hour).toBe(off[2].pairs);
    expect(Math.round((off[2].type / off[2].pairs) * 10)).toBe(6);
    expect(text()).toContain("한 시간 어긋나면 시주는 절반쯤, 유형은 열에 넷쯤 바뀌었어요. 두 시간 어긋나면 시주는 언제나 바뀌고 유형은 열에 여섯쯤 바뀌었어요.");

    // 「열흘에 나흘쯤」
    expect(Math.round((moonMoves / days) * 10)).toBe(4);
    expect(table("태어난 시각을 모를 때 값마다 어떻게 되나").rows).toContainEqual(["달 별자리", "낮 12시로 계산해요", "달이 별자리를 옮기는 날(열흘에 나흘쯤)"]);
  });
});
