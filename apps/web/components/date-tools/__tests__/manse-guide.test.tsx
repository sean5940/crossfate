// @vitest-environment node
/** 만세력의 보기 표와 읽는 법이 자바스크립트 없이 읽히는 HTML 로 나오는지, 적힌 값이 고정한 값과 같은지 본다. */
import { computeManseTable } from "@crossfate/engines/date-tools";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ManseExample } from "@/components/date-tools/ManseExample";
import { MANSE_CASES, ManseGuide } from "@/components/date-tools/ManseGuide";
import { ELEMENT_BAND, WoodType } from "@/components/date-tools/WoodType";
import { dateToolScreenCopy } from "@/content/date-tools";
import { BRANCH_GLYPHS, ELEMENTS, STEM_GLYPHS, STEM_IDS, STEMS, TEN_GODS } from "@/content/date-tools/codes";
import type { AppLocale } from "@/i18n/config";
import { EXAMPLE_BIRTH } from "@/lib/date-tools/manse-example";
import { contrastRatio, KR_TOKENS, type KrTheme } from "@/lib/design/kr-tokens";

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const satisfies readonly AppLocale[];

const count = (html: string, part: string) => html.split(part).length - 1;
const textOf = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

describe.each(LOCALES)("%s", (locale) => {
  const example = renderToStaticMarkup(<ManseExample locale={locale} />);
  const guide = renderToStaticMarkup(<ManseGuide locale={locale} />);

  it("보기 표에 여덟 활자가 있고 지어낸 날의 해를 적는다", () => {
    const letters = [...`${STEM_GLYPHS}${BRANCH_GLYPHS}`];
    const cut = [...example.matchAll(/lang="zh-Hant"[^>]*>([^<])</g)].map(([, glyph]) => glyph);
    expect(cut).toHaveLength(8);
    expect(cut.every((glyph) => letters.includes(glyph ?? ""))).toBe(true);
    expect(textOf(example)).toContain(EXAMPLE_BIRTH.date.slice(0, 4));
    expect(textOf(example)).toContain(EXAMPLE_BIRTH.time);
  });

  it("일간 표의 줄마다 주소로 바로 갈 자리가 하나씩 있다", () => {
    for (const id of STEM_IDS) expect(count(guide, ` id="${id}"`), id).toBe(1);
    expect(count(guide, '.stem_row"')).toBe(10);
  });

  it("십신 열 가지 이름이 모두 있다", () => {
    const { tenGods } = dateToolScreenCopy(locale).names;
    for (const god of TEN_GODS) expect(textOf(guide), god).toContain(tenGods[god]);
  });

  it("같은 id 를 두 번 쓰지 않고 제목은 h2 부터 시작한다", () => {
    const ids = [...`${example}${guide}`.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(`${example}${guide}`).not.toContain("<h1");
  });

  it("무엇을 보는지 알리는 세 줄이 있다", () => {
    for (const name of ["guide_pillars", "guide_luck", "guide_words"]) expect(count(guide, `.${name}"`), name).toBe(1);
  });

  it("근거 주소 셋을 새 창으로 연다", () => {
    expect(guide.match(/href="https:\/\/[^"]+" target="_blank" rel="noopener noreferrer"/g)).toHaveLength(3);
  });

  it("안쪽 주소는 그 언어의 것이다", () => {
    const inner = [...guide.matchAll(/href="(\/[^"]*)"/g)].map(([, href]) => href ?? "");
    expect(inner.length).toBeGreaterThanOrEqual(3);
    if (locale === "ko") expect(inner.filter((href) => /^\/(en|ja|zh-hant|th|vi)(\/|$)/.test(href))).toEqual([]);
    else expect(inner.filter((href) => !href.startsWith(`/${locale}/`))).toEqual([]);
  });
});

it("보기 날짜는 아직 오지 않았고 오행 다섯 가지가 다 나온다", () => {
  expect(EXAMPLE_BIRTH.date > "2026-12-25").toBe(true);
  const table = computeManseTable(EXAMPLE_BIRTH);
  if (!table.ok) throw new Error(table.error);
  expect(Object.values(table.elements).every((value) => value > 0)).toBe(true);
});

it("규칙이 갈리는 세 경우의 값이 고정한 값과 같다", () => {
  const values = MANSE_CASES.map(({ id, columns, examples }) => [
    id,
    examples.map((input) => {
      const table = computeManseTable(input);
      if (!table.ok) throw new Error(table.error);
      return columns.map((column) => `${table[column]?.pillar.stem}${table[column]?.pillar.branch}`).join(" ");
    }),
  ]);
  expect(Object.fromEntries(values)).toEqual({
    term: ["계묘 을축", "갑진 병인"],
    midnight: ["갑진 을해", "갑진 병자", "을사 병자"],
    place: ["정사 병오", "정묘 정미", "정묘 병오", "정묘 병오"],
  });
});

describe.each(["light", "dark"] as const satisfies readonly KrTheme[])("%s 판의 활자", (theme) => {
  const tokens = KR_TOKENS[theme] as Readonly<Record<string, string>>;
  /** 클래스에서 그 판의 바탕과 글자 색을 읽는다. 어두운 판 색이 따로 없으면 밝은 판 것을 쓴다. */
  function pairOf(className: string): [string, string] {
    const read = (part: "bg" | "text") => {
      const light = new RegExp(`(?:^|\\s)${part}-\\(--(kr-[a-z0-9-]+)\\)`).exec(className)?.[1];
      const dark = new RegExp(`dark:${part}-\\(--(kr-[a-z0-9-]+)\\)`).exec(className)?.[1];
      const token = theme === "dark" ? (dark ?? light) : light;
      const hex = token === undefined ? undefined : tokens[token];
      if (hex === undefined) throw new Error(`${className} 에서 ${part} 색을 찾지 못했다`);
      return hex;
    };
    return [read("text"), read("bg")];
  }

  it.each([false, true])("한자와 바탕의 대비가 4.5 를 넘는다(나 %s)", (me) => {
    const html = renderToStaticMarkup(<WoodType letter={{ stem: "갑" }} sound="갑" element="목" me={me} />);
    const face = /lang="zh-Hant"[^>]*class="([^"]+)"/.exec(html)?.[1] ?? "";
    expect(contrastRatio(...pairOf(face))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(ELEMENTS)("%s 띠와 그 위 글자의 대비가 4.5 를 넘는다", (element) => {
    expect(contrastRatio(...pairOf(ELEMENT_BAND[element]))).toBeGreaterThanOrEqual(4.5);
  });
});

it("한자는 활자 글꼴에 담은 스물두 글자다", () => {
  expect(new Set(`${STEM_GLYPHS}${BRANCH_GLYPHS}`).size).toBe(22);
  expect(STEM_GLYPHS).toHaveLength(STEMS.length);
});
