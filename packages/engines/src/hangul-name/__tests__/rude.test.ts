/** 옮긴 한글이 욕으로 읽히는 때를 가른다. */
import { describe, expect, it } from "vitest";

import { hangulOfEnglish, soundOut } from "../en";
import { ENGLISH_NAMES } from "../en-names";
import { hangulOfKana } from "../ja";
import { standardSpellings } from "../korean-roman";
import { readsRude } from "../rude";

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

  it("펀자브 이름 Jot 은 받침으로 적지 않는다", () => {
    expect(hangulOfEnglish("Jot")?.options).toEqual(["조트"]);
    expect(hangulOfEnglish("Harjot")?.options[0]).toMatch(/조트$/);
  });

  it("목록의 이름은 하나도 욕으로 읽히지 않는다", () => {
    for (const [name, hangul] of ENGLISH_NAMES) for (const one of hangul) expect(readsRude(one), `${name} ${one}`).toBe(false);
  });

  it("한국 이름 글자를 둘씩 모두 짝지어도 욕이 되는 후보는 걸러 낼 말뿐이다", { timeout: 60_000 }, () => {
    const rude = new Set<string>();
    for (const head of standardSpellings("head")) for (const tail of standardSpellings("tail")) {
      for (const typed of [head + tail, `${head}-${tail}`]) for (const one of hangulOfEnglish(typed)?.options ?? []) if (readsRude(one)) rude.add(one);
    }
    expect([...rude].sort()).toEqual(["병신", "보지", "자지", "호모"]);
  });

  it("로마자 세 글자를 어떻게 넣어도 욕이 되는 글자를 짓지 않는다", () => {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    for (const a of letters) for (const b of letters) for (const c of letters) expect(soundOut(a + b + c), a + b + c).not.toMatch(/[좃좆씹]/);
  });
});
