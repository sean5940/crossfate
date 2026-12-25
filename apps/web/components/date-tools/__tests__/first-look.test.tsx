// @vitest-environment node
/** 일진과 택일이 생년월일을 넣기 전에도 읽을 표를 HTML 로 내는지 여섯 언어에서 본다. */
import { TAEKIL_RULES } from "@crossfate/engines/date-tools";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { dateToolCopy, dateToolScreenCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { taekilSample } from "@/server/date-tools/first-look";

import { IljinToday, IljinWeek } from "../IljinToday";
import { PURPOSES } from "../messages";
import { TaekilRules, TaekilSample } from "../TaekilLook";

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const satisfies readonly AppLocale[];
const TODAY = "2026-12-25";

const count = (html: string, part: string) => html.split(part).length - 1;
const textOf = (html: string) => html.replace(/<[^>]*>/g, " ").replaceAll("&#x27;", "'").replace(/\s+/g, " ");

describe.each(LOCALES)("%s", (locale) => {
  const { stems, branches, tenGods } = dateToolScreenCopy(locale).names;
  const { iljinNow, taekilLook } = dateToolCopy(locale);

  it("오늘의 간지와 날짜, 한국 시각이라는 안내를 적는다", () => {
    const html = renderToStaticMarkup(<IljinToday locale={locale} today={TODAY} />);
    // 2026년 12월 25일은 계유일이고 음력 11월 17일이다.
    expect(html).toContain("\u7678");
    expect(html).toContain("\u9149");
    expect(textOf(html).toLowerCase()).toContain(stems.계.toLowerCase());
    expect(textOf(html).toLowerCase()).toContain(branches.유.toLowerCase());
    expect(html).toContain(`dateTime="${TODAY}"`);
    expect(textOf(html)).toContain("17");
    expect(textOf(html)).toContain(iljinNow.note);
  });

  it("이번 주 표는 이레이고 오늘 줄이 하나다", () => {
    const html = renderToStaticMarkup(<IljinWeek locale={locale} today={TODAY} />);
    expect(count(html, '.week_row"')).toBe(7);
    expect(count(html, 'aria-current="date"')).toBe(1);
    expect(count(textOf(html), ` ${iljinNow.today} `)).toBe(1);
  });

  it("규칙표의 십신이 엔진 규칙과 같다", () => {
    const rows = renderToStaticMarkup(<TaekilRules locale={locale} />).split("<tr").slice(2).map(textOf);
    expect(rows).toHaveLength(PURPOSES.length);
    PURPOSES.forEach((purpose, index) => {
      const { favored, sonFree } = TAEKIL_RULES[purpose];
      for (const god of favored) expect(rows[index], purpose).toContain(tenGods[god]);
      expect(rows[index], purpose).toContain(taekilLook[sonFree]);
    });
  });

  it("보기 달력에서 고른 날만 칠하고 그 아래에 같은 날을 적는다", () => {
    const html = renderToStaticMarkup(<TaekilSample locale={locale} today={TODAY} />);
    const { picks, days } = taekilSample(TODAY).picked;
    expect(count(html, 'data-picked="true"')).toBe(picks.length);
    expect(count(html, '.sample_pick"')).toBe(picks.length);
    expect(count(html, 'data-son-free="true"')).toBe(days.filter(({ sonFree }) => sonFree).length);
    expect(textOf(html)).not.toMatch(/[{}]|undefined/);
  });
});
