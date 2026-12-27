/** 친 이름을 한글로 읽는 길과 해외 글에 적은 점수를 본다. */
import { hangulOfEnglish } from "@crossfate/engines/hangul-name/en";
import { hangulOfKana, KANA_SYLLABLES } from "@crossfate/engines/hangul-name/ja";
import { matchNames } from "@crossfate/engines/name-match";
import { describe, expect, it } from "vitest";

import { nameMatchCopy } from "@/content/name-match";
import { NAME_MATCH_LOCALES, type NameMatchLocale } from "@/i18n/name-match-locales";

import { guessName, HANGUL_LOADERS, shownName } from "../to-hangul";
import { nameTag, personOf, sumLine } from "../words";

const first = (typed: string, locale: "en" | "ja"): string => (locale === "en" ? hangulOfEnglish(typed)!.options[0]! : hangulOfKana(typed)!);

describe("친 이름 읽기", () => {
  it("한국어 화면은 한글만 받고 옮기는 자료를 받지 않는다", () => {
    expect(HANGUL_LOADERS.ko).toBeNull();
    expect(guessName("Emma", null)).toEqual({ ok: false, fault: "letters" });
    expect(guessName("김하늘", null)).toEqual({ ok: true, options: ["김하늘"], by: ["list"] });
  });

  it("영어 화면은 후보를 내고 한글을 바로 쳐도 받는다", async () => {
    const en = await HANGUL_LOADERS.en!();
    expect(guessName("Charlotte", en)).toEqual({ ok: true, options: ["샬럿", "샬롯"], by: ["list", "list"] });
    expect(guessName("Marlow", en)).toEqual({ ok: true, options: ["말로"], by: ["sound"] });
    expect(guessName("샬롯", en)).toEqual({ ok: true, options: ["샬롯"], by: ["list"] });
    expect(guessName("Christopher Alexander", en)).toEqual({ ok: false, fault: "long" });
    expect(guessName("김 Emma", en)).toEqual({ ok: false, fault: "letters" });
    expect(guessName("  ", en)).toEqual({ ok: false, fault: "empty" });
  });

  it("일본어 화면은 가나를 옮기고 한자는 읽는 소리를 묻는다", async () => {
    const ja = await HANGUL_LOADERS.ja!();
    expect(guessName("さくら", ja)).toEqual({ ok: true, options: ["사쿠라"], by: ["list"] });
    expect(guessName("\u592a\u90ce", ja)).toEqual({ ok: false, fault: "letters" });
  });

  it("번체 화면은 한자를 한국 한자음으로 옮기고 로마자와 한글도 받는다", async () => {
    const zh = await HANGUL_LOADERS["zh-hant"]!();
    expect(guessName("\u9673\u6021\u541b", zh)).toEqual({ ok: true, options: ["진이군"], by: ["hanja"] });
    expect(guessName("\u9e97\u541b", zh)).toEqual({ ok: true, options: ["여군", "려군"], by: ["hanja", "hanja"] });
    expect(guessName("Vivian", zh)).toEqual({ ok: true, options: ["비비언", "비비안"], by: ["list", "list"] });
    expect(guessName("진이군", zh)).toEqual({ ok: true, options: ["진이군"], by: ["list"] });
    expect(guessName("\u9673A", zh)).toEqual({ ok: false, fault: "letters" });
    expect(guessName("\u7f8e".repeat(7), zh)).toEqual({ ok: false, fault: "long" });
    // 자지로 읽히는 이름이다. 두 글자 성이 붙어 네 글자가 되어도 거른다.
    for (const typed of ["\u7d2b\u829d", "\u6797\u7d2b\u829d", "\u6b50\u967d\u7d2b\u829d"]) expect(guessName(typed, zh), typed).toEqual({ ok: false, fault: "rude" });
  });

  it("고환은 나중에 연 번체와 태국어 화면에서만 거른다", async () => {
    const [en, zh, th] = [await HANGUL_LOADERS.en!(), await HANGUL_LOADERS["zh-hant"]!(), await HANGUL_LOADERS.th!()];
    expect(guessName("Go Hwan", en, "en")).toEqual({ ok: true, options: ["고환"], by: ["korean"] });
    expect(guessName("\u9ad8\u6b61", zh, "zh-hant")).toEqual({ ok: false, fault: "rude" });
    expect(guessName("Go Hwan", th, "th")).toEqual({ ok: false, fault: "rude" });
    expect(guessName("고환", zh, "zh-hant"), "한글로 직접 친 사람은 뜻을 안다").toMatchObject({ ok: true });
    for (const [typed, left] of [["จ๊อด", ["촛"]], ["จู๋จู๋", ["추추"]], ["Juju", ["추추", "주주"]]] as const) expect(guessName(typed, th, "th"), typed).toMatchObject({ ok: true, options: left });
  });

  it("태국어 화면은 별명을 소리대로 옮기고 읽지 못하는 말은 다른 글자로 묻는다", async () => {
    const th = await HANGUL_LOADERS.th!();
    expect(guessName("พลอย", th)).toEqual({ ok: true, options: ["플로이"], by: ["sound"] });
    expect(guessName("จีมิน", th)).toMatchObject({ ok: true, options: ["지민", "찌민"], by: ["korean", "sound"] });
    expect(guessName("Ploy", th)).toMatchObject({ ok: true, options: ["플로이"] });
    expect(guessName("บุษบา", th)).toEqual({ ok: true, options: ["붓사바"], by: ["list"] });
    expect(guessName("Thanawat", th)).toEqual({ ok: true, options: ["타나왓"], by: ["sound"] });
    expect(guessName("ดอกรัก", th)).toEqual({ ok: false, fault: "letters" });
    expect(guessName("กระต่าย ข้าวโพด", th)).toEqual({ ok: false, fault: "long" });
    expect(guessName("ป้อง", th), "곤란한 한글은 빼고 거센소리로 적은 것만 남는다").toEqual({ ok: true, options: ["퐁"], by: ["sound"] });
  });

  it("한국 이름으로 친 것은 한국 이름으로 읽었다는 표지를 붙인다", async () => {
    const [en, ja] = [await HANGUL_LOADERS.en!(), await HANGUL_LOADERS.ja!()];
    expect(guessName("Jungkook", en)).toEqual({ ok: true, options: ["정국"], by: ["korean"] });
    expect(guessName("Kim Minji", en)).toEqual(guessName("Minji Kim", en));
    expect(guessName("Kim", en)).toEqual({ ok: true, options: ["김", "킴"], by: ["korean", "list"] });
    expect(guessName("ジョングク", ja)).toMatchObject({ ok: true, options: ["정국", "종국"], by: ["korean", "korean"] });
  });

  it("한글로 적으면 욕으로 읽히는 이름은 후보로 내밀지 않고 까닭을 알린다", async () => {
    const [en, ja] = [await HANGUL_LOADERS.en!(), await HANGUL_LOADERS.ja!()];
    expect(guessName("Boji", en)).toEqual({ ok: false, fault: "rude" });
    for (const typed of ["Bo-ji", "Ja ji", "ByeongSin", "Ho-mo"]) expect(guessName(typed, en), typed).toEqual({ ok: false, fault: "rude" });
    // 성이나 다른 이름이 붙어 길어져도 띄어 친 낱말 하나가 욕이면 거른다.
    for (const typed of ["Sarah Boji", "Boji-Maria", "Emily Jaji", "Namgoong Byungshin", "Michin Park", "Kim Homo"]) expect(guessName(typed, en), typed).toEqual({ ok: false, fault: "rude" });
    for (const typed of ["Libo Gina", "Bojidar Ivan", "Mi Chin Lee", "Kapil Sibal", "Maria Santos"]) expect(guessName(typed, en).ok, typed).toBe(true);
    expect(guessName("Shin Lim", en)).toEqual({ ok: true, options: ["신임"], by: ["list"] });
    for (const typed of ["ぼじ", "ぼじ ゆか"]) expect(guessName(typed, ja), typed).toEqual({ ok: false, fault: "rude" });
    expect(guessName("시발", null)).toEqual({ ok: false, fault: "rude" });
    expect(guessName("Jot", en)).toEqual({ ok: true, options: ["조트"], by: ["sound"] });
    for (const locale of ["ko", "en", "ja"] as const) expect(nameMatchCopy(locale).desk.faults.rude, locale).not.toBe("");
  });

  it("제목 줄에는 넣은 이름과 한글을 함께 쓴다", () => {
    expect(nameTag(personOf("엠마", shownName(" Emma ", "엠마")))).toBe("Emma 엠마");
    expect(nameTag(personOf("엠마", shownName("엠 마", "엠마")))).toBe("엠마");
  });

  it("첫 두 칸의 셈을 언어마다 적는다", () => {
    const sum = (locale: "ko" | "en" | "ja", a: string, b: string) => sumLine(nameMatchCopy(locale).picture, personOf(a), personOf(b));
    expect(sum("ko", "김하늘", "박도윤")).toBe("7과 8을 더하면 15, 끝자리 5를 적어요.");
    expect(sum("ko", "이몽룡", "성춘향")).toBe("2와 5를 더해 7을 적어요.");
    expect(sum("en", "엠마", "리엄")).toBe("8 + 6 = 14, keep the 4");
    expect(sum("en", "이몽룡", "성춘향")).toBe("2 + 5 = 7");
  });

  it("일본어 화면의 글꼴에 담을 글자가 옮긴 글자를 모두 담는다", () => {
    const has = new Set(KANA_SYLLABLES);
    for (const name of ["さくら", "けんいち", "いっぺい", "しょうた", "りゅうのすけ", "ゔぃくとりあ"]) for (const one of hangulOfKana(name)!) expect(has.has(one), one).toBe(true);
  });
});

describe("해외 글에 적은 점수", () => {
  const of = (a: string, b: string, way: "line" | "brush" = "line") => matchNames(a, b, way);
  const couple = [of("이몽룡", "성춘향"), of("성춘향", "이몽룡"), of("이몽룡", "성춘향", "brush"), of("성춘향", "이몽룡", "brush")].sort((a, b) => a - b);

  it("영어 글이 셈과 같다", () => {
    const text = JSON.stringify(nameMatchCopy("en"));
    expect(text).toContain(`get ${of("이몽룡", "성춘향")}%. He gets ${of("이몽룡", "방자")}% with his servant, Bangja.`);
    expect(text).toContain(`land at ${couple.slice(0, 3).join("%, ")}% or ${couple[3]}%.`);
    expect(text).toContain(`gets ${of("이몽룡", "방자")}% with Bangja and ${of("이몽룡", "성춘향")}% with Chunhyang. Counted by brush, he gets ${of("이몽룡", "성춘향", "brush")}% with Chunhyang and ${of("이몽룡", "방자", "brush")}% with Bangja.`);
    expect(hangulOfEnglish("Sarah")?.options).toEqual(["세라", "사라"]);
    expect(text).toContain(`With Noah (${first("Noah", "en")}), 세라 gets ${of("세라", "노아")}% and 사라 gets ${of("사라", "노아")}%.`);
    expect(text).toContain(`Emma and Emma get ${of(first("Emma", "en"), first("Emma", "en"))}%.`);
  });

  it("일본어 글이 셈과 같다", () => {
    const text = JSON.stringify(nameMatchCopy("ja"));
    expect(text).toContain(`は${of("이몽룡", "성춘향")}％です。`);
    expect(text).toContain(`は${of("이몽룡", "방자")}％になります。`);
    expect(text).toContain(`${couple.join("％、")}％になります。`);
    expect(text).toContain(`と${of("이몽룡", "성춘향", "brush")}％、`);
    expect(text).toContain(`と${of("이몽룡", "방자", "brush")}％です。`);
    expect(text).toContain(`さくらとさくらは${of(first("さくら", "ja"), first("さくら", "ja"))}％です。`);
  });

  /** 화면과 같은 길로 읽은 첫 후보다. */
  const shown = async (locale: NameMatchLocale, typed: string): Promise<string | undefined> => {
    const guess = guessName(typed, (await HANGUL_LOADERS[locale]?.()) ?? null);
    return guess.ok ? guess.options[0] : guess.fault;
  };
  /** 글에 적힌 방자의 이름이다. 번체는 한자로 적으면 집이라는 뜻이 되어 로마자로 적는다. */
  const SERVANT: Readonly<Record<NameMatchLocale, string>> = { ko: "방자", en: "Bangja", ja: "パンジャ", "zh-hant": "Bangja", th: "บังจา" };

  it.each(NAME_MATCH_LOCALES)("%s 화면에 보기 이름을 그대로 넣으면 글에 적힌 점수가 나온다", async (locale) => {
    const { example, exampleNames } = nameMatchCopy(locale).desk;
    const [he, she, servant] = [await shown(locale, exampleNames[0]!), await shown(locale, exampleNames[1]!), await shown(locale, SERVANT[locale])];
    expect([he, she, servant]).toEqual(["이몽룡", "성춘향", "방자"]);
    for (const name of [...exampleNames, SERVANT[locale]]) expect(example).toContain(name);
    expect([...example.matchAll(/(\d+)[%\uff05]/g)].map(([, percent]) => Number(percent))).toEqual([of(he!, she!), of(he!, servant!)]);
  });

  it("번체 글이 셈과 같다", async () => {
    const text = JSON.stringify(nameMatchCopy("zh-hant"));
    const [chen, lin, yijun, zhiming] = ["\u9673\u6021\u541b", "\u6797\u5fd7\u660e", "\u6021\u541b", "\u5fd7\u660e"];
    const read = async (typed: string) => (await shown("zh-hant", typed))!;
    expect(text).toContain(`${chen}\uff08${await read(chen!)}\uff09\u548c${lin}\uff08${await read(lin!)}\uff09\u662f${of(await read(chen!), await read(lin!))}%`);
    expect(text).toContain(`${yijun}\uff08${await read(yijun!)}\uff09\u548c${zhiming}\uff08${await read(zhiming!)}\uff09\u662f${of(await read(yijun!), await read(zhiming!))}%`);
    expect(text).toContain(`${yijun}\uff08${await read(yijun!)}\uff09\u548c${yijun}\u662f${of(await read(yijun!), await read(yijun!))}%`);
    expect(text).toContain(`${couple.slice(0, 3).join("%\u3001")}%\u6216${couple[3]}%`);
    const guide = nameMatchCopy("zh-hant").guide.why.closing;
    expect([...guide.matchAll(/(\d+)%/g)].map(([, percent]) => Number(percent))).toEqual([of("이몽룡", "방자"), of("이몽룡", "성춘향"), of("이몽룡", "성춘향", "brush"), of("이몽룡", "방자", "brush")]);
    // 「\u9e97」 의 두 소리를 고를 수 있다고 적었다.
    expect(guessName("\u9e97\u541b", await HANGUL_LOADERS["zh-hant"]!())).toMatchObject({ options: ["여군", "려군"] });
  });

  it("태국어 글이 셈과 같다", async () => {
    const text = JSON.stringify(nameMatchCopy("th"));
    const read = async (typed: string) => (await shown("th", typed))!;
    const [fon, golf, siriporn, mint] = [await read("ฝน"), await read("กอล์ฟ"), await read("ศิริพร"), await read("มิ้นท์")];
    expect(text).toContain(`ฝนกับกอล์ฟได้ ${of(fon!, golf!)}% แต่ศิริพรกับกอล์ฟได้ ${of(siriporn!, golf!)}%`);
    expect(text).toContain(`มิ้นท์กับมิ้นท์ได้ ${of(mint!, mint!)}%`);
    expect(text).toContain(`${couple.slice(0, 3).join("%, ")}% และ ${couple[3]}%`);
    const { closing } = nameMatchCopy("th").guide.why;
    expect([...closing.matchAll(/(\d+)%/g)].map(([, percent]) => Number(percent))).toEqual([of("이몽룡", "방자"), of("이몽룡", "성춘향"), of("이몽룡", "성춘향", "brush"), of("이몽룡", "방자", "brush")]);
  });

  it("한자를 받는 언어의 글에만 한자를 어떻게 읽었는지 밝히는 칸이 있다", async () => {
    for (const locale of NAME_MATCH_LOCALES) {
      const guess = guessName("\u674e\u5922\u9f8d", (await HANGUL_LOADERS[locale]?.()) ?? null);
      const note = nameMatchCopy(locale).desk.abroad?.hanja;
      if (guess.ok && guess.by.includes("hanja")) expect(note?.trim(), locale).toBeTruthy();
      else expect(note, locale).toBeUndefined();
    }
  });

  it.each(["en", "ja", "zh-hant", "th"] as const)("%s 글의 빈자리 이름이 한국어 글과 같고 없는 셈을 적지 않는다", (locale) => {
    const slots = (value: unknown): string[] => [...JSON.stringify(value).matchAll(/\{(\w+)\}/g)].map(([, name]) => name!).sort();
    const [here, ko] = [nameMatchCopy(locale), nameMatchCopy("ko")];
    for (const part of ["board", "result", "guide"] as const) expect(slots(here[part])).toEqual(slots(ko[part]));
    expect(here.guide.how.steps).toHaveLength(6);
    expect(here.guide.why.items).toHaveLength(4);
    expect(here.desk.abroad).toBeDefined();
    expect(JSON.stringify(here)).not.toMatch(/most accurate|only in Korea|invented in Korea|destiny|soulmate|韓国にしか|最も正確|運命/i);
  });
});
