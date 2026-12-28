// @vitest-environment jsdom
/** 손 없는 날 달별 쪽이 일간마다 맞는 날, 날마다의 일진, 앞뒤로 가까운 날과 공휴일을 여섯 언어에서 바르게 적는지 본다. */
import { computeManseTable, pickTaekil, TAEKIL_MAX_PICKS, TAEKIL_RULES } from "@crossfate/engines/date-tools";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { dateToolCopy, dateToolScreenCopy } from "@/content/date-tools";
import { stemIdOf, STEMS, type Stem } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { SONNAL_MONTHS, type SonnalMonth } from "@/lib/date-tools/sonnal";
import { iljinOf } from "@/server/date-tools/first-look";
import { sonnalCalendar, sonnalNearbyFacts, sonnalPickNear, sonnalPicks } from "@/server/date-tools/sonnal";

import { iljinDayText } from "../messages";
import { SonnalMonthView } from "../SonnalMonthView";

vi.setConfig({ testTimeout: 60_000 });

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const satisfies readonly AppLocale[];

/** 열흘을 이어 열 일간이 하나씩 나오는 생일이다. */
const BIRTHS = new Map(
  Array.from({ length: 10 }, (_, index) => {
    const date = `1990-05-${10 + index}`;
    const table = computeManseTable({ date });
    if (!table.ok) throw new Error(table.error);
    return [table.dayMaster, date] as const;
  }),
);

function screenOf(locale: AppLocale, month: SonnalMonth) {
  const root = document.implementation.createHTMLDocument();
  root.body.innerHTML = renderToStaticMarkup(<SonnalMonthView locale={locale} month={month} title="" />);
  const texts = (name: string) => [...root.querySelectorAll(`[data-ux-key$=".${name}"]`)].map((node) => node.textContent ?? "");
  return {
    rows: [...root.querySelectorAll('[data-ux-key$=".sonnal_pick_row"]')].map((row) => ({
      stem: row.querySelector("th")?.textContent,
      days: row.querySelector("td")?.textContent ?? "",
    })),
    facts: texts("sonnal_fact"),
    days: texts("sonnal_day"),
    near: texts("sonnal_pick_near"),
    all: root.body.textContent ?? "",
  };
}

/** 택일 도구가 이 일간의 이사 날로 고르는 날이다. 도구는 `picks` 를 다섯에서 자르므로 `fits` 는 자르기 전의 날을 다 낸다. */
function toolDays(stem: Stem, month: SonnalMonth) {
  const result = pickTaekil({ date: BIRTHS.get(stem) ?? "" }, "move", month);
  if (!result.ok) throw new Error(result.error);
  const fits = result.days.filter(({ sonFree, relation }) => sonFree && TAEKIL_RULES.move.favored.includes(relation));
  return { fits: fits.map(({ date }) => date), picks: result.picks.map(({ date }) => date) };
}

it.each(SONNAL_MONTHS)("%s 의 표는 택일 도구가 고르는 이사 날과 같다", (month) => {
  for (const { stem, days } of sonnalPicks(sonnalCalendar(month))) {
    const { fits, picks } = toolDays(stem, month);
    const dates = days.map(({ date }) => date);
    expect(dates, stem).toEqual(fits);
    expect(dates.slice(0, TAEKIL_MAX_PICKS), stem).toEqual(picks);
  }
});

describe.each(LOCALES)("%s", (locale) => {
  const { sonnal, date } = dateToolCopy(locale);
  const screenCopy = dateToolScreenCopy(locale);
  const { stems } = manseDayCopy(locale);
  const screens = SONNAL_MONTHS.map((month) => ({ month, screen: screenOf(locale, month) }));

  it("표가 열 줄이고 줄마다 그 일간에 맞는 손 없는 날을 적는다", () => {
    for (const { month, screen } of screens) {
      const expected = sonnalPicks(sonnalCalendar(month)).map(({ stem, days }) => ({
        stem: stems[stemIdOf(stem)].label,
        days:
          days.length === 0
            ? sonnal.pickNone
            : days
                .map(({ day, weekday }) => fmt(sonnal.pickItem, { day, weekday: date.weekdaysShort[weekday] ?? "" }))
                .join(sonnal.separator),
      }));
      expect(expected).toHaveLength(10);
      expect(screen.rows, month).toEqual(expected);
    }
  });

  it("날마다 만세력 화면과 같은 이름으로 일진을 적는다", () => {
    for (const { month, screen } of screens) {
      const { sonFreeDays } = sonnalCalendar(month);
      expect(screen.days).toHaveLength(sonFreeDays.length);
      sonFreeDays.forEach((day, index) => {
        expect(screen.days[index], day.date).toContain(iljinDayText(screenCopy, iljinOf(day.date).pillar));
      });
    }
  });

  it("달이 다르면 새 글도 다르다", () => {
    const added = screens.map(({ month }) => sonnalNearbyFacts(locale, sonnalCalendar(month)).join("\n"));
    expect(new Set(added).size).toBe(SONNAL_MONTHS.length);
    // 2027년 11월과 12월은 손 없는 날의 천간이 같아 표가 같다. 요일은 다르다.
    const tables = screens.map(({ screen }) => screen.rows.map(({ days }) => days).join("\n"));
    expect(new Set(tables).size).toBe(SONNAL_MONTHS.length);
  });

  it("빈 줄이 있는 달에만 가까운 날을 알리고 채우지 못한 자리와 이모지가 없다", () => {
    for (const { month, screen } of screens) {
      const empty = screen.rows.some(({ days }) => days === sonnal.pickNone);
      expect(screen.near.length, month).toBe(empty ? 1 : 0);
      const added = [...screen.facts, ...screen.near, ...screen.rows.map(({ days }) => days), screen.all].join("\n");
      expect(added, month).not.toMatch(/undefined|NaN|\{\w+(?::[^}]*)?\}|\p{Extended_Pictographic}/u);
      if (locale !== "ko") expect(`${screen.facts.join("")}${screen.near.join("")}${screen.days.join("")}`).not.toMatch(/[가-힣]/);
    }
  });
});

describe("한국어 문장", () => {
  const near = (month: SonnalMonth) => sonnalPickNear("ko", sonnalCalendar(month));
  const facts = (month: SonnalMonth) => sonnalNearbyFacts("ko", sonnalCalendar(month));

  const NEAR_LEAD = "이달에 맞는 날이 없다면 가장 가까운 날은 ";
  /** 쪽을 연 달보다 앞뒤로 넓다. 가장 가까운 날은 목록 밖에 있을 수 있다. */
  const AROUND = [2026, 2027, 2028].flatMap((year) =>
    Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, "0")}` as SonnalMonth),
  );

  it("이달에 맞는 날이 없는 일간을 가까운 날이 같은 것끼리 묶는다", () => {
    expect(near("2027-03")).toBe(`${NEAR_LEAD}갑목·무토 2월 26일과 5월 14일, 을목 2026년 10월 30일과 5월 14일, 기토 2월 26일과 7월 12일이에요.`);
  });

  it.each(SONNAL_MONTHS)("%s 의 가까운 날은 택일 도구로 앞뒤 달을 찾은 날과 같다", (month) => {
    const expected = STEMS.flatMap((stem) => {
      if (toolDays(stem, month).fits.length > 0) return [];
      const fits = AROUND.flatMap((other) => toolDays(stem, other).fits);
      const dates = [fits.findLast((date) => date < month), fits.find((date) => date > month)];
      return [[manseDayCopy("ko").stems[stemIdOf(stem)].name, dates] as const];
    });
    const written = (near(month) ?? NEAR_LEAD).slice(NEAR_LEAD.length).split(", ").flatMap((item) => {
      const dates = [...item.matchAll(/(?:(\d+)년 )?(\d+)월 (\d+)일/g)].map(
        ([, year = month.slice(0, 4), monthNo = "", day = ""]) => `${year}-${monthNo.padStart(2, "0")}-${day.padStart(2, "0")}`,
      );
      return item === "" ? [] : (item.split(" ")[0] ?? "").split("·").map((name) => [name, dates] as const);
    });
    expect(Object.fromEntries(written)).toEqual(Object.fromEntries(expected));
  });

  it("해가 바뀌는 날에는 해를 적는다", () => {
    expect(facts("2027-01")).toEqual(["전달의 마지막 손 없는 날은 2026년 12월 28일 월요일이고 다음 달의 첫 손 없는 날은 2월 5일 금요일이에요."]);
  });

  it("목록의 양 끝 달도 쪽이 없는 달까지 앞뒤를 다 적는다", () => {
    expect(facts("2026-12")).toEqual(["전달의 마지막 손 없는 날은 11월 28일 토요일이고 다음 달의 첫 손 없는 날은 2027년 1월 6일 수요일이에요."]);
    expect(near("2026-12")).toBe(`${NEAR_LEAD}을목 10월 30일과 2027년 5월 14일, 신금 9월 1일과 2027년 3월 16일, 임수 10월 30일과 2027년 3월 16일이에요.`);
    expect(facts("2027-12").at(-1)).toBe("전달의 마지막 손 없는 날은 11월 27일 토요일이고 다음 달의 첫 손 없는 날은 2028년 1월 5일 수요일이에요.");
    expect(near("2027-12")).toBe(`${NEAR_LEAD}을목 9월 20일과 2028년 3월 4일, 병화 10월 19일과 2028년 3월 4일, 기토 10월 19일과 2028년 6월 1일이에요.`);
  });

  it("공휴일과 겹치는 달은 넷이고 조사가 받침을 따른다", () => {
    const holidays = SONNAL_MONTHS.flatMap((month) => facts(month).filter((fact) => fact.startsWith("공휴일")));
    expect(holidays).toEqual([
      "공휴일과 겹치는 날은 6일 설 연휴예요.",
      "공휴일과 겹치는 날은 5일 어린이날이에요.",
      "공휴일과 겹치는 날은 9일 한글날이에요.",
      "공휴일과 겹치는 날은 27일 성탄절 대체공휴일이에요.",
    ]);
  });

  it("띠가 부딪히는 날, 비용과 예약, 길흉을 말하지 않는다", () => {
    for (const month of SONNAL_MONTHS) {
      const added = [...facts(month), near(month) ?? "", dateToolCopy("ko").sonnal.pickAbout, dateToolCopy("ko").sonnal.pickRule].join(" ");
      expect(added).not.toMatch(/상충|비용|예약|행운|불운|체계|갈림|수비학|다만|입니다|습니다/);
    }
  });
});
