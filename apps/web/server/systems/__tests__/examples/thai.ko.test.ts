// @vitest-environment node
/** 한국어 태국 점성술 해설의 보기와 물음에 적은 값을 엔진에서 다시 얻어 견준다. */
import { crossRead } from "@crossfate/axes";
import { computeAll, computeBirthReadings, computePillars, computeThai, THAI_DAYS } from "@crossfate/engines";
import { luckyItems, thaiDayNames, thaiHouseName } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import systems from "@/i18n/ko/systems.json";

import { birthIn, writtenIn } from "./person";

const { tables, text, answers } = writtenIn("ko", "thai");
const [night, dawn, colors] = answers;

type Birth = Parameters<typeof birthIn>[1];
const thaiOf = (change?: Birth) => computeThai(birthIn("ko", change)).raw;
const dayAt = (date: string, time: string | null) => thaiOf({ date, time }).day.key;
const nameOf = (key: ReturnType<typeof dayAt>) => thaiDayNames(key, "ko").name;
const luckyOf = (change?: Birth) => luckyItems(computeAll(birthIn("ko", change), new Date("2026-12-28T00:00:00Z")), "ko");
const seated = (change: Birth | undefined, house: string) => thaiDayNames(thaiOf(change).chart.find((seat) => seat.house === house)!.day.key, "ko");
const DAYTIME = { time: "12:00" } as const;

const MEANINGS = ["따르는 사람", "활력", "권위", "재물", "기반", "노력", "후원자", "장애"];

describe("한국어 태국 점성술 해설의 보기", () => {
  it("여덟 자리에 앉은 요일과 별이 엔진과 같다", () => {
    const { chart, day } = thaiOf();
    expect(tables[0]?.rows).toEqual(
      chart.map(({ house, day: { key } }, i) => [`${thaiHouseName(house, "ko")} (${MEANINGS[i]})`, thaiDayNames(key, "ko").name, thaiDayNames(key, "ko").planet]),
    );
    expect(day.key).toBe("wedNight");
    expect(text).toContain("1995년 4월 12일 수요일 저녁 7시 20분에 서울에서 태어났어요.");
    expect(text).toContain(`밤 수요일이고 수호성은 ${thaiDayNames("wed", "ko").planet}이 아니라 ${thaiDayNames("wedNight", "ko").planet}예요.`);
  });

  it("자리를 채우는 차례가 엔진과 같다", () => {
    // 일요일에 태어난 사람의 여덟 자리를 읽으면 도는 차례가 된다.
    const sunday = thaiOf({ date: "1995-04-09", time: "12:00" }).chart.map(({ day }) => day.key);
    const short = sunday.map((key) => thaiDayNames(key, "ko").name.replace("요일", ""));
    expect(short[0]).toBe("일");
    expect(text).toContain(`차례는 ${short.join(", ")}이고 ${short.at(-1)} 다음은 다시 ${short[0]}이에요.`);
    expect(sunday[sunday.indexOf("wed") + 1]).toBe("sat");
    expect(text).toContain("여기서는 토요일이 먼저 와요.");
    expect(text).toContain(`둘째 자리가 ${nameOf(thaiOf().chart[1]!.day.key)}이에요.`);
  });

  it("재물 자리와 기반 자리를 견준 방향이 엔진과 같다", () => {
    const [money, base] = [seated(undefined, "sri"), seated(undefined, "mula")];
    expect(text).toContain(`재물 자리에 ${money.planet}, 기반 자리에 ${base.planet}이 앉아서 모이는 쪽`);
    expect(THAI_DAYS.mon.traits.outward).toBeLessThan(0);
    expect(THAI_DAYS.tue.traits.outward).toBeGreaterThan(0);
    expect(text).toContain(`${money.planet}을 안으로 거두는 별로, ${base.planet}을 밖으로 뻗는 별로`);
    const b2 = crossRead(computeBirthReadings(birthIn("ko"))).verdicts.find((v) => v.axis.id === "B2");
    expect(b2?.scores.find((s) => s.system === "thai")?.score).toBeLessThan(0);
  });

  it("행운의 색, 방향, 숫자가 엔진과 같다", () => {
    const lucky = luckyOf();
    expect(text).toContain(`행운의 색은 ${lucky.color}, 방향은 ${lucky.direction}쪽, 숫자는 ${lucky.number}예요.`);
    const blocked = seated(undefined, "kalakini");
    expect(blocked.color).toBe(lucky.avoidColor);
    expect(text).toContain(`피할 색은 ${lucky.avoidColor}인데 장애 자리에 앉은 ${blocked.name}의 색이 ${blocked.color}이라서예요.`);
  });

  it("낮에 태어났을 때 달라지는 것이 엔진과 같다", () => {
    const [evening, noon] = [thaiOf().chart, thaiOf(DAYTIME).chart];
    expect(evening.filter(({ day }, i) => day.key === noon[i]!.day.key)).toEqual([]);
    expect(text).toContain("여덟 자리가 모두 달라져요.");
    expect(text).toContain(`첫 자리에는 ${seated(DAYTIME, "boriwan").planet}이 앉고 재물 자리에는 ${seated(undefined, "sri").planet} 대신 ${seated(DAYTIME, "sri").planet}가 앉아요.`);
    const lucky = luckyOf(DAYTIME);
    expect(text).toContain(`행운의 색은 ${lucky.color}, 피할 색은 ${lucky.avoidColor}, 방향은 ${lucky.direction}쪽, 숫자는 ${lucky.number}로 바뀌어요.`);
  });
});

describe("한국어 태국 점성술 해설의 물음", () => {
  it("밤 수요일의 시작과 끝이 엔진과 같다", () => {
    expect([dayAt("1995-04-12", "17:59"), dayAt("1995-04-12", "18:00"), dayAt("1995-04-13", "05:59"), dayAt("1995-04-13", "06:00")]).toEqual(["wed", "wedNight", "wedNight", "thu"]);
    expect(night).toContain("수요일 저녁 6시부터 목요일 오전 5시 59분까지예요.");
    expect(dayAt("1995-04-13", "03:00")).toBe("wedNight");
    expect(night).toContain("목요일 새벽 3시에 태어난 사람도 밤 수요일이에요.");
  });

  it("새벽에 태어난 사람의 요일이 엔진과 같다", () => {
    expect([dayAt("1995-04-12", "05:59"), dayAt("1995-04-12", "06:00")]).toEqual(["tue", "wed"]);
    expect(dawn).toContain(`수요일 새벽 3시에 태어났다면 ${nameOf(dayAt("1995-04-12", "03:00"))}이고 오전 6시에 태어났다면 낮 수요일이에요.`);
    expect([dayAt("1995-04-12", null), dayAt("1995-04-13", null)]).toEqual(["wed", "thu"]);
    expect(dawn).toContain("시각을 비우면 달력의 요일로 계산하니까");
  });

  it("교차운세가 쓰는 색이 엔진과 같다", () => {
    const lucky = luckyOf();
    expect(colors).toContain(`교차운세는 ${lucky.color} 하나로 정해서 쓰고 피할 색은 태국재단의 글과 똑같이 ${lucky.avoidColor}이에요.`);
  });
});

it("띠는 1월 1일에 바뀌고 사주의 해는 입춘에 바뀐다", () => {
  const zodiacAt = (date: string) => thaiOf({ date, time: "12:00" }).zodiac.index;
  const yearAt = (date: string) => computePillars(birthIn("ko", { date, time: "12:00" })).year;
  expect([zodiacAt("1994-12-31") === zodiacAt("1995-01-01"), zodiacAt("1995-01-01") === zodiacAt("1995-02-05")]).toEqual([false, true]);
  expect([yearAt("1994-12-31") === yearAt("1995-02-03"), yearAt("1995-02-03") === yearAt("1995-02-05")]).toEqual([true, false]);
  expect(systems.find(({ slug }) => slug === "thai")!.usage).toContain("이 띠는 1월 1일을 기준으로 정해요. 그래서 1월이나 2월 초에 태어났다면");
});
