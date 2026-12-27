/** 로마자로 적은 한국 이름과 성의 차례를 본다. */
import { describe, expect, it } from "vitest";

import { CLANS } from "../../jibang/clans";
import { KOREAN_NAMES } from "../../korean-name/names";
import { hangulOfEnglish, soundOut } from "../en";
import { ENGLISH_NAMES } from "../en-names";
import { KOREAN_GIVEN, KOREAN_SURNAMES } from "../korean-given";
import { readGiven, readSurname, readSyllable, standardRoman, standardSpellings } from "../korean-roman";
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

  it.each([
    ["Yeojin", "여진"], ["Yeojeong", "여정"], ["Yeoreum", "여름"], ["Yeowon", "여원"], ["Yeoeun", "여은"], ["Malja", "말자"], ["Malsoon", "말순"], ["Jeom-soon", "점순"], ["Go Youn-jung", "고윤정"], ["Youn Yuh-jung", "윤여정"],
    ["Jiyoun", "지연"], ["Boo-young", "부영"], ["Yohan", "요한"], ["Eomji", "엄지"], ["Hanbit", "한빛"], ["Gyeoul", "겨울"], ["Hayan", "하얀"],
  ])("%s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it("다른 나라 이름으로도 보이는 적기에는 소리대로 적은 것을 둘째로 둔다", () => {
    expect(hangulOfEnglish("Minjun")).toEqual({ options: ["민준", "민전"], by: ["korean", "sound"] });
    expect(hangulOfEnglish("Hansol")).toEqual({ options: ["한솔", "핸솔"], by: ["korean", "sound"] });
  });

  it.each([["Soo", "수"], ["Jae", "재"], ["Kwang", "광"], ["Hye", "혜"], ["Hwa", "화"], ["Kyu", "규"], ["Ye", "예"], ["Hyuk", "혁"], ["Yoo", "유"]])("한 글자를 영어 소리로 읽거나 둘로 쪼개지 않는다. %s 는 %s", (typed, hangul) => {
    expect(hangulOfEnglish(typed)).toEqual({ options: [hangul], by: ["korean"] });
  });

  it("표기법으로 적은 한 글자는 혼자 있어도 성 곁에 있어도 한 글자다", () => {
    for (const roman of standardSpellings("head")) {
      if (ENGLISH_NAMES.has(roman)) continue;
      for (const one of options(roman)) expect(one, roman).toHaveLength(1);
      expect(options(`${roman} Kim`)[0], `${roman} Kim`).toMatch(/^김.$/);
    }
  });

  it.each([["Yoo-na", "유나"], ["Yoo Na", "유나"], ["Yoona", "윤아"], ["Han-bit", "한빛"], ["Bon-gil", "본길"], ["Ji-yeun", "지연"], ["Hang-seo", "항서"], ["Eung-soo", "응수"], ["Chaeun", "채은"], ["Lina", "리나"]])("갈라 적은 %s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it("이름 끝의 young 은 소리대로 풀지 않는다", () => {
    expect(hangulOfEnglish("Miyoung")).toEqual({ options: ["미영"], by: ["korean"] });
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

  it.each([["Min Jin Lee", "이민진"], ["Lee Min Jin", "이민진"], ["Won Bin Kim", "김원빈"], ["Jin Ah Park", "박진아"], ["Ji Won Choi", "최지원"], ["Ha Neul Lee", "이하늘"], ["Son Ji Ahn", "손지안"], ["Jung Ho Seok", "정호석"]])(
    "세 낱말에서 성으로만 쓰는 적기를 성으로 본다. %s 는 %s",
    (typed, hangul) => {
      expect(options(typed)[0]).toBe(hangul);
    },
  );

  it.each([
    ["Soo Kim", "김수"], ["Jae Lee", "이재"], ["Hye Park", "박혜"], ["Joon Lee", "이준"], ["Kang Seung", "강승"], ["Kim Young", "김영"], ["Young Lee", "이영"], ["Gong Yoo", "공유"], ["Ko Soo", "고수"], ["Han Kang", "한강"], ["Song Kang", "송강"],
    ["Jang Kiha", "장기하"], ["Ra Mi-ran", "라미란"], ["Yang Kim", "김양"],
  ])("외자 이름이나 목록에 없는 이름도 성과 함께면 %s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it("앞뒤가 다 성으로 읽히면 고르지 않은 차례도 보인다", () => {
    expect(options("Han Kang")).toEqual(["한강", "강한"]);
    expect(options("Yeo Jin Goo")).toEqual(["구여진", "여진구"]);
    expect(options("Kim Jung")).toEqual(["김정", "킴정", "정킴"]);
    expect(options("Min Jin Lee")).toEqual(["이민진"]);
  });

  it("목록에 있는 이름이면 앞을 성으로 본 것도 둘째로 남긴다", () => {
    expect(options("Min Yu Lee")).toEqual(["이민유", "민유리"]);
  });

  it("Youn 은 윤이 먼저고 Yeun 은 연이다. 성 뒤의 Yeun 은 예은이다", () => {
    expect(options("Youn")).toEqual(["윤", "연"]);
    expect(options("Yeun")).toEqual(["연", "예은"]);
    expect(options("Kim Yeun")[0]).toBe("김예은");
    expect(options("Steven Yeun")).toEqual(["스티븐연", "연스티븐"]);
  });

  it("다른 나라 이름에 한국 성이 붙으면 친 차례가 먼저다", () => {
    expect(options("Sarah Kim")).toEqual(["세라김", "김세라", "김사라"]);
    expect(options("Emma Lee")).toEqual(["엠마리", "이엠마"]);
    expect(options("Kim Taylor")).toEqual(["킴테일러"]);
    expect(options("Hana Kim")[0]).toBe("김하나");
  });

  it.each([["Sam Chung", "샘정"], ["Sam Han", "샘한"], ["Dan Suh", "댄서"], ["Dan Ko", "댄고"]])("흔한 다른 나라 이름 뒤에 성이 와도 %s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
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

  it.each([["Tai", "타이"], ["Teo", "테오"], ["Una", "우나"], ["Karim", "카림"], ["Selin", "셀린"], ["Minami", "미나미"], ["Hui", "후이"], ["Rook", "루크"], ["Hook", "후크"], ["Noon", "눈"]])("한국 이름과 글자가 겹쳐도 %s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it.each([
    ["George W. Bush", "조지부시"], ["John F. Kennedy", "존케네디"], ["Samuel H. Kim", "새뮤얼김"], ["Emily R", "에밀리"], ["Sarah H Lee", "세라리"], ["R Kim", "김"], ["Kim O Sung", "김오성"],
  ])("머리글자는 옮기지 않는다. %s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it.each([["\u0110\u1ee9c", "득"], ["Nguy\u1ec5n V\u0103n \u0110\u1ee9c", "응우옌반득"], ["S\u00f8ren", "쇠렌"], ["Min\u2013jun", "민준"]])("제 글자로 친 %s 도 읽는다", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });

  it("사람 이름이 아닌 글과 긴 글에도 멈추지 않는다", () => {
    expect(options("constructor")).toEqual(["콘스트럭터"]);
    expect(options("Sarah ".repeat(40))).toHaveLength(3);
  });

  it("미국에서 흔한 성 200개를 소리 규칙에 맡기지 않는다", () => {
    expect(US_SURNAMES).toHaveLength(200);
    for (const name of US_SURNAMES) expect(hangulOfEnglish(name)!.by, name).not.toContain("sound");
  });

  it.each([
    ["Jones", "존스"], ["Thompson", "톰프슨"], ["Moore", "무어"], ["Young", "영"], ["Hall", "홀"], ["Davis", "데이비스"], ["White", "화이트"], ["Garcia", "가르시아"], ["Rodriguez", "로드리게스"],
    ["Sanchez", "산체스"], ["Hernandez", "에르난데스"], ["Nguyen", "응우옌"], ["Zhang", "장"], ["Wang", "왕"], ["McDonald", "맥도널드"], ["McLean", "매클린"], ["McCarthy", "매카시"], ["Priya", "프리야"], ["Ahmed", "아메드"], ["Siti", "시티"],
    ["Phuong", "프엉"], ["Thuy", "투이"], ["Trang", "짱"], ["Anh", "아인"], ["Tuan", "뚜언"], ["Quynh", "꾸인"], ["Xiaoming", "샤오밍"], ["Zhihao", "즈하오"], ["Qing", "칭"], ["Zixuan", "쯔쉬안"],
    ["Siobhan", "시본"], ["Saoirse", "시어셔"], ["Giulia", "줄리아"], ["Francesco", "프란체스코"], ["Camille", "카미유"], ["Beyonce", "비욘세"], ["O'Brien", "오브라이언"],
  ])("%s 는 %s", (typed, hangul) => {
    expect(options(typed)[0]).toBe(hangul);
  });
});

describe("표", () => {
  it("이름과 성은 모두 한글이고 성은 겹치지 않는다", () => {
    for (const name of [...KOREAN_GIVEN.keys(), ...KOREAN_SURNAMES]) expect(name).toMatch(/^[가-힣]{1,3}$/);
    expect(new Set(KOREAN_SURNAMES).size).toBe(KOREAN_SURNAMES.length);
  });

  it("목록의 이름마다 적기가 있고 그 적기로 치면 그 이름이 나온다", () => {
    // 글자의 줄이 빠지면 그 글자가 든 이름은 영어 소리로 풀린다. 우리말 이름은 글자 줄 대신 통째로 외운 표에 있어도 된다.
    const missing = [...KOREAN_GIVEN.keys()].filter((name) => standardRoman(name) === undefined);
    expect(missing).toEqual([]);
    const read = (name: string, roman: string) => (name.length === 1 ? readSyllable(roman) : readGiven(roman)).some(({ hangul }) => hangul === name);
    expect([...KOREAN_GIVEN.keys()].filter((name) => !read(name, standardRoman(name)!))).toEqual([]);
  });

  it("흔한 이름을 먼저 낸다", () => {
    expect(standardSpellings("tail").length).toBeGreaterThan(130);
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
