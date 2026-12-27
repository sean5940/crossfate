// 음력 쪽의 셈, 명단 저장, 달력 파일, 묻고 답하기의 날짜를 본다.
import { describe, expect, it, vi } from "vitest";

import { nextLeapYear, occurrences } from "@crossfate/engines/anniversary";

import { standalone } from "@/components/date-tools/messages";
import { dateToolCopy } from "@/content/date-tools";
import { lunarCopy, lunarFaq } from "@/content/lunar";
import { fmt } from "@/i18n/format";
import { LUNAR_LOCALES, type LunarLocale } from "@/i18n/lunar-locales";
import { todayInKorea } from "@/lib/date-tools/today";

import { lunarInputYear, readInput, shownDay } from "../convert";
import { isInApp, kakaoOpenUrl, lunarDevice } from "../device";
import { FAMILY_KEY, FAMILY_MAX, parseFamily, readFamily, writeFamily, type HomeDate } from "../family";
import { faqVars } from "../faq";
import { eventsByYear, homeEvents, homeFeedDays, lunarFeedText, peopleCount, singleFeedDays } from "../schedule";
import { dayName, eventTitle, fullDate, fullDayName, fullLunarName, shortDay, yearName, type LunarWords } from "../words";
import { comingLeapYear, hasNoLeap, tenYears, tenYearsOf } from "../years";

// 쉰다섯 해를 네 날씩 다시 세는 시험이 있다.
vi.setConfig({ testTimeout: 60_000 });

const TODAY = "2026-12-25";
const PLAIN = { leapRule: "plain", eve: false } as const;
const wordsOf = (locale: LunarLocale): LunarWords => ({ locale, tool: lunarCopy(locale).tool, date: dateToolCopy(locale).date });
const ko = wordsOf("ko");

const home = (id: number, over: Partial<HomeDate> = {}): HomeDate => ({
  id,
  name: `사람${id}`,
  kind: "birthday",
  month: 8,
  day: 15,
  leap: false,
  leapRule: "plain",
  eve: false,
  ...over,
});

const feed = (words: LunarWords, family: readonly HomeDate[], today = TODAY): string =>
  lunarFeedText({ days: homeFeedDays(words, homeEvents(family, today), today), name: words.tool.phone.calendarName, pageUrl: "https://crossfate.app/lunar", now: new Date("2026-12-25T03:00:00Z") });

/** 접은 줄을 다시 편다. */
const unfold = (text: string): readonly string[] => text.replaceAll("\r\n ", "").split("\r\n").filter(Boolean);
const values = (text: string, key: string): readonly string[] => unfold(text).filter((line) => line.startsWith(key)).map((line) => line.slice(key.length));

class MemoryStore {
  readonly kept = new Map<string, string>();
  getItem = (key: string) => this.kept.get(key) ?? null;
  setItem = (key: string, value: string) => void this.kept.set(key, value);
  removeItem = (key: string) => void this.kept.delete(key);
}

describe("10년치", () => {
  it("11월 1일에 이듬해부터로 밀린다", () => {
    expect(tenYearsOf("2026-10-31")).toEqual({ first: 2026, last: 2035 });
    expect(tenYearsOf("2026-11-01")).toEqual({ first: 2027, last: 2036 });
    expect(tenYearsOf("2027-01-01")).toEqual({ first: 2027, last: 2036 });
  });

  it("12월 31일 밤과 1월 1일 새벽을 한국 시각으로 가른다", () => {
    expect(todayInKorea(Date.parse("2026-12-31T14:59:59Z"))).toBe("2026-12-31");
    expect(todayInKorea(Date.parse("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
  });

  it("표에 들지 않는 올해의 남은 날은 따로 준다", () => {
    const december = tenYears({ month: 11, day: 20, leap: false }, PLAIN, TODAY);
    expect(december.leftover.map(({ date }) => date)).toEqual(["2026-12-28"]);
    expect(tenYears({ month: 8, day: 15, leap: false }, PLAIN, TODAY).leftover).toEqual([]);
  });

  it("1900~2100년에 윤1월과 윤12월만 없다", () => {
    for (let month = 1; month <= 12; month += 1) expect(nextLeapYear(month, 1900) === null, `윤${month}월`).toBe(hasNoLeap(month));
  });

  it("지난 윤달은 다음 윤달로 세지 않는다", () => {
    expect(comingLeapYear(6, "2025-06-01")).toBe(2025);
    expect(comingLeapYear(6, TODAY)).toBe(2036);
    // 2033년 음력 윤11월은 2033년 12월 22일에 시작한다.
    expect(comingLeapYear(11, TODAY)).toBe(2033);
  });
});

describe("변환 칸", () => {
  const input = (year: string, month: string, day: string, leap = false) => ({ year, month, day, leap });

  it("넣는 중에는 틀렸다고 하지 않고 추석을 보인다", () => {
    for (const waiting of [input("", "", ""), input("19", "8", "15"), input("1957", "8", "")]) {
      expect(readInput(waiting)).toEqual({ kind: "waiting" });
      expect(shownDay(readInput(waiting), "lunar")).toEqual({ day: { month: 8, day: 15, leap: false }, chosen: false });
    }
  });

  it("고른 답의 음력 날짜로 10년치를 본다", () => {
    const reading = readInput(input("1957", "8", "15"));
    expect(shownDay(reading, "leap").day).toEqual({ month: 8, day: 15, leap: true });
    expect(shownDay(reading, "solar").day).toEqual({ month: 7, day: 20, leap: false });
  });

  it("받지 않는 값마다 까닭을 가른다", () => {
    const errorOf = (...args: Parameters<typeof input>) => {
      const reading = readInput(input(...args));
      return reading.kind === "error" ? reading.error : null;
    };
    expect(errorOf("1957", "13", "1")).toBe("parts");
    expect(errorOf("1900", "8", "15")).toBe("early");
    expect(errorOf("2051", "8", "15")).toBe("late");
    expect(errorOf("", "8", "31")).toBe("day31");
    expect(errorOf("", "12", "3", true)).toBe("leapMonth");
    expect(errorOf("", "8", "30")).toBeNull();
  });
});

describe("명단 저장", () => {
  const list = [home(0, { name: "어머니" }), home(1, { kind: "jesa", month: 12, day: 3, eve: true })];

  it("켜지 않으면 이 탭에만 남고 localStorage 에는 쓰지 않는다", () => {
    const [tab, kept] = [new MemoryStore(), new MemoryStore()];
    writeFamily({ tab, kept }, { dates: list, keep: false });
    expect(kept.kept.size).toBe(0);
    expect(readFamily({ tab, kept })).toEqual({ dates: list, keep: false });
  });

  it("켜면 다른 탭에서도 읽고 모두 지우면 두 곳이 빈다", () => {
    const [tab, kept] = [new MemoryStore(), new MemoryStore()];
    writeFamily({ tab, kept }, { dates: list, keep: true });
    expect(readFamily({ tab: new MemoryStore(), kept })).toEqual({ dates: list, keep: true });
    writeFamily({ tab, kept }, { dates: [], keep: false });
    expect([tab.kept.size, kept.kept.size]).toEqual([0, 0]);
  });

  it("꼴이 틀린 값과 막힌 저장소에서도 빈 명단으로 시작한다", () => {
    const good = { name: "a", kind: "birthday", month: 8, day: 15, leap: false, leapRule: "plain", eve: false };
    for (const raw of [null, "", "{", "{}", "[1]", JSON.stringify([{ ...good, month: 13 }]), JSON.stringify([good, { ...good, leapRule: "x" }]), JSON.stringify(Array.from({ length: FAMILY_MAX + 1 }, () => good))]) {
      expect(parseFamily(raw), String(raw)).toEqual([]);
    }
    const broken = { getItem: () => { throw new Error("막힘"); }, setItem: () => { throw new Error("꽉 참"); }, removeItem: () => { throw new Error("막힘"); } };
    expect(readFamily({ tab: broken, kept: null })).toEqual({ dates: [], keep: false });
    expect(() => writeFamily({ tab: broken, kept: broken }, { dates: list, keep: true })).not.toThrow();
    expect(FAMILY_KEY).toMatch(/^crossfate:lunar:/);
  });
});

describe("달력 파일", () => {
  const twelve = Array.from({ length: FAMILY_MAX }, (_, i) =>
    home(i, i % 3 === 0 ? { month: 6, day: 10 + i, leap: true, leapRule: "both", kind: i % 2 === 0 ? "jesa" : "birthday" } : { month: i + 1, day: 30, name: "아주 긴 이름을 쓴 우리 집안 어른" }),
  );

  it.each(LUNAR_LOCALES)("%s: 열두 줄에 「둘 다」 를 섞어도 200건 아래이고 줄마다 75바이트를 넘지 않는다", (locale) => {
    const text = feed(wordsOf(locale), twelve);
    expect(values(text, "BEGIN:VEVENT").length).toBeGreaterThan(FAMILY_MAX * 9);
    expect(values(text, "BEGIN:VEVENT").length).toBeLessThan(200);
    expect(text.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
    for (const line of text.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it("UID 는 같은 명단이면 같고 한 파일 안에서 겹치지 않으며 이름을 담지 않는다", () => {
    const twins = [home(0, { name: "Mina" }), home(1, { name: "Jun" }), home(2, { kind: "jesa" }), home(3, { month: 6, leap: true, leapRule: "both" }), home(4, { month: 6 })];
    const uids = values(feed(ko, twins), "UID:");
    expect(new Set(uids).size).toBe(uids.length);
    expect(values(feed(ko, twins.map((one) => ({ ...one, id: one.id + 7 }))), "UID:")).toEqual(uids);
    expect(uids.join()).not.toMatch(/Mina|Jun/);
  });

  it("이름의 쉼표와 세미콜론과 역슬래시를 막는다", () => {
    const [summary] = values(feed(ko, [home(0, { name: "A,B;C\\D" })]), "SUMMARY:");
    expect(summary).toMatch(/^A\\,B\\;C\\\\D /);
  });

  it("오늘보다 앞선 날은 담지 않고 하루짜리로 적는다", () => {
    const text = feed(ko, [home(0, { month: 11, day: 15 }), home(1, { month: 11, day: 20 })]);
    const starts = values(text, "DTSTART;VALUE=DATE:");
    expect(starts[0]).toBe("20261228");
    expect(starts).not.toContain("20261223");
    expect(values(text, "DTEND;VALUE=DATE:")[0]).toBe("20261229");
  });

  it("명단이 비면 화면에 고른 날짜 하나만 담는다", () => {
    const days = singleFeedDays(ko, { month: 8, day: 15, leap: false }, PLAIN, TODAY);
    expect(days).toHaveLength(10);
    expect(days[0]).toMatchObject({ date: "2027-09-15", summary: "음력 8월 15일" });
  });
});

describe("해마다 묶기와 이름", () => {
  it("날이 없는 해도 빼지 않고 올해 남은 날이 앞에 선다", () => {
    const years = eventsByYear(homeEvents([home(0, { month: 12, day: 3 }), home(1, { month: 11, day: 20 })], TODAY), TODAY);
    expect(years.map(({ year }) => year)).toEqual([2026, ...Array.from({ length: 10 }, (_, i) => 2027 + i)]);
  });

  it("어른을 부르는 말에만 생신을 쓰고 비운 이름은 종류만 적는다", () => {
    expect(eventTitle(ko, { name: "어머니", kind: "birthday" })).toBe("어머니 생신");
    expect(eventTitle(ko, { name: "민아", kind: "birthday" })).toBe("민아 생일");
    expect(eventTitle(ko, { name: " ", kind: "jesa" })).toBe(ko.tool.event.jesaOnly);
  });

  it("같은 이름은 한 사람으로 세고 사람 수의 글이 열두 개다", () => {
    expect(peopleCount([home(0, { name: "a" }), home(1, { name: "a " }), home(2, { name: "" }), home(3, { name: "" })])).toBe(3);
    for (const locale of LUNAR_LOCALES) expect(wordsOf(locale).tool.phone.people, locale).toHaveLength(FAMILY_MAX);
  });

  it("짧은 날짜는 언어의 꼴로 적는다", () => {
    expect(LUNAR_LOCALES.map((locale) => shortDay(wordsOf(locale), "2027-09-15"))).toEqual(["9.15", "Sep 15", "9.15", "9/15", "15/9"]);
  });
});

describe("앱 안 브라우저", () => {
  it("기기를 가른다", () => {
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)";
    expect(lunarDevice(`${iphone} KAKAOTALK 25.1.0`)).toBe("kakao");
    expect(lunarDevice(`${iphone} NAVER(inapp; search; 1000; 12.0.0)`)).toBe("in_app");
    expect(lunarDevice(iphone)).toBe("ios");
    expect(lunarDevice(`${iphone} CriOS/130.0`)).toBe("ios_chrome");
    expect(lunarDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe("ios");
    expect(lunarDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("desktop");
    expect(lunarDevice("Mozilla/5.0 (Linux; Android 15)")).toBe("android");
    expect([isInApp("kakao"), isInApp("in_app"), isInApp("ios")]).toEqual([true, true, false]);
  });

  it("카카오톡에서 여는 주소에는 쪽 주소만 싣는다", () => {
    expect(kakaoOpenUrl("https://crossfate.app/lunar")).toBe("kakaotalk://web/openExternal?url=https%3A%2F%2Fcrossfate.app%2Flunar");
  });
});

/** 글에 적힌 날짜를 엔진으로 다시 센다. 글을 고치다 숫자가 틀리는 일을 막는다. */
describe("묻고 답하기의 날짜", () => {
  const answers = (locale: LunarLocale, today: string) => lunarFaq(locale).map(({ a }) => fmt(a, faqVars(wordsOf(locale), today)));

  it("오늘 화면에 적히는 값", () => {
    expect(faqVars(ko, TODAY)).toEqual({ first: 2027, last: 2036, clampYears: "2029년", leapPrev: 2025, leapNext: 2036, twiceYear: 2027, twiceA: "1월 10일", twiceB: "12월 30일", noneYear: 2028 });
  });

  it.each(LUNAR_LOCALES)("%s: 글이 셈한 값을 모두 쓰고 해를 손으로 적지 않는다", (locale) => {
    const raw = lunarFaq(locale).map(({ a }) => a).join("\n");
    for (const key of Object.keys(faqVars(wordsOf(locale), TODAY))) expect(raw, key).toContain(`{${key}}`);
    // 남은 해는 한국과 중국이 갈린 2026년이다. 태국어는 불기로 적고 번체는 윤달이 갈린 두 해도 적는다. 아래 시험이 다시 센다.
    const years = locale === "th" ? ["2569"] : locale === "zh-hant" ? ["2026", "2012", "2017"] : ["2026"];
    expect([...new Set(raw.match(/(?:19|20|2[45])\d\d/g))]).toEqual(years);
    expect(answers(locale, TODAY).join("\n")).not.toMatch(/\{\w+\}/);
  });

  it("2026년부터 2080년까지 어느 날에 열어도 적힌 해가 엔진의 답과 같다", () => {
    for (let year = 2026; year <= 2080; year += 1) {
      for (const today of [`${year}-01-01`, `${year}-10-31`, `${year}-11-01`, `${year}-12-31`]) {
        const vars = faqVars(ko, today);
        const between = (day: { month: number; day: number }) => occurrences({ ...day, leap: false }, { from: vars.first, to: vars.last, leapRule: "plain", eve: false });
        expect(vars.first, today).toBe(tenYearsOf(today).first);
        expect(vars.clampYears, today).toBe(between({ month: 8, day: 30 }).filter(({ clamped }) => !clamped).map(({ date }) => `${date.slice(0, 4)}년`).join(", "));
        const third = between({ month: 12, day: 3 }).map(({ date }) => date);
        expect(third.filter((date) => date.startsWith(String(vars.twiceYear))).map((date) => fullDate(ko, date)), today).toEqual([`${vars.twiceYear}년 ${vars.twiceA}`, `${vars.twiceYear}년 ${vars.twiceB}`]);
        expect(third.some((date) => date.startsWith(String(vars.noneYear))), today).toBe(false);
        expect(nextLeapYear(6, vars.leapPrev + 1), today).toBe(vars.leapNext);
        expect(nextLeapYear(6, vars.leapPrev), today).toBe(vars.leapPrev);
      }
    }
  });

  it("2026년 음력 9월 7일은 한국에서 10월 17일이고 중국에서 10월 16일이다", () => {
    const [found] = occurrences({ month: 9, day: 7, leap: false }, { from: 2026, to: 2026, leapRule: "plain", eve: false });
    expect(found).toMatchObject({ date: "2026-10-17", chineseDate: "2026-10-16" });
    const [korea, china] = ["2026-10-17", "2026-10-16"];
    for (const locale of LUNAR_LOCALES) {
      const words = wordsOf(locale);
      const text = answers(locale, TODAY).find((answer) => answer.includes(locale === "th" ? "2569" : "2026")) ?? "";
      const monthDay = (key: string) => fullDate(words, key).replace(/^2026年|^2026년 |, 2026$| พ\.ศ\. 2569$/, "");
      expect(text.indexOf(monthDay(korea)), locale).toBeGreaterThan(-1);
      expect(text.indexOf(monthDay(china)), locale).toBeGreaterThan(text.indexOf(monthDay(korea)));
    }
  });
});

it("2012년과 2017년은 한국과 대만의 윤달이 다르다", () => {
  const lunarOf = (year: string, month: string, day: string) => {
    const reading = readInput({ year, month, day, leap: false });
    const solar = reading.kind === "answers" ? reading.answers.find((answer) => answer.way === "solar") : undefined;
    return [solar?.lunar, solar?.chinese].map((found) => found && [found.month, found.leap]);
  };
  // 한국은 2012년 윤3월과 2017년 윤5월, 대만은 2012년 윤4월과 2017년 윤6월이다.
  expect(lunarOf("2012", "5", "1")).toEqual([[3, true], [4, false]]);
  expect(lunarOf("2012", "6", "1")).toEqual([[4, false], [4, true]]);
  expect(lunarOf("2017", "7", "1")).toEqual([[5, true], [6, false]]);
  expect(lunarOf("2017", "8", "1")).toEqual([[6, false], [6, true]]);
});

describe("언어마다의 글", () => {
  it.each(LUNAR_LOCALES)("%s: 제목은 찾는 말로 시작하고 이모지가 없다", (locale) => {
    const copy = lunarCopy(locale);
    const first = { ko: "음력 양력 변환", en: "Korean Lunar Birthday", ja: "韓国の旧暦", "zh-hant": "\u97d3\u570b\u8fb2\u66c6\u751f\u65e5", th: "แปลงวันเกิดจันทรคติเกาหลี" }[locale];
    expect(copy.seo.title.startsWith(first)).toBe(true);
    expect(JSON.stringify(copy)).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(standalone(dayName(wordsOf(locale), "2027-09-15"))).not.toContain("{");
  });
});

describe("태국어와 번체의 해", () => {
  const th = wordsOf("th");
  const read = (year: string, locale: string) => readInput({ year: lunarInputYear(year, locale), month: "9", day: "7", leap: false });

  it("태국어 날짜는 불기로 적고 서기를 적는 표시가 남지 않는다", () => {
    for (const shown of [fullDate(th, "2027-02-07"), fullDayName(th, "2027-02-07")]) {
      expect(shown).toContain("พ.ศ. 2570");
      expect(shown).not.toMatch(/ค\.ศ\.|2027/);
    }
    expect(yearName(th, 2027)).toBe("2570");
    expect(fullLunarName(th, { year: 2027, month: 1, day: 1, leap: false })).toContain("2570");
    expect(fullDate(wordsOf("zh-hant"), "2027-02-07")).toContain("2027");
  });

  it("묻고 답하기의 해도 불기다", () => {
    const [shown, western] = [faqVars(th, TODAY), faqVars(wordsOf("zh-hant"), TODAY)];
    for (const name of ["first", "last", "leapPrev", "leapNext", "twiceYear", "noneYear"] as const) expect(shown[name] - western[name], name).toBe(543);
    expect(shown.clampYears.match(/\d{4}/g)?.map((year) => Number(year) - 543)).toEqual(western.clampYears.match(/\d{4}/g)?.map(Number));
  });

  it("불기와 민국 해로 넣어도 서기로 넣은 것과 같은 답이다", () => {
    expect(read("2537", "th")).toEqual(read("1994", "th"));
    expect(read("083", "zh-hant")).toEqual(read("1994", "zh-hant"));
    expect(read("1994", "th").kind).toBe("answers");
  });

  it("너무 앞선 불기에는 끝나는 해가 아니라 시작하는 해를 답한다", () => {
    for (const year of ["2101", "2440", "2442", "2443", "2454"]) expect(read(year, "th"), year).toMatchObject({ kind: "error", error: "early" });
    for (const year of ["2051", "2100", "2594", "2700"]) expect(read(year, "th"), year).toMatchObject({ kind: "error", error: "late" });
    // 불기를 쓰지 않는 언어의 답은 그대로다.
    expect(read("2440", "zh-hant")).toMatchObject({ kind: "error", error: "late" });
  });

  it("번체의 전화 달력 제목에는 한국 음력이라고 적는다", () => {
    const zh = wordsOf("zh-hant");
    const [single] = singleFeedDays(zh, { month: 7, day: 26, leap: false }, PLAIN, TODAY);
    expect(single?.summary).toBe("\u97d3\u570b\u8fb2\u66c67\u670826\u65e5");
    const family = [home(0, { name: "A", month: 7, day: 26 })];
    expect(values(feed(zh, family), "SUMMARY:")[0]).toBe("A\u7684\u751f\u65e5\uff08\u97d3\u570b\u8fb2\u66c67/26\uff09");
    // 번호가 바뀌면 이미 넣은 사람의 달력에 같은 날이 둘이 된다.
    expect(values(feed(zh, family), "UID:")).toEqual(values(feed(ko, family), "UID:"));
  });

  it("전화 달력에 넣는 날짜는 서기 그대로다", () => {
    const starts = values(feed(th, [home(1)]), "DTSTART;VALUE=DATE:");
    expect(starts).toEqual(values(feed(wordsOf("en"), [home(1)]), "DTSTART;VALUE=DATE:"));
    expect(starts.length).toBeGreaterThan(0);
  });
});
