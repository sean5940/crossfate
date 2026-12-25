/** 한국어·영어 밖 언어의 신년 글을 본다. 언어를 더하면 이 시험이 그 언어까지 돈다. */
import { ALL_GUA_KEYS } from "@crossfate/engines";
import { TOJEONG_READINGS } from "@crossfate/narrate";
import fs from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { fillCopy, kitAlt, newyearCopy, newyearDdiCopy, newyearExplain, newyearFamilyCopy, newyearMonthLabel } from "@/components/newyear/newyear-copy";
import { NEWYEAR_LOCALES, type NewyearPackLocale } from "@/i18n/newyear-locales";

import { DDI_SLUGS, NEWYEAR_TARGET_YEAR } from "../constants";
import { newyearClientCopy, newyearPack } from "../locale-packs";
import { newyearShareTitle } from "../share";
import { loadNewyearReadings, newyearTexts, ONE_LINE_SUMMARY_MAX, oneLineSummary } from "../texts";
import { buildNewyearView, buildSharedNewyearView } from "../view";

const PACK_LOCALES = NEWYEAR_LOCALES.filter((locale): locale is NewyearPackLocale => locale !== "ko" && locale !== "en");

/** `a.b.0` 꼴 길과 글의 짝이다. */
function leaves(node: unknown, path = ""): [string, string][] {
  if (typeof node === "string") return [[path, node]];
  if (typeof node !== "object" || node === null) return [];
  return Object.entries(node).flatMap(([key, value]) => leaves(value, path === "" ? key : `${path}.${key}`));
}
const slots = (text: string) => [...text.matchAll(/\{\w+\}/g)].map((match) => match[0]).sort();

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
const EMOJI = /\p{Extended_Pictographic}/u;
/** 옮기지 않고 그대로 쓰는 이름이다. */
const NAMES = /CROSSFATE|KakaoTalk/g;
/** 그 언어 글에 없어야 하는 글자다. 로마자는 베트남어만, 태국 글자는 태국어만, 가나는 일본어만, 한자는 일본어와 번체만 쓴다. */
const FOREIGN: Readonly<Record<NewyearPackLocale, RegExp>> = {
  ja: /[A-Za-z\u00c0-\u1eff\u0e00-\u0e7f]/,
  "zh-hant": /[A-Za-z\u00c0-\u1eff\u0e00-\u0e7f\u3040-\u30fa]/,
  th: /[A-Za-z\u00c0-\u024f\u1e00-\u1eff\u3040-\u30ff]|\p{Script=Han}/u,
  vi: /[\u0e00-\u0e7f\u3040-\u30ff]|\p{Script=Han}/u,
};
const foreignPart = (locale: NewyearPackLocale, text: string) => FOREIGN[locale].exec(text.replace(/\{\w+\}/g, "").replace(NAMES, ""))?.[0] ?? null;
/** 달마다의 글이 첫머리에서 부르는 달이다. */
const MONTH_NAME: Readonly<Record<NewyearPackLocale, (month: number) => RegExp>> = {
  ja: (month) => new RegExp(`(?<![0-9])${month}\u6708`),
  "zh-hant": (month) => new RegExp(`(?<![0-9])${month}\u6708`),
  th: (month) => new RegExp(newyearMonthLabel("th", month)),
  vi: (month) => new RegExp(`tháng ${month}(?![0-9])`, "i"),
};

describe.each(PACK_LOCALES)("신년 글 묶음 %s", (locale) => {
  const pack = newyearPack(locale)!;

  it("화면 문구가 한국어와 같은 자리에 있고 끼우는 값도 같다", () => {
    const pairs = [
      [newyearCopy("ko"), pack.copy],
      [newyearDdiCopy("ko"), pack.ddi],
      [newyearFamilyCopy("ko"), pack.family],
    ] as const;
    for (const [ko, own] of pairs) {
      const texts = new Map(leaves(own));
      expect([...texts.keys()].sort()).toEqual(leaves(ko).map(([path]) => path).sort());
      for (const [path, text] of leaves(ko)) expect(slots(texts.get(path)!), path).toEqual(slots(text));
    }
    for (const slug of ["zodiac-rat", "zodiac-pig"] as const) {
      expect(kitAlt(locale, "ddi", slug)).not.toBe("");
      expect(kitAlt(locale, "grid", slug)).not.toBe("");
    }
    expect(newyearExplain(locale)).not.toBeNull();
  });

  it("빈 글이 없고 다른 나라 글자나 그림 글자가 섞이지 않는다", () => {
    for (const [path, text] of leaves(pack)) {
      expect(text.trim(), path).toBe(text);
      expect(text, path).not.toBe("");
      expect(text, path).not.toMatch(HANGUL);
      expect(text, path).not.toMatch(EMOJI);
      expect(foreignPart(locale, text), path).toBeNull();
    }
  });

  it("띠 이름과 띠 글이 열둘씩이고 서로 다르다", () => {
    expect(new Set(pack.signs).size).toBe(12);
    const years = pack.texts.years[NEWYEAR_TARGET_YEAR]!;
    expect(new Set(years).size).toBe(12);
    years.forEach((text, branch) => {
      expect(text.startsWith(fillCopy(pack.copy.result.ddiName, { name: pack.signs[branch]! })), text).toBe(true);
    });
  });

  it("괘 144개에 총평과 열두 달 글이 있고 달을 틀리게 부르지 않는다", async () => {
    await loadNewyearReadings(locale);
    const texts = newyearTexts(locale);
    const seen = new Set<string>();
    for (const key of ALL_GUA_KEYS) {
      const found = texts.tojeongReading(key);
      if (!found.ok) throw new Error(`글이 없는 괘다: ${key}`);
      const { overview, months } = found.reading;
      expect(months, key).toHaveLength(TOJEONG_READINGS[key]!.months.length);
      for (const text of [overview, ...months]) {
        expect(text.trim(), key).toBe(text);
        expect(text, key).not.toBe("");
        expect(text, key).not.toMatch(HANGUL);
        expect(text, key).not.toMatch(EMOJI);
        expect(foreignPart(locale, text), key).toBeNull();
        seen.add(text);
      }
      months.forEach((text, i) => expect(text, `${key} ${i + 1}`).toMatch(MONTH_NAME[locale](i + 1)));
      // 첫 문장이 공유 그림과 총평 머리에 들어간다. 잘리면 뜻이 끊긴다.
      expect(oneLineSummary(overview, ONE_LINE_SUMMARY_MAX[locale]), key).not.toContain("…");
    }
    expect(seen.size).toBe(144 * 13);
  });

  it("같은 생년월일이면 한국어와 같은 괘·띠·삼재가 나온다", async () => {
    await loadNewyearReadings(locale);
    const input = { mode: "date", calendar: "solar", year: "1987", month: "2", day: "1", leap: false } as const;
    const [ko, own] = [buildNewyearView("ko", input), buildNewyearView(locale, input)];
    if (!ko.ok || !own.ok) throw new Error("결과를 만들지 못했다");
    expect(own.view.shareToken).toBe(ko.view.shareToken);
    expect(own.view.ddi.ipchun.branch).toBe(ko.view.ddi.ipchun.branch);
    for (const [path, text] of leaves(own.view)) expect(text, path).not.toMatch(HANGUL);
  });

  it("띠마다 공유 제목과 띠만 담은 공유 결과가 나온다", () => {
    DDI_SLUGS.forEach((slug, branch) => {
      const view = buildSharedNewyearView(locale, slug)!;
      expect(view.ddi.ipchun.name).toBe(pack.signs[branch]);
      expect(newyearShareTitle(locale, view.ddi.ipchun.name)).toContain(pack.signs[branch]);
    });
  });

  it("브라우저에는 화면 문구만 넘긴다", () => {
    expect(Object.keys(newyearClientCopy(locale)!).sort()).toEqual(["copy", "ddi", "explain", "family", "kit"]);
  });
});

describe("번체 글", () => {
  it("대만에서 쓰는 글자만 쓴다", async () => {
    // Big5 의 상용·차상용 자리에 없는 한자는 간체나 일본식 글자다.
    const decoder = new TextDecoder("big5");
    const big5 = new Set<string>();
    for (let lead = 0xa4; lead <= 0xf9; lead += 1) {
      if (lead > 0xc6 && lead < 0xc9) continue;
      for (let trail = 0x40; trail <= 0xfe; trail += 1) big5.add(decoder.decode(Uint8Array.of(lead, trail)));
    }
    await loadNewyearReadings("zh-hant");
    const texts = newyearTexts("zh-hant");
    const all = [newyearPack("zh-hant"), ALL_GUA_KEYS.map((key) => texts.tojeongReading(key))];
    const strange = new Set(all.flatMap((each) => leaves(each)).flatMap(([, text]) => text.match(/\p{Script=Han}/gu) ?? []).filter((char) => !big5.has(char)));
    expect([...strange]).toEqual([]);
  });
});

describe("태국어 첫 문장", () => {
  it("총평과 띠 글은 첫 문장 뒤에만 줄바꿈이 있고 한 줄 요약이 거기서 끊긴다", async () => {
    await loadNewyearReadings("th");
    const texts = newyearTexts("th");
    const overviews = ALL_GUA_KEYS.map((key) => {
      const found = texts.tojeongReading(key);
      if (!found.ok) throw new Error(key);
      expect(found.reading.months.filter((text) => text.includes("\n")), key).toEqual([]);
      return found.reading.overview;
    });
    for (const text of [...overviews, ...newyearPack("th")!.texts.years[NEWYEAR_TARGET_YEAR]!]) {
      const [first, ...rest] = text.split("\n");
      expect(rest, text).toHaveLength(1);
      expect(oneLineSummary(text, ONE_LINE_SUMMARY_MAX.th)).toBe(first);
    }
  });

  it("달을 번호가 아니라 이름으로 부른다", () => {
    const labels = Array.from({ length: 12 }, (_, index) => newyearMonthLabel("th", index + 1));
    expect(new Set(labels).size).toBe(12);
    expect(labels.join("")).not.toMatch(/[0-9{}]/);
    expect(newyearMonthLabel("vi", 3)).toBe("Tháng 3");
  });
});

describe("언어별 글을 싣는 곳", () => {
  it("브라우저도 쓰는 문구 모듈은 한국어와 영어만 싣는다", () => {
    const source = fs.readFileSync(join(__dirname, "../../../components/newyear/newyear-copy.ts"), "utf8");
    const locales = [...source.matchAll(/from "@\/i18n\/([^/"]+)\/[^"]+\.json"/g)].map((match) => match[1]);
    expect([...new Set(locales)].sort()).toEqual(["en", "ko"]);
    expect(newyearClientCopy("ko")).toBeNull();
    expect(newyearClientCopy("en")).toBeNull();
  });

  it("검색 정보 모듈은 괘 글 모듈을 가져오지 않는다", () => {
    // 가져오면 llms.txt 처럼 이름만 쓰는 라우트에도 괘 글이 한 벌씩 실린다.
    const source = fs.readFileSync(join(__dirname, "../../seo/page-seo.ts"), "utf8");
    expect(source).not.toContain("@/server/newyear/texts");
    expect(source).toContain("@/server/newyear/ddi-names");
  });

  it("브라우저 부품은 모든 언어의 묶음이나 괘 글 모듈을 가져오지 않는다", () => {
    const dir = join(__dirname, "../../../components/newyear");
    for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".tsx"))) {
      const source = fs.readFileSync(join(dir, file), "utf8");
      if (!/^"use client"/m.test(source)) continue;
      expect(source, file).not.toMatch(/^import (?!type )[^;]*"@\/server\/newyear\/(?:locale-packs|texts|view|seo-copy)"/m);
    }
  });
});
