/** 로마자로 적은 한국 이름과 성의 차례를 본다. */
import { describe, expect, it } from "vitest";

import { CLANS } from "../../jibang/clans";
import { KOREAN_NAMES } from "../../korean-name/names";
import { hangulOfEnglish, soundOut } from "../en";
import { ENGLISH_NAMES } from "../en-names";
import { KOREAN_GIVEN, KOREAN_SURNAMES } from "../korean-given";
import { readGiven, readSurname, STANDARD_SPELLINGS } from "../korean-roman";
import { NOT_KOREAN, US_SURNAMES, WIDE_SPELLINGS } from "./names-data";

const options = (typed: string): readonly string[] => hangulOfEnglish(typed)?.options ?? [];

describe("한국 이름의 로마자", () => {
  it("이름 화면의 143개를 붙임표 없이 적어도 그 한글이 나온다", () => {
    const second: string[] = [];
    for (const { roman, hangul } of KOREAN_NAMES) {
      const found = options(roman.replace("-", ""));
      expect(found.slice(0, 2), roman).toContain(hangul);
      if (found[0] !== hangul) second.push(roman);
    }
    // 붙임표를 빼면 다른 이름과 적기가 같아지는 것뿐이다.
    expect(second).toEqual(["Ju-an", "Min-a", "Yun-a", "Min-a"]);
  });

  it("붙임표가 있으면 143개 모두 첫 후보다", () => {
    for (const { roman, hangul } of KOREAN_NAMES) expect(options(roman)[0], roman).toBe(hangul);
  });

  it("널리 쓰는 적기는 첫 후보가 95% 넘게 맞는다", () => {
    expect(WIDE_SPELLINGS.length).toBeGreaterThanOrEqual(150);
    const wrong = WIDE_SPELLINGS.filter(([typed, hangul]) => options(typed)[0] !== hangul);
    expect(wrong.length / WIDE_SPELLINGS.length, JSON.stringify(wrong)).toBeLessThan(0.05);
  });

  it.each(["Ji-woo", "Ji woo", "JiWoo", "jiwoo"])("%s 는 지우다", (typed) => {
    expect(options(typed)[0]).toBe("지우");
  });

  it.each([["Haneul", "하늘"], ["Areum", "아름"], ["Seulgi", "슬기"], ["Hanbyul", "한별"], ["Bitna", "빛나"], ["Sol", "솔"], ["Bom", "봄"]])("외워 둔 우리말 이름 %s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it("한국어에만 나오는 적기는 한국 이름으로만 읽고 그렇게 밝힌다", () => {
    expect(hangulOfEnglish("Eunji")).toEqual({ options: ["은지"], by: ["korean"] });
    expect(hangulOfEnglish("Taehyung")?.by).toEqual(["korean"]);
  });

  it("목록에 있는 다른 나라 이름은 그 적기가 먼저다", () => {
    expect(hangulOfEnglish("Dana")).toEqual({ options: ["데이나", "다나", "단아"], by: ["list", "list", "korean"] });
    expect([options("Sunil")[0], options("Kiran")[0], options("Suman")[0], options("Rohan")[0], options("Hiro")[0]]).toEqual(["수닐", "키란", "수만", "로한", "히로"]);
  });
});

describe("성의 차례", () => {
  it("성이 앞이든 뒤든 같은 한글이다", () => {
    const given: [string, string][] = [["Minji", "민지"], ["Jungkook", "정국"], ["Seo-yeon", "서연"], ["Ji Woo", "지우"], ["Haneul", "하늘"]];
    const surnames: [string, string][] = [["Kim", "김"], ["Lee", "이"], ["Park", "박"], ["Choi", "최"], ["Jung", "정"], ["Kang", "강"], ["Yoon", "윤"], ["Shin", "신"], ["Hwang", "황"], ["Namgung", "남궁"]];
    for (const [name, hangul] of given) for (const [surname, first] of surnames) {
      expect(options(`${name} ${surname}`)[0], `${name} ${surname}`).toBe(first + hangul);
      expect(options(`${surname} ${name}`)[0], `${surname} ${name}`).toBe(first + hangul);
    }
  });

  it.each([["Min Park", "박민"], ["Jin Lee", "이진"], ["Kang Min Lee", "이강민"], ["Lee Ji Eun", "이지은"], ["Jung Kook", "정국"], ["Yoon Ah", "윤아"], ["KimMinji", "김민지"], ["Jeonjungkook", "전정국"]])(
    "앞뒤가 모두 성처럼 보여도 %s 는 %s",
    (typed, hangul) => {
      expect(options(typed)[0]).toBe(hangul);
    },
  );

  it("다른 나라 이름에 한국 성이 붙으면 친 차례가 먼저다", () => {
    expect(options("Sarah Kim")).toEqual(["세라김", "김세라", "김사라"]);
    expect(options("Emma Lee")).toEqual(["엠마리", "이엠마"]);
    expect(options("Kim Taylor")).toEqual(["킴테일러"]);
    expect(options("Hana Kim")[0]).toBe("김하나");
  });

  it("성만 치면 두 꼴을 다 낸다", () => {
    expect([options("Kim"), options("Lee"), options("Park"), options("Choi")]).toEqual([["김", "킴"], ["리", "이"], ["박", "파크"], ["최", "초이"]]);
    expect(["Kang", "Han", "Hwang", "Nam", "Yang", "Baek"].map((typed) => options(typed)[0])).toEqual(["강", "한", "황", "남", "양", "백"]);
  });

  it("지방 쪽의 성을 모두 읽는다", () => {
    for (const { surname } of CLANS) expect(KOREAN_SURNAMES, surname).toContain(surname);
    expect(readSurname("lee")).toEqual(["이"]);
  });
});

describe("다른 나라 이름", () => {
  it("한국 이름이 아닌 천 개가 한국 이름으로만 읽히지 않는다", () => {
    expect(NOT_KOREAN.length).toBeGreaterThanOrEqual(1000);
    expect(NOT_KOREAN.filter((name) => hangulOfEnglish(name)!.by.every((by) => by === "korean"))).toEqual([]);
  });

  it("목록의 이름은 Kim 을 빼면 첫 후보가 목록 그대로다", () => {
    const moved = [...ENGLISH_NAMES].filter(([name, hangul]) => options(name)[0] !== hangul[0]).map(([name]) => name);
    expect(moved).toEqual(["kim"]);
  });

  it("미국에서 흔한 성 200개를 소리 규칙에 맡기지 않는다", () => {
    expect(US_SURNAMES).toHaveLength(200);
    for (const name of US_SURNAMES) expect(hangulOfEnglish(name)!.by, name).not.toContain("sound");
  });

  it.each([
    ["Jones", "존스"], ["Thompson", "톰프슨"], ["Moore", "무어"], ["Young", "영"], ["Hall", "홀"], ["Davis", "데이비스"], ["White", "화이트"], ["Garcia", "가르시아"], ["Rodriguez", "로드리게스"],
    ["Sanchez", "산체스"], ["Hernandez", "에르난데스"], ["Nguyen", "응우옌"], ["Zhang", "장"], ["Wang", "왕"], ["McDonald", "맥도널드"], ["McLean", "매클린"], ["McCarthy", "매카시"], ["Priya", "프리야"], ["Ahmed", "아메드"], ["Siti", "시티"],
  ])("%s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });
});

describe("표", () => {
  it("이름과 성은 모두 한글이고 성은 겹치지 않는다", () => {
    for (const name of [...KOREAN_GIVEN.keys(), ...KOREAN_SURNAMES]) expect(name).toMatch(/^[가-힣]{1,3}$/);
    expect(new Set(KOREAN_SURNAMES).size).toBe(KOREAN_SURNAMES.length);
  });

  it("흔한 이름을 먼저 낸다", () => {
    expect(STANDARD_SPELLINGS.length).toBeGreaterThan(130);
    expect(readGiven("minjun")[0]?.hangul).toBe("민준");
    expect(readGiven("xyz")).toEqual([]);
  });

  it("로마자 세 글자까지 어떻게 넣어도 멈추지 않고 한글을 낸다", { timeout: 60_000 }, () => {
    const letters = ["", ..."abcdefghijklmnopqrstuvwxyz"];
    for (const a of letters.slice(1)) for (const b of letters) for (const c of letters) {
      const typed = a + b + c;
      const guess = hangulOfEnglish(typed);
      if (guess === null) {
        expect(soundOut(typed), typed).toBe("");
        continue;
      }
      expect(guess.options.length).toBeLessThanOrEqual(3);
      expect(guess.by).toHaveLength(guess.options.length);
      for (const one of guess.options) expect(one, typed).toMatch(/^[가-힣]{1,8}$/);
    }
  });
});
