/** 대만과 태국이 따로 세는 네 띠와 그 글, 두 나라가 해를 적는 꼴을 본다. */
import { describe, expect, it } from "vitest";

import { NEWYEAR_LOCALES } from "@/i18n/newyear-locales";
import { newyearDdiPageDescription, newyearDdiPageTitle, newyearEntryPageTitle } from "@/server/seo/page-seo";
import { big5Chars } from "@/test-support/big5";

import { DDI_SLUGS, NEWYEAR_TARGET_YEAR, type DdiSlug } from "../constants";
import { DDI_TIES, solarMonthText, updatedText, type DdiTie } from "../ddi-story";
import { clashOf, LOCAL_CLASH_YEAR, localClash } from "../local-clash";
import { besideYear, shownYear } from "../shown-year";

const signsOf = (locale: "zh-hant" | "th") => localClash(locale)!.signs.map(({ slug }) => slug);

describe("그 나라의 새해 띠 셈", () => {
  it("글이 맞는 해가 보려는 해와 같다", () => {
    // 떨어지면 네 띠와 글을 새해 것으로 다시 적고 자료의 year 를 올린다.
    expect(LOCAL_CLASH_YEAR).toBe(NEWYEAR_TARGET_YEAR);
  });

  it("번체와 태국어에만 있다", () => {
    expect(NEWYEAR_LOCALES.filter((locale) => localClash(locale) !== null).sort()).toEqual(["th", "zh-hant"]);
  });

  it("번체의 네 띠는 양과 같은 띠, 맞은편, 형이면서 파, 해다", () => {
    const ties: readonly DdiTie[] = ["self", "opposite", "mend", "apart"];
    expect(signsOf("zh-hant").map((slug) => DDI_TIES[slug])).toEqual(ties);
    expect([...signsOf("zh-hant")].sort()).toEqual(DDI_SLUGS.filter((slug) => ties.includes(DDI_TIES[slug])).sort());
  });

  it("태국어의 네 띠는 양에서 세 칸씩 떨어진 띠이고 맞은편이 먼저 온다", () => {
    const goat = DDI_SLUGS.indexOf("goat");
    expect([...signsOf("th")].sort()).toEqual([0, 3, 6, 9].map((step) => DDI_SLUGS[(goat + step) % 12]!).sort());
    expect(signsOf("th")[0]).toBe("ox");
  });

  it("흔한 명단에 없지만 넣는 곳도 있는 띠는 아니라고 못 박지 않는다", () => {
    // 번체는 사당이, 태국어는 일부가 따로 넣는 띠다. 네 띠와 겹치지 않는다.
    expect(localClash("zh-hant")!.others.map(({ slug }) => slug)).toEqual(["dragon"]);
    expect(localClash("th")!.others.map(({ slug }) => slug)).toEqual(["rat"]);
    for (const locale of ["zh-hant", "th"] as const) {
      const clash = localClash(locale)!;
      for (const { slug, name } of clash.others) {
        expect(signsOf(locale)).not.toContain(slug);
        expect(clashOf(clash, slug)).toMatchObject({ name, usual: false });
        expect(newyearDdiPageTitle(slug, locale)).toContain(name);
      }
      expect(clashOf(clash, "ox")).toMatchObject({ usual: true });
      expect(clashOf(clash, "tiger")).toBeNull();
    }
  });

  it("끼우는 자리가 맞고 다른 나라 글자가 섞이지 않는다", () => {
    const big5 = big5Chars();
    for (const locale of ["zh-hant", "th"] as const) {
      const { signs, others, ...texts } = localClash(locale)!;
      expect(texts.answer).toContain("{name}");
      expect(texts.clearText).toContain("{name}");
      const all = [...Object.values(texts).map((text) => text.replace(/\{\w+\}/g, "")), ...[...signs, ...others].flatMap(({ name, text }) => [name, text])].join("");
      expect(all).not.toMatch(/[가-힣A-Za-z]/);
      const han = all.match(/\p{Script=Han}/gu) ?? [];
      if (locale === "th") expect(han).toEqual([]);
      else expect(han.filter((char) => !big5.has(char))).toEqual([]);
    }
  });
});

describe("해를 적는 꼴", () => {
  it("태국어만 불기로 바꾸고 번체와 태국어만 곁에 다른 해를 적는다", () => {
    expect(NEWYEAR_LOCALES.map((locale) => [locale, shownYear(locale, 1987), besideYear(locale, 1987)])).toEqual(
      NEWYEAR_LOCALES.map((locale) => [locale, locale === "th" ? 2530 : 1987, { th: "ค.ศ. 1987", "zh-hant": "\u6c11\u570b76\u5e74" }[locale as string] ?? null]),
    );
  });

  it("날짜의 해는 태국어만 불기다", () => {
    expect(updatedText("th", "2026-12-26")).toBe("อัปเดต 26 ธันวาคม 2569");
    expect(updatedText("zh-hant", "2026-12-26")).toBe("2026\u5e7412\u670826\u65e5\u66f4\u65b0");
    expect(updatedText("ko", "2026-12-26")).toContain("2026년 12월 26일");
    expect(solarMonthText("th", 2028, 1)).toBe("6 มกราคม 2571 ถึง 3 กุมภาพันธ์");
  });

  it("검색 제목이 그 나라의 해와 네 띠를 적는다", () => {
    expect(newyearEntryPageTitle("th")).toContain("2570 (2027)");
    const title = (slug: DdiSlug) => [newyearDdiPageTitle(slug, "th"), newyearDdiPageTitle(slug, "zh-hant")];
    expect(title("ox")[0]).toContain("2570 (ชงตรง)");
    expect(title("tiger")[0]).toContain("2570 (ไม่ชง)");
    expect(title("ox")[1]).toContain("\uff08\u6c96\u592a\u6b72\uff09");
    expect(title("tiger")[1]).toContain("\uff08\u6c92\u6709\u72af\u592a\u6b72\uff09");
    expect(newyearDdiPageDescription("ox", "th")).toContain("2504, 2516, 2528");
    expect(newyearDdiPageDescription("ox", "zh-hant")).toContain("1961\u30011973\u30011985");
    expect(newyearDdiPageDescription("ox", "ko")).toContain("1961·1973·1985");
    for (const locale of NEWYEAR_LOCALES) {
      for (const slug of DDI_SLUGS) expect(newyearDdiPageTitle(slug, locale) + newyearDdiPageDescription(slug, locale)).not.toMatch(/[{}]/);
    }
  });
});
