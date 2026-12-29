// 서로 부르는 말 쪽을 글과 서버가 그린 HTML 로 본다.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ELDER_HANGUL, elderWord, schoolEntryYear } from "@crossfate/engines/calling";
import { withJosa } from "@crossfate/narrate";

import { KoreanNameHow } from "@/components/korean-name/KoreanNameHow";
import { koreanNameHowCopy } from "@/content/korean-name";
import { sourceUrls, whatToCallCopy, type CalledName } from "@/content/what-to-call";
import { KOREAN_NAME_INDEXED_LOCALES } from "@/i18n/korean-name-locales";
import { isWhatToCallLocale, WHAT_TO_CALL_LOCALES, type WhatToCallLocale } from "@/i18n/what-to-call-locales";
import { shownYear } from "@/server/newyear/shown-year";
import { whatToCallJsonLd, whatToCallMetadata } from "@/server/seo/what-to-call-head";

import { WhatToCallPage } from "../WhatToCallPage";

vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), usePathname: () => "/en/what-to-call", useRouter: () => ({}), useSearchParams: () => new URLSearchParams() }));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const strings = (value: unknown): string[] =>
  typeof value === "string" ? [value] : typeof value === "object" && value !== null ? Object.values(value).flatMap(strings) : [];
const hangulIn = (value: unknown): readonly string[] => strings(value).join("").match(/[\u3131-\u318e\uac00-\ud7a3]/g) ?? [];
const read = (locale: WhatToCallLocale): Record<string, unknown> => JSON.parse(readFileSync(new URL(`../../../content/what-to-call/${locale}.json`, import.meta.url), "utf8")) as Record<string, unknown>;
const page = (locale: WhatToCallLocale): string => renderToStaticMarkup(<WhatToCallPage locale={locale} />);
const plain = (html: string): string => html.replace(/<[^>]+>/g, "").replaceAll("\u2060", "").replaceAll("\u00a0", " ").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

/** 화면의 글에서 이름 목록과 한 언어에만 있는 줄을 뺀 열쇠다. */
function keysOf(value: unknown, at = ""): string[] {
  if (/\.(?:koreanNames|yourNames|spelling)$/.test(at)) return [];
  if (typeof value !== "object" || value === null) return [at];
  return Object.entries(value).flatMap(([name, child]) => keysOf(child, `${at}.${name}`));
}

describe("서로 부르는 말의 글", () => {
  it("모든 언어의 열쇠가 같다", () => {
    for (const locale of WHAT_TO_CALL_LOCALES) {
      // 문단과 덧붙이는 말의 수는 언어마다 다르다.
      const keys = (one: WhatToCallLocale) => keysOf(read(one)).filter((key) => !/^\.(?:copy\.lines\.\d+\.note|ahOrYa\.body\.\d+|close\.notes\.\d+)$/.test(key)).sort();
      expect(keys(locale), locale).toEqual(keys("en"));
    }
  });

  // 부르는 말은 집안과 일터마다 다르다. 꼭 그래야 한다고 적지 않는다.
  it("시키는 말과 이모지가 없다", () => {
    for (const locale of WHAT_TO_CALL_LOCALES) {
      for (const text of strings(read(locale))) {
        expect(text).not.toMatch(/\b(?:must|have to|has to)\b/i);
        expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
      }
    }
  });

  it("이름 짓는 법 쪽과 같은 문단이 없다", () => {
    for (const locale of WHAT_TO_CALL_LOCALES) {
      const how = new Set(strings(koreanNameHowCopy(locale)).filter((text) => text.length > 20));
      expect(strings(read(locale)).filter((text) => how.has(text)), locale).toEqual([]);
    }
  });

  it("화면의 이름 뒤에 붙은 아와 야가 받침 규칙과 같다", () => {
    for (const locale of WHAT_TO_CALL_LOCALES) {
      const { koreanNames, yourNames } = whatToCallCopy(locale).ahOrYa;
      const names: readonly CalledName[] = [...koreanNames, ...yourNames];
      const calls = names.flatMap(({ call, or }) => (or === undefined ? [call] : [call, or.call]));
      expect(calls.length, locale).toBeGreaterThanOrEqual(11);
      for (const call of calls) expect(withJosa(call.slice(0, -1), "아"), locale).toBe(call);
    }
    expect(withJosa("민지", "아")).toBe("민지야");
  });

  it("일본 이름은 「ん」 으로 끝난 것만 아가 붙는다", () => {
    for (const { name = "", call } of whatToCallCopy("ja").ahOrYa.yourNames) expect(call.endsWith("아"), name).toBe(name.endsWith("\u3093"));
  });

  it("사전의 주소는 그 언어의 판이다", () => {
    expect(WHAT_TO_CALL_LOCALES.map((locale) => [locale, sourceUrls(locale)[0]])).toEqual([
      ["en", "https://krdict.korean.go.kr/eng/"],
      ["ja", "https://krdict.korean.go.kr/jpn/"],
      ["zh-hant", "https://krdict.korean.go.kr/chn/"],
      ["th", "https://krdict.korean.go.kr/tha/"],
    ]);
  });

  it("1~2월생을 설명하는 해가 셈한 입학 해와 맞는다", () => {
    expect(schoolEntryYear(1995, 2)).toBe(schoolEntryYear(1994, 3));
    expect(schoolEntryYear(1995, 2)).not.toBe(schoolEntryYear(1994, 2));
    expect(schoolEntryYear(2002, 2)).not.toBe(schoolEntryYear(2002, 3));
    expect(schoolEntryYear(2003, 2)).toBe(schoolEntryYear(2003, 3));
    const { title, body } = whatToCallCopy("en").earlyBirthday;
    expect(title).toContain("2002");
    for (const year of ["1995", "1994", "2002"]) expect(body).toContain(year);
    // 태국어는 해를 불기로 적는다.
    const thai = whatToCallCopy("th").earlyBirthday;
    expect(thai.title).toContain(String(shownYear("th", 2002)));
    for (const year of [1995, 1994, 2002]) expect(thai.body).toContain(String(shownYear("th", year)));
    expect(`${thai.title} ${thai.body}`).not.toMatch(/\b(?:19|20)\d{2}\b/);
  });

  it("일본어·번체·태국어 쪽에 나오는 한글이 그 쪽들의 글꼴에 모두 있다", () => {
    const opentype = createRequire(createRequire(import.meta.url).resolve("satori"))("@shuding/opentype.js") as {
      parse(data: ArrayBuffer): { charToGlyphIndex(char: string): number };
    };
    const bytes = readFileSync(new URL("../../../assets/fonts/hahmlet-700-what-to-call.ttf", import.meta.url));
    const font = opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer);
    for (const locale of WHAT_TO_CALL_LOCALES.filter((one) => one !== "en")) {
      const written = new Set([...hangulIn(read(locale)), ...whatToCallCopy(locale).copy.lines.flatMap(({ ko }) => [...ko])]);
      expect(written.size, locale).toBeGreaterThan(60);
      expect([...written].filter((char) => font.charToGlyphIndex(char) === 0), locale).toEqual([]);
    }
    expect(font.charToGlyphIndex("\ud7a3")).toBe(0);
  });
});

describe.each(WHAT_TO_CALL_LOCALES)("서로 부르는 말 쪽(%s)", (locale) => {
  const copy = whatToCallCopy(locale);

  it("스크립트 없이도 세 사이의 표와 이름, 복사할 말 여덟, 근거 일곱이 있다", () => {
    const html = page(locale);
    const captions = [...html.matchAll(/<caption[^>]*>(.*?)<\/caption>/g)].map(([, text]) => plain(text ?? ""));
    expect(captions).toEqual([copy.relation.close, copy.close.words.caption, copy.relation.work, copy.relation.met]);
    for (const { ko } of copy.copy.lines) expect(html).toMatch(new RegExp(`id="say-\\d" lang="ko"[^>]*>${ko.replace(/[?.]/g, "\\$&")}</p>`));
    expect(copy.copy.lines).toHaveLength(8);
    const urls = sourceUrls(locale);
    expect(urls).toHaveLength(7);
    expect(copy.sources.items).toHaveLength(7);
    for (const url of urls) expect(html).toContain(`href="${url.replaceAll("&", "&amp;")}"`);
    for (const id of ["ah-or-ya", "younger", "same-year", "early-birthday", "parents"]) expect(html).toContain(`<section id="${id}"`);
  });

  it("고르는 칸은 라디오 셋이고 처음에는 친한 사이다", () => {
    const radios = page(locale).match(/<input type="radio"[^>]*>/g) ?? [];
    expect(radios.map((radio) => [/id="([^"]+)"/.exec(radio)?.[1], radio.includes("checked")])).toEqual([["call-close", true], ["call-work", false], ["call-met", false]]);
  });

  it("네 낱말이 말하는 사람과 손위의 성별에 맞는 칸에 있다", () => {
    const table = plain(page(locale).split('data-ux-key="ux.what_to_call.01.words_table"')[1]?.split("</table>")[0]?.replaceAll("</td>", "|").replaceAll("</th>", "|") ?? "");
    const { words } = copy.close;
    const cell = (speaker: "woman" | "man", elder: "woman" | "man"): string => `${ELDER_HANGUL[elderWord(speaker, elder)]} ${words[elderWord(speaker, elder)]}`;
    expect(table).toContain(plain(`${words.olderWoman}|${words.olderMan}|${words.womanSays}|${cell("woman", "woman")}|${cell("woman", "man")}|${words.manSays}|${cell("man", "woman")}|${cell("man", "man")}|`));
  });

  it("본문의 한글에는 모두 한국어 표시가 있다", () => {
    const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(page(locale))?.[1] ?? "";
    expect(hangulIn(main).length).toBeGreaterThan(200);
    const rest = main.replace(/<(p|span)(?=[^>]*lang="ko")[^>]*>[^<]*<\/\1>/g, "");
    expect(hangulIn(rest)).toEqual([]);
  });

  it("글이 한 자도 빠지지 않고 화면에 나온다", () => {
    const text = plain(page(locale));
    const { copy: phrases } = copy;
    // 검색 글은 화면에 없고, 복사 알림은 누른 뒤에 나온다.
    const unused = new Set([...strings(copy.seo), phrases.copied, phrases.failed]);
    for (const line of strings(copy).filter((one) => !unused.has(one))) expect(text).toContain(plain(line));
  });

  it("검색 제목과 설명, 구조화 데이터 두 덩이가 글과 같다", () => {
    const { title, description, alternates } = whatToCallMetadata(locale);
    expect(String(title)).toContain(copy.seo.title);
    expect(description).toBe(copy.seo.description);
    expect(alternates?.canonical).toBe(`https://crossfate.app/${locale}/what-to-call`);
    const blocks = whatToCallJsonLd(locale).map((json) => JSON.parse(json) as { "@type": string });
    expect(blocks.map((block) => block["@type"])).toEqual(["WebPage", "BreadcrumbList"]);
    expect(JSON.stringify(blocks)).toContain(copy.heading);
  });
});

it("이름 짓는 법 쪽은 글이 있는 언어에서만 이 쪽으로 잇는다", () => {
  for (const locale of KOREAN_NAME_INDEXED_LOCALES) {
    const html = renderToStaticMarkup(<KoreanNameHow locale={locale} />);
    expect(html.includes("/what-to-call"), locale).toBe(isWhatToCallLocale(locale));
    if (isWhatToCallLocale(locale)) expect(plain(html)).toContain(whatToCallCopy(locale).heading);
  }
});
