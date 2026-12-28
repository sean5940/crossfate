// @vitest-environment node
/** 이번 주·올해·그룹 운세의 한국어 밖 글이 한국어와 같은 칸을 갖고 다른 언어 글을 담지 않는지 본다. 새 언어를 더하면 `SCRIPTS` 에 글자 범위를 적는다. */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import {
  groupAreaMessages,
  groupPageMessages,
  joinMessages,
  joinVisibilityNotice,
  keptPanelMessages,
  linkActionMessages,
} from "@/components/fortune-calendar/group-messages";
import { periodDeepMessages, weekAreaMessages, yearAreaMessages, yearMatchTitle } from "@/components/fortune-calendar/messages";
import { formatWeekRange } from "@/server/fortune-calendar/date-format";
import { fortuneLines } from "@/server/fortune-calendar/lines";
import type { FortuneLines } from "@/server/fortune-calendar/lines";
import type { FortunePerson } from "@/server/fortune-calendar/person-source";
import { sentenceOfIndex, workTipOfIndex, yearDeepSections, yearFortune, yearMatchLine } from "@/server/fortune-calendar/year-content";
import { WEEKLY_LINE_POOLS, WEEKLY_READING_NUMBER_LINES } from "@/server/fortune-calendar/weekly-dictionary";
import { WORK_TIP_LINES, YEAR_FLOW_NUMBER_LINES, YEAR_MONTH_LINES } from "@/server/fortune-calendar/year-dictionary";
import { GROUP_AXIS_READINGS, GROUP_AXIS_TIPS, localizeStoredGroupDeep } from "@/server/groups/group-deep-content";
import type { WorkAxisId } from "@/server/groups/work-axes";
import { shownYear } from "@/server/newyear/shown-year";

import { SUPPORTED_LOCALES } from "../config";
import { FORTUNE_CALENDAR_LOCALES, isFortuneCalendarLocale, type FortuneCalendarForeignLocale } from "../fortune-calendar-locales";
import { fortuneScreens, type FortuneScreens } from "../fortune-calendar-screens";

/** 숫자와 부호 말고 그 언어 글에 나와도 되는 글자다. */
const SCRIPTS: Readonly<Record<FortuneCalendarForeignLocale, string>> = {
  en: "\\p{Script=Latin}",
  ja: "\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Han}\u30fc",
  "zh-hant": "\\p{Script=Han}",
  // 태국어 글에는 상표 이름(CROSSFATE)이 라틴 글자로 나온다. 성조와 모음 부호까지 태국 글자에 든다.
  th: "\\p{Script=Thai}CROSFATE",
  vi: "\\p{Script=Latin}",
};
const FOREIGN = FORTUNE_CALENDAR_LOCALES.filter((locale): locale is FortuneCalendarForeignLocale => locale !== "ko");
const AXES = Object.keys(GROUP_AXIS_READINGS) as WorkAxisId[];
const INDEXES = Array.from({ length: 50 }, (_, index) => index);
const AT = new Date("2027-03-04T03:00:00.000Z");
const PERSON: FortunePerson = { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 };

interface TextAt {
  path: string;
  text: string;
}

function textsOf(value: unknown, path = ""): TextAt[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => textsOf(child, `${path}.${key}`));
}

const slotsOf = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

function copyOf(locale: FortuneCalendarForeignLocale): { screens: FortuneScreens; lines: FortuneLines } {
  const screens = fortuneScreens(locale);
  const lines = fortuneLines(locale);
  if (screens === undefined || lines === null) throw new Error(`한국어 밖 자료가 없다: ${locale}`);
  return { screens, lines };
}

/** 함수 칸은 넣을 수 있는 값으로 불러 화면에 나오는 글로 바꾼다. 날짜를 받는 칸이면 `period` 에 기간 값을 준다. */
function called(messages: object, period: number | string = 2027): TextAt[] {
  return Object.entries(messages).flatMap(([key, value]) => {
    if (typeof value !== "function") return textsOf(value, key);
    const args = /linkLabel|groupLine/.test(key) ? [AT, "left"] : /axisLine/.test(key) ? ["label", 70] : /yearLine/.test(key) ? [2027, "line"] : [period];
    return textsOf((value as (...input: unknown[]) => unknown)(...args), key);
  });
}

it("화면이 있는 언어와 없는 언어가 갈리고 없는 언어의 글을 물으면 던진다", () => {
  expect(fortuneScreens("ko")).toBeUndefined();
  expect(fortuneLines("ko")).toBeNull();
  for (const locale of SUPPORTED_LOCALES.filter((one) => !isFortuneCalendarLocale(one))) {
    expect(() => fortuneScreens(locale), locale).toThrow();
    expect(() => fortuneLines(locale), locale).toThrow();
  }
});

describe.each(FOREIGN)("%s 이번 주·올해·그룹 운세 글", (locale) => {
  const { screens, lines } = copyOf(locale);
  const texts = [...textsOf(screens, "screens"), ...textsOf(lines, "lines")];

  it("영어와 칸·줄 수·채울 자리가 같고 한국어 사전과 문장 수가 같다", () => {
    const en = copyOf("en");
    const shape = (all: TextAt[]) => all.map(({ path, text }) => [path, slotsOf(text)]);
    expect(shape(texts)).toEqual(shape([...textsOf(en.screens, "screens"), ...textsOf(en.lines, "lines")]));
    expect(lines.week.pools.map((pool) => pool.length)).toEqual(WEEKLY_LINE_POOLS.map((pool) => pool.length));
    expect(lines.week.numbers).toHaveLength(WEEKLY_READING_NUMBER_LINES.length);
    expect(lines.year.flowNumbers).toHaveLength(YEAR_FLOW_NUMBER_LINES.length);
    expect(lines.year.months).toHaveLength(YEAR_MONTH_LINES.length);
    for (const id of AXES) expect(lines.axes[id].readings, id).toHaveLength(GROUP_AXIS_READINGS[id].length);
  });

  it("빈 글과 다른 언어 글자와 그림 문자가 없다", () => {
    // 해만 적는 줄처럼 채울 자리뿐인 글은 자리를 뺀 나머지가 비어도 된다.
    const allowed = new RegExp(`^[${SCRIPTS[locale]}\\p{N}\\p{P}\\p{Sm}\\p{Zs}]*$`, "u");
    const bad = texts.filter(({ path, text }) => path !== "lines.join" /* 문장이 아니라 사이에 넣는 글자다 */ &&(text.trim() === "" || !allowed.test(text.replace(/\{\w+\}/g, ""))));
    expect(bad).toEqual([]);
  });

  it("한 묶음 안에 같은 문장이 두 번 나오지 않는다", () => {
    const pools: (readonly string[])[] = [
      lines.week.pools.flat(),
      lines.week.numbers,
      Object.values(lines.week.first),
      Object.values(lines.week.second),
      Object.values(lines.year.fortuneGods),
      lines.year.fortuneNumbers,
      Object.values(lines.year.flowGods),
      lines.year.flowNumbers,
      lines.year.months,
      Object.values(lines.year.advice),
      ...AXES.map((id) => lines.axes[id].readings),
    ];
    for (const pool of pools) expect(new Set(pool).size, pool[0]).toBe(pool.length);
  });

  it("그해 궁합·일 말투·요령의 쉰 순번이 저마다 다른 온전한 문장이다", () => {
    const { year, join } = lines;
    const sets = [
      INDEXES.map((index) => sentenceOfIndex(index, year.matchFirst, year.matchSecond, year.matchClosings, join)),
      INDEXES.map((index) => sentenceOfIndex(index, year.workFirst, year.workSecond, year.workClosings, join)),
      INDEXES.map((index) => workTipOfIndex(lines, index)),
    ];
    for (const sentences of sets) {
      expect(new Set(sentences).size).toBe(INDEXES.length);
      expect(sentences.filter((sentence) => /undefined|^\s|\s$|\s{2}/.test(sentence))).toEqual([]);
    }
  });

  it("화면 문구 함수가 모든 자리를 채운다", () => {
    const shown = [
      ...called(weekAreaMessages(screens), "2027-03-01"),
      ...called(yearAreaMessages(screens)),
      ...called(groupAreaMessages(screens)),
      ...called(linkActionMessages(screens)),
      ...called(joinMessages(screens)),
      // 새로 사라는 안내(tipsIntro)는 결제를 받지 않는 언어에 없다.
      ...called({ ...groupPageMessages(screens), tipsIntro: [] }),
      ...called(keptPanelMessages(screens)),
      ...(["week-deep", "year-deep", "group-deep"] as const).flatMap((product) => {
        const period = product === "week-deep" ? "2027-03-01" : "2027";
        return [true, false].flatMap((isCurrent) => called(periodDeepMessages(screens, product, period, isCurrent), period));
      }),
      { path: "match", text: yearMatchTitle(screens, 2027) },
      { path: "visibility", text: joinVisibilityNotice(screens) },
      { path: "range", text: formatWeekRange(screens.dates, "2027-03-01") },
    ];
    expect(shown.length).toBeGreaterThan(80);
    expect(shown.filter(({ text }) => text.trim() === "" || /[{}]|undefined|NaN|\[object|[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(text))).toEqual([]);
  });

  it("해를 적는 글이 모두 신년 화면과 같은 해를 적는다", () => {
    const area = yearAreaMessages(screens);
    const group = groupPageMessages(screens);
    const kept = keptPanelMessages(screens);
    const deep = periodDeepMessages(screens, "year-deep", "2027", true);
    const shown = [
      area.title(2027),
      area.nextChange(2027),
      yearMatchTitle(screens, 2027),
      deep.title,
      deep.pastItem("2027"),
      group.yearLine(2027, ""),
      group.tipsTitle(2027),
      groupAreaMessages(screens).linkLabel(AT),
      kept.title(2027),
      kept.groupLine(AT, "left"),
      yearFortune(PERSON, 2027, locale),
      yearMatchLine({ a: PERSON, b: PERSON }, 2027, locale),
      yearDeepSections(PERSON, 2027, locale).at(-1)?.body ?? "",
    ];
    for (const text of shown) expect(text.match(/\d{4}/g), text).toEqual([String(shownYear(locale, 2027))]);
  });

  it("숫자 다섯 줄을 복권이라고 부르거나 당첨을 말하지 않는다", () => {
    const { sectionTitles, numbersNote } = screens.week;
    const shown = [...sectionTitles, numbersNote].join(" ");
    expect(shown).not.toMatch(/lott|jackpot|winning|\u30ed\u30c8|\u5b9d\u304f\u3058|\u5f53\u305f\u308a|\u5f53\u9078/i);
  });

  it("저장된 한국어 풀이와 요령을 모두 같은 순번의 그 언어 문장으로 바꾼다", () => {
    for (const id of AXES) {
      GROUP_AXIS_READINGS[id].forEach((reading, index) => {
        const { axes } = localizeStoredGroupDeep({ memberNo: 1, axes: [{ id, label: "", score: 50, reading }], workTip: "" }, locale);
        expect(axes).toEqual([{ id, label: lines.axes[id].label, score: 50, reading: lines.axes[id].readings[index] }]);
      });
      WORK_TIP_LINES.forEach((tip, index) => {
        const { workTip } = localizeStoredGroupDeep({ memberNo: 1, axes: [], workTip: `${GROUP_AXIS_TIPS[id]} ${tip}` }, locale);
        expect(workTip).toBe(`${lines.axes[id].tip}${lines.join}${workTipOfIndex(lines, index)}`);
      });
    }
  });

  it("사전에서 찾지 못한 저장된 문장은 한국어 그대로 내지 않고 비운다", () => {
    const stored = { memberNo: 1, axes: [{ id: "pace" as const, label: "일하는 속도", score: 50, reading: "옛 문장이에요." }], workTip: "옛 요령이에요." };
    expect(localizeStoredGroupDeep(stored, locale)).toEqual({
      memberNo: 1,
      axes: [{ id: "pace", label: lines.axes.pace.label, score: 50, reading: "" }],
      workTip: "",
    });
    expect(localizeStoredGroupDeep(stored, "ko")).toBe(stored);
  });
});
