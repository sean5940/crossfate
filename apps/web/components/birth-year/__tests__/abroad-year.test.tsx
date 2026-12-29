// @vitest-environment jsdom
/** 해외 네 언어로 한국 설날을 소개하는 쪽(`/en/year/2027`, `/th/year/2027`)이다. 날짜는 바깥 자료의 값과 견준다. */
import { act, cleanup, render } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { lunarDayInSolar } from "@crossfate/engines/birth-year";
import { dayNumberOf } from "@crossfate/engines/birth-year/age";

import AgePage from "@/app/[locale]/age/page";
import SamjaePage from "@/app/[locale]/samjae/page";
import YearInfoPage, { generateMetadata } from "@/app/[locale]/year/[year]/page";
import { VISIT_SOURCE_URLS } from "@/content/year-abroad";
import { ABROAD_YEAR_LOCALES, yearInfoLocales, type AbroadYearLocale } from "@/i18n/birth-year-locales";
import { I18nProvider } from "@/i18n/client";
import { koreanEnglishPage, koreanOnlyPage } from "@/i18n/korean-only";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { hasLocaleRoute, languageAlternateHref } from "@/lib/i18n/language-links";
import { abroadYearCard, abroadYearView, SPLIT_YEARS } from "@/server/birth-year/abroad-view";
import { shownYear } from "@/server/newyear/shown-year";
import { footerGroups } from "@/server/seo/footer-links";
import { findPublicPage } from "@/server/seo/public-pages";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 60_000 });

const NOW = new Date("2026-12-25T03:00:00Z");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://birth-year.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const props = (locale: string, year = "2027") => ({ params: Promise.resolve({ locale, year }) });

const wrap = (locale: AbroadYearLocale, element: JSX.Element) => (
  <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
    {element}
  </I18nProvider>
);

async function mainOf(locale: AbroadYearLocale): Promise<HTMLElement> {
  // 줄을 붙드는 보이지 않는 글자는 빼고 읽는다.
  const html = renderToStaticMarkup(wrap(locale, await YearInfoPage(props(locale)))).replaceAll("\u2060", "");
  const main = new DOMParser().parseFromString(html, "text/html").querySelector("main");
  if (main === null) throw new Error("본문이 없다");
  return main;
}

describe("날짜의 근거", () => {
  it("한국 설날은 2월 7일, 중국 춘절은 2월 6일이다(한국천문연구원, 홍콩천문대)", () => {
    expect(lunarDayInSolar(2027, 1, 1)).toEqual({ year: 2027, month: 2, day: 7 });
    expect(lunarDayInSolar(2027, 1, 1, "chinese")).toEqual({ year: 2027, month: 2, day: 6 });
  });

  it("1941~2030년에서 두 날짜가 갈리는 해는 적어 둔 여덟 해뿐이고 늘 한국이 하루 늦다", () => {
    const split: number[] = [];
    for (let year = 1941; year <= 2030; year += 1) {
      const gap = dayNumberOf(lunarDayInSolar(year, 1, 1)) - dayNumberOf(lunarDayInSolar(year, 1, 1, "chinese"));
      if (gap === 0) continue;
      expect(gap, String(year)).toBe(1);
      split.push(year);
    }
    expect(split).toEqual(SPLIT_YEARS);
  });

  it("합삭은 베이징 자정 4분 앞, 서울 자정 56분 뒤다(미국 해군천문대 세계시 15:56)", () => {
    const { cities, moonAt } = abroadYearView("en", 2027, NOW).why.figure;
    expect(cities.map(({ clock, date }) => [clock, date])).toEqual([
      ["11:56 PM", "February 6"],
      ["12:56 AM", "February 7"],
    ]);
    // 그림은 세 시간 폭이라 1분이 100/180 이다.
    const minutesTo = (midnightAt: number | undefined) => Math.round((((midnightAt ?? 0) - moonAt) * 180) / 100);
    expect(cities.map(({ midnightAt }) => minutesTo(midnightAt))).toEqual([4, -56]);
  });

  it("양띠 해는 열두 해마다이고 그해 설날부터 양띠다", () => {
    expect(abroadYearView("en", 2027, NOW).people.map(({ year, full, counting, newYear }) => [year, full, counting, newYear])).toEqual([
      [2015, 12, 13, "February 19"],
      [2003, 24, 25, "February 1"],
      [1991, 36, 37, "February 15"],
      [1979, 48, 49, "January 28"],
      [1967, 60, 61, "February 9"],
      [1955, 72, 73, "January 24"],
      [1943, 84, 85, "February 5"],
      [1931, 96, 97, "February 17"],
    ]);
  });
});

describe("해를 적는 법", () => {
  const years = (locale: AbroadYearLocale) => abroadYearView(locale, 2027, NOW).people.slice(0, 2).map(({ year, beside }) => [year, beside]);

  it("태국어는 불기로 적고 서기를 곁에, 번체는 서기로 적고 민국 해를 곁에 둔다", () => {
    expect(years("en")).toEqual([[2015, null], [2003, null]]);
    expect(years("zh-hant")).toEqual([[2015, "\u6c11\u570b104\u5e74"], [2003, "\u6c11\u570b92\u5e74"]]);
    expect(years("th")).toEqual([[2558, "ค.ศ. 2015"], [2546, "ค.ศ. 2003"]]);
  });

  it("태국어 화면에는 곁에 적은 해 말고 서기가 없다", async () => {
    const main = await mainOf("th");
    // 바깥 쪽의 이름에는 그 쪽이 적은 해가 그대로 든다.
    main.querySelectorAll("nav").forEach((node) => node.remove());
    const text = (main.textContent ?? "").replace(/ค\.ศ\. \d{4}/g, "");
    expect(text.match(/(?<!\d)(?:19|20)\d{2}(?!\d)/g) ?? []).toEqual([]);
    expect(abroadYearView("th", 2027, NOW).other.text).toContain("2570 และ 2571");
    expect(abroadYearView("th", 2027, new Date("2027-02-07T15:00:00Z")).countdown).toContain("27\u00a0มกราคม 2571");
  });
});

describe("연휴에 한국에 가는 사람에게 하는 말", () => {
  it.each(ABROAD_YEAR_LOCALES)("%s 에는 일곱 줄과 근거 여덟이 있고 고궁이 쉬는 날은 연휴 다음 날이다", async (locale) => {
    const { visit, copy } = abroadYearView(locale, 2027, NOW);
    expect(visit?.rows.map(({ key }) => key)).toEqual(["palace", "museum", "shop", "train", "night", "money", "help"]);
    expect(copy.visit.sources).toHaveLength(VISIT_SOURCE_URLS.length);
    expect(visit?.sources.map(({ href }) => href)).toEqual(VISIT_SOURCE_URLS);
    // 2027년 연휴는 2월 6일부터 대체공휴일인 9일까지다(한국천문연구원).
    const wednesday = { en: "Wednesday, February 10", ja: "2\u670810\u65e5\uff08\u6c34\uff09", "zh-hant": "2\u670810\u65e5\uff08\u4e09\uff09", th: "วันพุธที่ 10\u00a0กุมภาพันธ์" }[locale];
    expect(visit?.rows[0]?.text).toContain(wednesday);
    const main = await mainOf(locale);
    expect(main.querySelectorAll('[data-ux-key="ux.birth_year.06.visit"] dt')).toHaveLength(7);
    expect(main.querySelectorAll('[data-ux-key="ux.birth_year.06.visit_sources"] a')).toHaveLength(8);
  });

  it.each([
    ["2027-02-10T14:59:59Z", true],
    // 한국은 이때 2월 11일 0시다. 고궁이 쉬는 날까지 끝났다.
    ["2027-02-10T15:00:00Z", false],
  ])("%s 에 보이나: %s", async (now, shown) => {
    vi.setSystemTime(new Date(now));
    for (const locale of ABROAD_YEAR_LOCALES) expect((await mainOf(locale)).querySelector("#year-visit") !== null, locale).toBe(shown);
  });
});

describe("때에 따라 바뀌는 줄", () => {
  it.each([
    ["2026-12-25T03:00:00Z", "44 days until Seollal in Korea"],
    ["2027-02-05T15:00:00Z", "Seollal is tomorrow in Korea"],
    // 한국은 이때 2월 7일 0시다.
    ["2027-02-06T15:00:00Z", "It is Seollal in Korea today"],
    ["2027-02-07T15:00:00Z", "Seollal 2027 has passed. The next one is January 27, 2028."],
  ])("%s 에는 %s", (now, text) => {
    expect(abroadYearView("en", 2027, new Date(now)).countdown).toBe(text);
  });
});

describe("화면의 글", () => {
  it.each(ABROAD_YEAR_LOCALES)("%s 는 빈 자리와 같은 문단이 없고 JS 없이 까닭이 앞에 온다", async (locale) => {
    const main = await mainOf(locale);
    const texts = [...main.querySelectorAll("h1, h2, p, dt, dd, th, td, a, figcaption")].map((node) => node.textContent?.trim() ?? "");
    expect(texts.filter((text) => /[{}]|undefined|null|NaN/.test(text))).toEqual([]);
    const paragraphs = [...main.querySelectorAll("p")].map((node) => node.textContent?.trim() ?? "").filter((text) => text.length > 30);
    expect(new Set(paragraphs).size).toBe(paragraphs.length);
    const heads = [...main.querySelectorAll("h1, h2")].map((node) => node.textContent);
    const { copy } = abroadYearView(locale, 2027, NOW);
    expect(heads.slice(0, 4)).toEqual([copy.seo.heading, copy.dates.title, copy.who.title, copy.why.title]);
  });

  it("영어는 Goat 로 부르고 Sheep 과 Ram 은 다른 이름으로 한 번만 알린다", async () => {
    const text = (await mainOf("en")).textContent ?? "";
    expect(text.match(/also called the Sheep or Ram/g)).toHaveLength(1);
    expect(text.match(/\bRam\b/g)).toHaveLength(1);
    expect(text.match(/\bSheep\b/g)).toHaveLength(1);
  });

  // 한국은 뒤의 때에 2월 8일 0시다. 보내기가 사라지고 신년 운세가 채운 단추가 된다.
  it.each([
    ["2027-02-07T14:59:59Z", "보내기"],
    ["2027-02-07T15:00:00Z", "신년 운세"],
  ])("채운 단추는 하나이고 %s 에는 %s 다", async (now, name) => {
    vi.setSystemTime(new Date(now));
    for (const locale of ABROAD_YEAR_LOCALES) {
      const { copy } = abroadYearView(locale, 2027, new Date(now));
      const filled = [...(await mainOf(locale)).querySelectorAll("button, a")].filter(({ className }) => className.split(" ").includes("bg-(--kr-hongwha)"));
      expect(filled.map(({ textContent }) => textContent)).toEqual([name === "보내기" ? copy.share.label : copy.nav.newyear]);
    }
  });

  it("단추는 그 언어의 글과 이 쪽의 주소를 함께 복사한다", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    for (const locale of ABROAD_YEAR_LOCALES) {
      const { container } = render(wrap(locale, await YearInfoPage(props(locale))));
      await act(async () => container.querySelector<HTMLButtonElement>('[data-ux-key="ux.birth_year.06.send"]')?.click());
      cleanup();
    }
    vi.unstubAllGlobals();
    const url = (locale: string) => `https://birth-year.example/${locale}/year/2027?utm_source=year_share&utm_medium=share`;
    expect(writeText.mock.calls.map(([text]) => text)).toEqual([
      `Korean New Year 2027 is Sunday, February 7. That’s one day after Chinese New Year.\n${url("en")}`,
      ...(["ja", "zh-hant", "th"] as const).map((locale) => `${abroadYearView(locale, 2027, NOW).shareText}\n${url(locale)}`),
    ]);
  });

  it("나라마다의 날짜는 두 줄이고 베트남 시각으로도 2월 6일이다", () => {
    const { who, why } = abroadYearView("en", 2027, NOW);
    expect(who.rows).toEqual([
      { date: "Saturday, February 6", places: "China, Hong Kong, Malaysia, Singapore, Taiwan, Vietnam" },
      { date: "Sunday, February 7", places: "South Korea" },
    ]);
    expect(why.vietnam).toContain("10:56 PM there, so the date is February 6");
  });

  it.each(ABROAD_YEAR_LOCALES)("%s 표의 나라 이름은 번역 글 그대로 읽힌다", async (locale) => {
    const cells = [...(await mainOf(locale)).querySelectorAll('[data-ux-key="ux.birth_year.06.who"] td')];
    expect(cells.map(({ textContent }) => textContent)).toEqual(abroadYearView(locale, 2027, NOW).who.rows.map(({ places }) => places));
  });

  it("날짜와 요일, 나라 이름과 전화번호는 줄 끝에서 갈리지 않고 h1 에는 보이지 않는 글자가 없다", async () => {
    const raw = async (locale: AbroadYearLocale) => renderToStaticMarkup(wrap(locale, await YearInfoPage(props(locale))));
    expect(await raw("en")).toContain("February\u00a07");
    expect(await raw("zh-hant")).toContain("7\u2060\u65e5\u2060\uff08\u2060\u65e5\u2060\uff09\uff0c\u6bd4\u53f0\u2060\u7063");
    // 빈칸이 없는 두 언어의 h1 은 해와 나라 이름 뒤에서만 줄을 바꾼다.
    expect(await raw("ja")).toContain("2027\u5e74\u306e<wbr/>\u97d3\u56fd\u306e<wbr/>");
    expect(await raw("zh-hant")).toContain("2027\u5e74<wbr/>\u97d3\u570b<wbr/>");
    for (const locale of ABROAD_YEAR_LOCALES) {
      const html = await raw(locale);
      expect(html, locale).toContain('<span class="whitespace-nowrap">+82-2-1330</span>');
      expect(html.match(/<h1[\s\S]*?<\/h1>/)?.[0], locale).not.toMatch(/[\u00a0\u2060]/);
    }
  });

  it("머리와 검색 설명에 박은 날짜가 엔진 값과 같고 설명은 150자 안이다", () => {
    for (const locale of ABROAD_YEAR_LOCALES) {
      const { copy, dates } = abroadYearView(locale, 2027, NOW);
      for (const text of [copy.lead, copy.seo.description]) expect(text, locale).toContain(dates[0]?.value);
      expect(copy.seo.description.length, locale).toBeLessThanOrEqual(150);
    }
  });

  it("공유 그림의 두 시계는 같은 순간의 베이징과 서울이다", () => {
    expect(abroadYearCard("en", 2027).art.clocks).toEqual([
      { city: "Beijing", date: "February 6", hour: 23, minute: 56 },
      { city: "Seoul", date: "February 7", hour: 0, minute: 56 },
    ]);
    // 대만도 중국과 같은 시각을 쓴다.
    expect(abroadYearCard("zh-hant", 2027).art.clocks.map(({ city, hour, minute }) => [city, hour, minute])).toEqual([
      ["\u53f0\u5317", 23, 56],
      ["\u9996\u723e", 0, 56],
    ]);
  });

  it("이어지는 길은 모두 그 언어에 있는 화면이다", async () => {
    for (const locale of ABROAD_YEAR_LOCALES) {
      const { container } = render(wrap(locale, await YearInfoPage(props(locale))));
      const hrefs = [...container.querySelectorAll('main nav[aria-labelledby="birth-year-more"] a')].map((a) => a.getAttribute("href") ?? "");
      expect(hrefs).toHaveLength(12);
      expect(hrefs[1]).toBe(`/${locale}/newyear/greetings`);
      for (const href of hrefs) expect(hasLocaleRoute(locale, href.replace(`/${locale}`, "")), href).toBe(true);
      cleanup();
    }
  });
});

describe("주소와 색인", () => {
  it("해외 언어에는 2027년만 있고 2028년, 나이표, 삼재는 404 다", async () => {
    for (const locale of ABROAD_YEAR_LOCALES) {
      await expect(YearInfoPage(props(locale, "2028")), locale).rejects.toThrow(/404/);
      await expect(AgePage(props(locale)), locale).rejects.toThrow(/404/);
      await expect(SamjaePage(props(locale)), locale).rejects.toThrow(/404/);
    }
    await expect(YearInfoPage(props("vi"))).rejects.toThrow(/404/);
  });

  it("등록표, 언어 목록, 언어 이동이 같은 짝을 말한다", () => {
    for (const year of [2027, 2028]) {
      const listed = [...(findPublicPage(`year_info:${year}`)?.paths.keys() ?? [])];
      expect(listed, String(year)).toEqual(yearInfoLocales(year));
      for (const locale of ["ko", "en", "ja", "zh-hant", "th", "vi"] as const) {
        expect(hasLocaleRoute(locale, `/year/${year}`), `${locale} ${year}`).toBe(listed.includes(locale));
      }
    }
    expect(languageAlternateHref("/year/2027", "ko", "ja")).toBe("/ja/year/2027");
    expect(languageAlternateHref("/en/year/2027", "en", "ko")).toBe("/year/2027");
    expect(languageAlternateHref("/year/2028", "ko", "en")).toBe("/en");
  });

  it("글이 없는 언어로 온 방문자에게 2027년은 영어 화면을, 2028년은 한국어 화면을 보인다", () => {
    expect([koreanOnlyPage("/year/2027", "vi"), koreanEnglishPage("/year/2027", "vi")]).toEqual([false, true]);
    for (const locale of ["ja", "zh-hant", "th"]) {
      expect([koreanOnlyPage("/year/2027", locale), koreanEnglishPage("/year/2027", locale)], locale).toEqual([false, false]);
    }
    expect([koreanOnlyPage("/year/2028", "ja"), koreanEnglishPage("/year/2028", "ja")]).toEqual([true, false]);
  });

  it("대체 언어에 다섯 언어가 함께 있고 색인을 막지 않는다", async () => {
    for (const locale of ABROAD_YEAR_LOCALES) {
      const meta = await generateMetadata(props(locale));
      expect(Object.keys(meta.alternates?.languages ?? {}).filter((lang) => lang !== "x-default").sort()).toEqual(["en", "ja", "ko", "th", "zh-Hant"]);
      expect(String(meta.alternates?.canonical)).toMatch(new RegExp(`/${locale}/year/2027$`));
      expect(meta.robots).toBeUndefined();
      expect(meta.title).toContain(String(shownYear(locale, 2027)));
    }
  });

  it("구조화 데이터에 WebPage 와 BreadcrumbList 가 하나씩 있다", async () => {
    for (const locale of ABROAD_YEAR_LOCALES) {
      const html = renderToStaticMarkup(wrap(locale, await YearInfoPage(props(locale))));
      const doc = new DOMParser().parseFromString(html, "text/html");
      const types = [...doc.querySelectorAll('script[type="application/ld+json"]')].map((node) => {
        const block = JSON.parse(node.textContent ?? "{}") as { "@type"?: string };
        return block["@type"];
      });
      expect(types.sort(), locale).toEqual(["BreadcrumbList", "WebPage"]);
    }
  });

  it("바닥글의 새해 묶음에서 이 쪽으로 간다", () => {
    for (const locale of ABROAD_YEAR_LOCALES) {
      expect(footerGroups(locale).flatMap(({ links }) => links.map(({ href }) => href))).toContain(`/${locale}/year/2027`);
    }
  });
});
