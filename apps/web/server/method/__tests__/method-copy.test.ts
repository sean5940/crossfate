/** 사주 계산 방법 쪽의 글에 적힌 숫자와 이름을 엔진이 내는 값과 견준다. 엔진이나 글 하나만 바뀌면 여기서 걸린다. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { computePillars, computeBirthReadings, KOREA_CLOCK_HISTORY, solarTermDriftMinutes, solarToLunar } from "@crossfate/engines";
import { JUDGMENT_AUDIT, typeNames } from "@crossfate/narrate";

import { pillarText } from "@/components/date-tools/messages";
import { dateToolScreenCopy } from "@/content/date-tools";
import { methodCopy, type MethodCopy } from "@/content/method";
import { METHOD_LOCALES, type MethodLocale } from "@/i18n/method-locales";

import { SOLAR_TERM_TABLE } from "../../../../../packages/engines/src/solar-term-table.generated";
import { hourSpan, longTime, minutesOf, shortTime } from "../clock-text";
import { HOUR_CITIES, hourTable, IPCHUN_BIRTHS, LATE_NIGHT_BIRTH, METHOD_BIRTH, methodExample, pillarsOf, PLACES, questionCounts, solarClockOf, type GanjiPillar, type PlaceName } from "../example";
import { sundialShadow } from "../sundial";
import { SUMMER_TIMES } from "../summer-times";

const ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const readJson = (path: string) => JSON.parse(readFileSync(`${ROOT}${path}`, "utf8")) as unknown;

/** 글에 든 모든 문장이다. */
function textsOf(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return typeof value === "object" && value !== null ? Object.values(value).flatMap(textsOf) : [];
}

const each = METHOD_LOCALES.map((locale) => ({ locale, copy: methodCopy(locale) }));

/** 문장 속 시각이다. 한국어는 「밤 11시 33분」, 영어는 「11:33 PM」, 나머지는 24시간이다. */
function spoken(locale: MethodLocale, minutes: number): string {
  if (locale === "en") return shortTime(locale, minutes);
  // 화면은 단위가 줄 앞으로 떨어지지 않게 묶고 글은 보통 빈칸을 쓴다.
  if (locale === "th") return longTime(locale, minutes).replace("\u00a0", " ");
  if (locale === "ja") return `${Math.floor(minutes / 60)}\u6642${minutes % 60}\u5206`;
  return longTime(locale, minutes).replace(/^오후 (?=11시)/, "밤 ");
}

const seoul = methodExample("seoul");
const tokyo = methodExample("tokyo");

function pillarName(locale: MethodLocale, pillar: GanjiPillar): string {
  return pillarText(dateToolScreenCopy(locale), pillar);
}

describe("글의 모양", () => {
  it("언어마다의 글이 같은 열쇠를 가진다", () => {
    const shape = (value: unknown): unknown => (typeof value === "string" ? "" : Object.fromEntries(Object.entries(value as object).map(([key, inner]) => [key, shape(inner)])));
    const [ko, ...others] = each.map(({ copy }) => shape(copy));
    for (const other of others) expect(other).toEqual(ko);
  });

  it("비어 있는 글은 한국어에만 있는 신살 링크뿐이다", () => {
    expect(textsOf(methodCopy("ko")).filter((text) => text === "")).toEqual([]);
    for (const locale of ["en", "ja", "zh-hant", "th"] as const) {
      expect(methodCopy(locale).differ.toSinsal).toBe("");
      expect(textsOf(methodCopy(locale)).filter((text) => text === "")).toHaveLength(1);
    }
  });

  it("한국어 글에 화면에서 쓰지 않기로 한 말이 없다", () => {
    const banned = ["정재", "편재", "십신", "타크사", "아야남사", "체계", "판정", "대신", "다만", "크로스페이트", "정확도", "적중"];
    for (const text of textsOf(methodCopy("ko"))) for (const word of banned) expect(text.includes(word), `${word}: ${text}`).toBe(false);
  });

  it("한국어 글은 연결어미 뒤에 쉼표를 찍지 않는다", () => {
    for (const text of textsOf(methodCopy("ko"))) expect(text).not.toMatch(/(고|며|면|서|는데|지만|니까),/);
  });

  it("점이 맞는지는 증명할 수 없다는 말을 비교 표 바로 아래에 둔다", () => {
    expect(methodCopy("ko").compared.after).toContain("점이 맞는지는 누구도 증명할 수 없어요");
    expect(methodCopy("ko").compared.lead).toContain("기관이 확인해 준 결과는 아니에요");
  });
});

describe("보기 생일", () => {
  it("도시 좌표가 입력 화면이 쓰는 목록과 같다", () => {
    for (const { lat, lon, place } of Object.values(PLACES)) {
      const { cities } = readJson(`apps/web/public/geo/base/${place.country}.json`) as { cities: readonly (readonly [number, number, number, ...unknown[]])[] };
      const found = cities.find(([id]) => id === place.city);
      expect(found?.slice(1, 3), place.name).toEqual([lat, lon]);
    }
  });

  it("고친 시각이 글과 같다", () => {
    expect(Math.round(-seoul.clock.correctionMinutes * 60)).toBe(32 * 60 + 5);
    expect(seoul.clock.time).toBe("14:47");
    expect(tokyo.clock.time).toBe("15:38");
    expect(Math.round(tokyo.clock.correctionMinutes)).toBe(19);
    for (const { locale, copy } of each) expect(copy.clock.body.join(" ")).toContain(spoken(locale, minutesOf(seoul.clock.time)));
    expect(methodCopy("ko").clock.body[0]).toContain("32분 5초");
    expect(methodCopy("en").clock.body[0]).toContain("32 minutes and 5 seconds");
    expect(methodCopy("ja").clock.body[0]).toContain("32\u52065\u79d2");
    expect(methodCopy("ja").clock.body[1]).toContain(spoken("ja", minutesOf(tokyo.clock.time)));
  });

  it("서울과 도쿄는 시계가 같고 시주와 유형만 다르다", () => {
    expect({ ...tokyo.pillars, hour: null }).toEqual({ ...seoul.pillars, hour: null });
    expect(tokyo.pillars.hour).not.toEqual(seoul.pillars.hour);
    expect(tokyo.typeKey).not.toBe(seoul.typeKey);
    expect(tokyo.sky.map(({ sign }) => sign)).toEqual(seoul.sky.map(({ sign }) => sign));
  });

  it("기둥 이름과 유형 이름이 글과 같다", () => {
    for (const { locale, copy } of each) {
      const { year, month, day, hour } = seoul.pillars;
      const terms = copy.terms.after[0] ?? "";
      expect(terms).toContain(pillarName(locale, year));
      expect(terms).toContain(pillarName(locale, month));
      const pillars = copy.pillars.after.join(" ");
      expect(pillars).toContain(pillarName(locale, day));
      expect(pillars).toContain(pillarName(locale, hour));
      expect(copy.result.body.join(" ")).toContain(typeNames(locale)[seoul.typeKey]?.name);
    }
  });

  it("태어난 곳을 비우면 글에 적은 시주가 된다", () => {
    const { hour } = pillarsOf(METHOD_BIRTH);
    expect(methodCopy("ko").differ.place.blank).toContain(`시주는 ${hour.stem}${hour.branch}`);
  });

  it("뉴욕에서 태어나면 고친 시각이 글과 같고 그대로 쓰면 다른 시다", () => {
    const input = { ...METHOD_BIRTH, ...PLACES.newyork };
    const names = { ko: ["미시", "신시"], en: ["mi hour", "sin hour"], ja: ["\u672a\u306e\u523b", "\u7533\u306e\u523b"], "zh-hant": ["\u672a\u6642", "\u7533\u6642"], th: ["ยามบี่", "ยามซิม"] } as const;
    expect(pillarsOf(input).hour.branch).toBe("미");
    expect(pillarsOf(METHOD_BIRTH).hour.branch).toBe("신");
    for (const { locale, copy } of each) {
      expect(copy.differ.place.body).toContain(spoken(locale, minutesOf(solarClockOf(input).time)));
      for (const name of names[locale]) expect(copy.differ.place.body).toContain(name);
    }
  });

  it("날을 세는 셈이 맞는다", () => {
    const apart = (Date.UTC(2000, 0, 1) - Date.UTC(1990, 4, 17)) / 86_400_000;
    expect(apart).toBe(3516);
    expect(apart % 60).toBe(36);
    expect(computePillars({ date: "2000-01-01", time: "12:00" }).day).toBe("무오");
    for (const { copy } of each) expect(copy.pillars.count.body).toContain("3,516");
  });

  it("생명수와 요일이 글과 같다", () => {
    const readings = computeBirthReadings({ ...METHOD_BIRTH, ...PLACES.seoul });
    expect(readings.numerology.raw.lifePath.n).toBe(5);
    expect([...METHOD_BIRTH.date].reduce((sum, digit) => sum + (Number(digit) || 0), 0)).toBe(32);
    expect(new Date(`${METHOD_BIRTH.date}T00:00:00Z`).getUTCDay()).toBe(4);
  });
});

describe("절기와 날짜 경계", () => {
  it("입춘 1분 앞과 그 분의 연주와 월주가 모두 다르다", () => {
    const [before, after] = IPCHUN_BIRTHS.map((birth) => pillarsOf(birth));
    expect([before?.year, before?.month].map((p) => `${p?.stem}${p?.branch}`)).toEqual(["기사", "정축"]);
    expect([after?.year, after?.month].map((p) => `${p?.stem}${p?.branch}`)).toEqual(["경오", "무인"]);
    for (const { locale, copy } of each) expect(copy.terms.body.join(" ")).toContain(spoken(locale, minutesOf(IPCHUN_BIRTHS[1].time)));
  });

  it("밤 11시 20분은 그날 일주에 다음 날 자시다", () => {
    const { day, hour } = pillarsOf(LATE_NIGHT_BIRTH);
    expect(`${day.stem}${day.branch} ${hour.stem}${hour.branch}`).toBe("임오 임자");
    expect(pillarsOf({ date: "1990-05-18", time: "00:30" })).toMatchObject({ day: { stem: "계", branch: "미" }, hour: { stem: "임", branch: "자" } });
    expect(pillarsOf({ date: "1990-05-17", time: "00:30" }).hour).toEqual({ stem: "경", branch: "자" });
    expect(solarClockOf(LATE_NIGHT_BIRTH).time).toBe("23:20");
  });

  it("1990년 1월 30일은 설 뒤이고 입춘 앞이다", () => {
    expect(solarToLunar({ year: 1990, month: 1, day: 30 })).toMatchObject({ year: 1990, month: 1 });
    expect(pillarsOf({ date: "1990-01-30", time: "12:00" }).year.branch).toBe("사");
  });
});

describe("열두 시 표", () => {
  /** 표를 만든 셈과 따로, 하루를 1분씩 옮겨 가며 엔진이 시를 바꾸는 분을 찾는다. */
  function starts(place: PlaceName): Record<string, number> {
    // 표는 서머타임이 없는 때의 시계다. 뉴욕은 겨울 날짜로 본다.
    const standard = place === "newyork" ? { tzOffsetMinutes: -300, dstMinutes: 0 } : {};
    const branchAt = (minutes: number) => {
      const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
      return pillarsOf({ date: "1990-01-15", time, ...PLACES[place], ...standard }).hour.branch;
    };
    const found: Record<string, number> = {};
    let last = branchAt(1439);
    for (let minutes = 0; minutes < 1440; minutes += 1) {
      const branch = branchAt(minutes);
      if (branch !== last) found[branch] = minutes;
      last = branch;
    }
    return found;
  }

  it.each(["seoul", "busan", "tokyo", "newyork", "taipei", "bangkok"] as const)("%s 시계의 시작 시각이 엔진과 1분도 다르지 않다", (place) => {
    const table = Object.fromEntries(hourTable([place]).map(({ branch, walls }) => [branch, walls[0]]));
    expect(table).toEqual(starts(place));
  });

  it("제목과 첫 문장의 시각이 자시의 시작이다", () => {
    for (const { locale, copy } of each) {
      const jasi = hourTable(HOUR_CITIES[locale])[0];
      for (const wall of jasi?.walls ?? []) expect(copy.hours.lead).toContain(spoken(locale, wall));
    }
    expect(methodCopy("ko").seo.title).toMatch(/^사주 계산 방법과 사주 시간표/);
    expect(methodCopy("ko").seo.title).toContain(spoken("ko", hourTable(["seoul"])[0]?.walls[0] ?? 0));
    expect(methodCopy("ja").seo.title).toContain(spoken("ja", hourTable(["tokyo"])[0]?.walls[0] ?? 0));
  });

  it("고친 시각의 두 시간을 언어마다 읽는 꼴로 적는다", () => {
    expect(hourTable([]).slice(0, 2).map(({ from, to }) => hourSpan("ko", from, to))).toEqual(["오후 11시~오전 1시", "오전 1~3시"]);
    expect(hourTable([]).slice(6, 8).map(({ from, to }) => hourSpan("en", from, to))).toEqual(["11\u00a0AM – 1\u00a0PM", "1–3\u00a0PM"]);
    expect(shortTime("ko", 0)).toBe("오전 12:00");
  });

  it("번체와 태국어는 24시간으로 적고 태국어는 시와 분을 점으로 가른다", () => {
    expect([shortTime("zh-hant", 1374), longTime("zh-hant", 920), hourSpan("zh-hant", 1380, 60)]).toEqual(["22:54", "15:20", "23\uff5e1\u6642"]);
    expect([shortTime("th", 78), longTime("th", 920), hourSpan("th", 1380, 60)]).toEqual(["01.18", "15.20\u00a0น.", "23.00–01.00\u00a0น."]);
  });

  it("번체는 타이베이, 태국어는 방콕을 서울 앞에 놓는다", () => {
    const first = (locale: "zh-hant" | "th") => hourTable(HOUR_CITIES[locale])[0]?.walls.map((wall) => shortTime(locale, wall));
    expect(first("zh-hant")).toEqual(["22:54", "23:33"]);
    expect(first("th")).toEqual(["23.18", "23.33"]);
    expect([solarClockOf({ ...METHOD_BIRTH, ...PLACES.taipei }).time, solarClockOf({ ...METHOD_BIRTH, ...PLACES.bangkok }).time]).toEqual(["15:26", "15:02"]);
  });
});

describe("시계의 이력과 비교한 자료", () => {
  it("서머타임을 쓴 해가 열둘이고 표준시가 30분 늦던 때가 글과 같다", () => {
    expect(SUMMER_TIMES.map(({ from }) => Number(from.slice(0, 4)))).toEqual([1948, 1949, 1950, 1951, 1955, 1956, 1957, 1958, 1959, 1960, 1987, 1988]);
    for (const { from, to } of SUMMER_TIMES) expect(from.slice(0, 4)).toBe(to.slice(0, 4));
    // 1912년부터 셈한 이력에서 표준시가 510분인 구간이다. 1961년 8월 10일부터 다시 540분이다.
    const late = KOREA_CLOCK_HISTORY.filter(({ standardOffsetMinutes, startsAtWall }) => standardOffsetMinutes === 510 && startsAtWall > "1912");
    expect(late[0]?.startsAtWall.slice(0, 10)).toBe("1954-03-21");
    expect(KOREA_CLOCK_HISTORY.find(({ startsAtWall }) => startsAtWall > "1960-12")).toMatchObject({ startsAtWall: "1961-08-10T00:00", standardOffsetMinutes: 540 });
  });

  it("직접 계산한 절기는 표의 1,296개와 많게는 21분 다르다", () => {
    const { entries } = SOLAR_TERM_TABLE;
    expect(entries).toHaveLength(1296);
    expect(Math.max(...entries.map(({ year, term }) => Math.abs(solarTermDriftMinutes(year, term) ?? 0)))).toBe(21);
    for (const { copy } of each) {
      expect(copy.compared.rows.terms.amount).toContain("1,296");
      expect(copy.compared.rows.terms.worst).toMatch(/^21/);
    }
  });

  it("음력 자료의 달 수가 글과 같다", () => {
    const { values } = readJson("test/acceptance/reading-accuracy-calendar/fixtures/kasi-lunar-months.json") as { values: readonly unknown[] };
    expect(values).toHaveLength(1372);
    for (const { copy } of each) expect(copy.compared.rows.lunar.amount).toContain("1,372");
  });

  it("사주 문헌에서 근거를 찾지 못한 규칙이 열다섯 개다", () => {
    const judged = JUDGMENT_AUDIT.filter(({ area }) => area !== "pillars");
    expect(judged).toHaveLength(15);
    expect(judged.every(({ source }) => source?.kind === "none")).toBe(true);
  });
});

describe("한 결과로 모으는 셈", () => {
  it("질문 수와 엇갈린 수와 평균이 글과 같다", () => {
    expect(questionCounts()).toEqual({ all: 13, three: 4, apart: 2 });
    expect(seoul.splitCount).toBe(12);
    const total = seoul.question.reduce((sum, { score }) => sum + score, 0);
    expect(total / seoul.question.length).toBe(0.25);
    for (const { copy } of each) expect(copy.result.fold.question).toContain("0.25");
  });

  it("묶음이 다섯이고 유형이 서른둘이다", () => {
    expect(seoul.domains).toHaveLength(5);
    expect(Object.keys(typeNames("ko"))).toHaveLength(32);
  });
});

describe("해시계 그림", () => {
  const dial = { cx: 0, cy: 0, radius: 100 };

  it("오후 그림자는 오른쪽에 떨어지고 고친 시각의 그림자가 시계의 시각보다 왼쪽이다", () => {
    const clock = sundialShadow(dial, minutesOf(METHOD_BIRTH.time), 56.1).end;
    const solar = sundialShadow(dial, minutesOf(seoul.clock.time), 56.1).end;
    expect(solar.x).toBeGreaterThan(0);
    expect(solar.x).toBeLessThan(clock.x);
    expect(sundialShadow(dial, 720, 56.1).end.x).toBe(0);
  });

  it("그림에 적은 시각이 엔진 값이다", () => {
    const figures: readonly MethodCopy["clock"]["figure"][] = [methodCopy("ko").clock.figure, methodCopy("en").clock.figure];
    for (const { before, after } of figures) expect([before, after]).toEqual(["3:20", "2:47"]);
    expect(methodCopy("ja").clock.figure).toMatchObject({ before: METHOD_BIRTH.time, after: seoul.clock.time });
  });
});
