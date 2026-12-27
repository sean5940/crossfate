/** 옮긴 한글이 욕으로 읽히는 때를 가른다. */
import { describe, expect, it } from "vitest";

import { hangulOfEnglish, soundOut } from "../en";
import { ENGLISH_NAMES } from "../en-names";
import { hangulOfKana } from "../ja";
import { KOREAN_GIVEN } from "../korean-given";
import { standardSpellings } from "../korean-roman";
import { readsBodyPart, readsRude } from "../rude";

describe("욕으로 읽히는 한글", () => {
  it.each(["Boji", "Bo Jee", "Bozi", "Jaji", "Shibal", "Byungshin", "Byung-shin", "Ben Sival", "Michin", "Bobo Ji"])("%s 를 옮긴 한글은 욕으로 읽힌다", (name) => {
    expect(readsRude(hangulOfEnglish(name)!.options[0]!)).toBe(true);
  });

  it.each(["Mi Chin", "Byung Shin"])("띄어 친 %s 은 뒤를 성으로 읽어 욕이 되지 않는다", (name) => {
    expect(hangulOfEnglish(name)!.options.filter((one) => readsRude(one))).toEqual([]);
  });

  it.each(["ぼじ", "じゃじ"])("%s 를 옮긴 한글은 욕으로 읽힌다", (name) => {
    expect(readsRude(hangulOfKana(name)!)).toBe(true);
  });

  it("긴 이름 속에 든 것은 이름으로 본다", () => {
    expect(readsRude("보지다르")).toBe(false);
    expect(readsRude("시바")).toBe(false);
  });

  it("한글로 직접 친 이름은 전체가 그 말일 때만 막는다", () => {
    expect(readsRude("시발", true)).toBe(true);
    expect(readsRude("이병신", true)).toBe(false);
    expect(readsRude("이병신")).toBe(true);
  });

  it.each([["Hang Moon", "항문"], ["Tae Byun", "변태"], ["Shin Lim", "임신"], ["Babo", "바보"], ["Yoo Doo", "유두"]])("욕은 아니어도 뜻을 모르고 보내면 곤란한 %s 의 %s 는 거른다", (name, hangul) => {
    expect(hangulOfEnglish(name)!.options).toContain(hangul);
    expect(readsRude(hangul)).toBe(true);
    expect(readsRude(`김${hangul}`), "성이 붙으면 이름이다").toBe(false);
    expect(readsRude(hangul, true), "한글로 직접 친 사람은 뜻을 안다").toBe(false);
  });

  it("태국 별명을 옮긴 쭈쭈와 쫏은 거르고 한글로 직접 친 것과 긴 이름은 두지 않는다", () => {
    for (const one of ["쭈쭈", "쫏"]) expect([readsRude(one), readsRude(one, true), readsRude(`${one}나`)], one).toEqual([true, false, false]);
  });

  it("고환은 고 씨 이름이기도 해 따로 가른다", () => {
    expect(hangulOfEnglish("Go Hwan")?.options).toEqual(["고환"]);
    expect([readsRude("고환"), readsBodyPart("고환"), readsBodyPart("고환희")]).toEqual([false, true, false]);
  });

  it("펀자브 이름 Jot 은 받침으로 적지 않는다", () => {
    expect(hangulOfEnglish("Jot")?.options).toEqual(["조트"]);
    expect(hangulOfEnglish("Harjot")?.options[0]).toMatch(/조트$/);
  });

  it("목록의 이름은 하나도 욕으로 읽히지 않는다", () => {
    for (const [name, hangul] of ENGLISH_NAMES) for (const one of hangul) expect(readsRude(one), `${name} ${one}`).toBe(false);
    for (const one of KOREAN_GIVEN.keys()) expect(readsRude(one), one).toBe(false);
  });

  it("한국 이름 글자를 둘씩 모두 짝지어도 욕이 되는 후보는 걸러 낼 말뿐이다", { timeout: 60_000 }, () => {
    const rude = new Set<string>();
    for (const head of standardSpellings("head")) for (const tail of standardSpellings("tail")) {
      for (const typed of [head + tail, `${head}-${tail}`]) for (const one of hangulOfEnglish(typed)?.options ?? []) if (readsRude(one)) rude.add(one);
    }
    const [swears, awkward] = [true, false].map((swear) => [...rude].filter((one) => readsRude(one, true) === swear).sort());
    expect(swears).toEqual(["병신", "보지", "자지", "호모"]);
    expect(awkward).toEqual(["노예", "바보", "백치", "성교", "유두", "음경", "음란", "임신", "조루", "천치", "항문", "후장"]);
  });

  it("로마자 세 글자를 어떻게 넣어도 욕이 되는 글자를 짓지 않는다", () => {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    for (const a of letters) for (const b of letters) for (const c of letters) expect(soundOut(a + b + c), a + b + c).not.toMatch(/[좃좆씹]/);
  });
});
