/** 가나로 적은 한국 이름을 읽는지, 일본 이름이 그대로인지 본다. */
import { describe, expect, it } from "vitest";

import { KOREAN_NAMES } from "../../korean-name/names";
import { hangulOfKana, KANA_SYLLABLES, readKana } from "../ja";

const options = (typed: string): readonly string[] => readKana(typed)?.options ?? [];

/** 흔한 일본 이름이다. */
const JAPANESE =
  "さくら はると ゆい ひなた かな たろう こうた ゆうき ようこ けいこ けいいち けんいち けんじ けん ゆういち じゅんいち じゅんこ しょうた りょう きょうこ ちなつ まちこ つばさ てつや いっぺい あおい にいな れお りん しずか りく りお みお まお みう ゆな ゆうな みな はな そら しおん はる ゆり ゆみ りな さな まり あみ みゆ ひろ ひろし まさと しん じん れん えん かれん まりん しゅん だん さとし たかし なおき なおこ のりこ あきら えり えみ みき みく るい せな かんな あんな じゅんき かりん くみ くに すみ すず たえ ちえ ちほ えな そう とう みち みえ ゆの ゆね りゅうじ りゅうき りか みか のぞみ ゆか あや まや さや なつ ふみ たく みる ひらく らいむ いさく なな なみ みほ しほ りほ りおん しんじ せい はんな";

describe("가나로 적은 한국 이름", () => {
  it.each([
    ["ジョングク", "정국"], ["テヒョン", "태형"], ["ジミン", "지민"], ["ソクジン", "석진"], ["ナヨン", "나연"], ["チェヨン", "채영"], ["ウォニョン", "원영"], ["じょんぐく", "정국"],
    ["キム ミンジ", "김민지"], ["ミンジ キム", "김민지"], ["キムミンジ", "김민지"], ["パク・ジミン", "박지민"], ["キム", "김"], ["パク", "박"], ["チェ", "최"],
  ])("%s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
    expect(readKana(typed)?.by[0]).toBe("korean");
  });

  it.each([["ソヌ", "선우"], ["ジス", "지수"], ["スア", "수아"], ["ジヌ", "진우"], ["ヘジ", "혜지"], ["ミノ", "민호"], ["ヨルム", "여름"], ["チョムスン", "점순"]])("일본에서 쓰지 않는 이름 %s 는 %s 가 먼저다", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it("ユチョン 의 후보에 유천과 유정이 다 있다", () => {
    expect(options("ユチョン")).toEqual(["유천", "유정"]);
  });

  it("두 나라에서 다 쓰는 이름은 일본 이름이 먼저다", () => {
    expect(options("ジュノ")).toEqual(["주노", "준호"]);
    expect(options("ユノ")[0]).toBe("유노");
    expect(options("ジェジュン")[0]).toBe("재준");
  });

  it("이름 화면의 143개를 가나로 적으면 후보 안에 있다", () => {
    const missed = KOREAN_NAMES.filter(({ kana, hangul }) => !options(kana).includes(hangul)).map(({ kana, hangul }) => `${kana} ${hangul}`);
    expect(missed).toEqual([]);
  });

  it("일본 이름과 겹치면 일본 이름이 먼저고 같은 한글은 하나만 낸다", () => {
    expect(options("ジュン")).toEqual(["준"]);
    expect(options("ユナ")[0]).toBe("유나");
    expect(options("ミナ")[0]).toBe("미나");
    expect(options("エマ キム")).toEqual(["에마김", "김에마"]);
  });

  it("흔한 일본 이름의 첫 후보는 대조표 그대로고 한국 이름으로 읽었다는 표지가 붙지 않는다", () => {
    for (const name of JAPANESE.split(" ")) expect([options(name)[0], readKana(name)?.by[0]], name).toEqual([hangulOfKana(name), "list"]);
    expect(options("たく")).toEqual(["다쿠", "탁"]);
  });

  it("가나가 아니면 읽지 않는다", () => {
    for (const text of ["", " ", "\u592a\u90ce", "Taro", "っか", "김", "キム1"]) expect(readKana(text), text).toBeNull();
  });

  it("글꼴에 담을 글자가 한국 이름의 글자를 모두 담는다", () => {
    const has = new Set(KANA_SYLLABLES);
    for (const typed of ["ジョングク", "テヒョン", "キム ミンジ", "ナムグン ミン", "ハヌル", "クォン ウンビ"]) for (const one of options(typed).join("")) expect(has.has(one), one).toBe(true);
  });
});
