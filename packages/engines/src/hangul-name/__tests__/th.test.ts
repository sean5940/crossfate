/**
 * 태국 별명을 옮긴 한글을 손으로 적은 기대와 견준다.
 * 기대는 규칙의 답을 보기 전에 적었다. 나중에 둘을 고쳤다. `ถุงเงิน` 은 표기법의 표(모음 앞의 ง 은 「응」, 보기 `nga` 응아)에 맞췄고 `แอล` 은 영어 글자 L 이라 엘로 적었다.
 * 원어민이 확인한 것은 아니다.
 */
import { describe, expect, it } from "vitest";

import { thaiName } from "../../korean-name/thai";
import { hangulOfEnglish } from "../en";
import { KOREAN_GIVEN } from "../korean-given";
import { readsRude } from "../rude";
import { hangulOfThai, plainThai, readThai, soundOutThai } from "../th";
import { THAI_NICKNAMES, THAI_REAL_NAMES } from "../th-names";
import { hangulOfChinese } from "../zh";
import REAL from "./th-real-sample.json";
import SAMPLE from "./th-sample.json";

const options = (typed: string): readonly string[] | undefined => readThai(typed)?.options;

describe("태국 별명", () => {
  it.each(Object.entries(SAMPLE))("%s 는 %s", (thai, hangul) => {
    expect(options(thai)?.[0]).toBe(hangul);
  });

  it("목록에서 찾았는지 소리대로 지었는지 밝힌다", () => {
    expect(readThai("พลอย")).toEqual({ options: ["플로이"], by: ["sound"] });
    expect(readThai("เบสท์")).toEqual({ options: ["베스트"], by: ["list"] });
    expect(readThai("น้อง พลอย")).toEqual({ options: ["농플로이"], by: ["sound"] });
    expect(hangulOfThai("Ploy")?.options).toEqual(["플로이"]);
  });

  it("성조 부호를 빼거나 달리 적어도 목록에서 찾는다", () => {
    for (const thai of ["มิ้นท์", "มิ๊นท์", "มินท์"]) expect(options(thai), thai).toEqual(["민트"]);
    expect(new Set([...THAI_NICKNAMES.keys()].map(plainThai)).size, "부호를 뺀 적기가 두 한글로 갈리지 않는다").toBe(new Set([...THAI_NICKNAMES].map(([thai, hangul]) => `${plainThai(thai)} ${hangul.join("/")}`)).size);
  });

  it("규칙으로 가를 수 없는 꼴은 틀린 한글을 내지 않는다", () => {
    const unsure = ["สรวิชญ์", "ดอกรัก", "เสมอ"];
    // 본명 목록에 있어 화면은 읽지만 규칙만으로는 가를 수 없다.
    for (const thai of ["บุษบา", "กัลยา", "ทัศนีย์", "ชลธิชา", "ศักดา", "วิทยา", "ปัทมา"]) expect(soundOutThai(thai), thai).toBeNull();
    const loans = ["ออฟฟิศ", "เสิร์ฟ", "เบนซ์", "โพสต์", "คลับ์", "แพร์", "ลีค", "บีท"];
    for (const thai of [...unsure, ...loans]) expect(readThai(thai), thai).toBeNull();
  });

  it("태국 글자가 아니거나 셀 수 없는 글자가 있으면 읽지 않는다", () => {
    for (const typed of ["", " ", "พลอยA", "นุ่นๆ", "ฤดี", "๙", "ก", "์", "ะ", "김พลอย"]) expect(readThai(typed), typed).toBeNull();
  });

  it("ำ 를 두 글자로 갈라 쳐도 갈라 치지 않아도 태국 글자로 읽는다", () => {
    expect(options("น้ำ")).toEqual(["남"]);
    expect("น้ำ".normalize("NFKC")).not.toBe("น้ำ");
  });

  it("어떤 글자를 이어 붙여도 던지지 않고 한글만 낸다", () => {
    const letters = "กขคงจชซดตทนบปผพฟมยรลวสหอะาำิีึืุูเแโไใ่้๊๋์็ฤๆ";
    let seed = 7;
    const next = (below: number) => (seed = (seed * 48_271) % 2_147_483_647) % below;
    let read = 0;
    for (let at = 0; at < 60_000; at += 1) {
      const word = Array.from({ length: 1 + next(8) }, () => letters[next(letters.length)]).join("");
      const found = readThai(word);
      if (found === null) continue;
      read += 1;
      expect(found.options.length > 0 && found.options.length <= 3 && found.options.every((one) => /^[가-힣]+$/.test(one)), word).toBe(true);
    }
    expect(read).toBeGreaterThan(1000);
  });
});

describe("소리대로 적히지 않는 태국 말", () => {
  it.each([
    ["กาญจน์", "깐"], ["วิกาญจน์", "위깐"], ["กาญจนา", "깐짜나"], ["กาญจน์ชนก", "깐차녹"],
    ["โชติ", "촛"], ["สมโชติ", "솜촛"], ["อภิโชติ", "아피촛"], ["โชติกา", "초띠까"],
    ["เจริญ", "짜런"], ["เจริญชัย", "짜런차이"], ["เจริญพร", "짜런폰"], ["เจริญศรี", "짜런시"], ["บุญเจริญ", "분짜런"],
    ["พรหม", "프롬"], ["สมพรหม", "솜프롬"], ["พรหมินทร์", "프롬민"], ["เสน่ห์", "사네"], ["เสน่หา", "사네하"],
  ])("%s 는 %s", (thai, hangul) => {
    expect([options(thai), soundOutThai(thai)]).toEqual([[hangul], hangul]);
  });

  it("첫소리 ง 은 「응」 을 따로 적고 받침 ง 은 ㅇ 으로 적는다", () => {
    expect(["งาม", "เงาะ", "เงิน", "สง่า", "ถุงเงิน", "แหงน"].map(soundOutThai)).toEqual(["응암", "응오", "응언", "사응아", "퉁응언", "응앤"]);
    expect(["แตง", "หงส์"].map(soundOutThai), "받침이다").toEqual(["땡", "홍"]);
    expect(["Ngam", "Ngoen", "Nga"].map((typed) => hangulOfThai(typed)?.options[0])).toEqual(["응암", "응언", "응아"]);
  });

  it("성조 부호로 갈리는 별명은 적은 그대로 찾는다", () => {
    expect([options("ออย"), options("อ้อย")]).toEqual([["오일", "오이"], ["오이"]]);
  });
});

describe("태국 본명", () => {
  it.each(Object.entries(REAL))("%s 는 %s", (thai, hangul) => {
    expect(options(thai)?.[0]).toBe(hangul);
  });

  it("끝에 붙은 ิ·ุ 가 소리 나지 않는 말은 규칙이 읽는다", () => {
    expect(["ชาติ", "ธาตุ", "ญาติ", "สุชาติ", "สมบัติ", "วรวุฒิ"].map(soundOutThai)).toEqual(["찻", "탓", "얏", "수찻", "솜밧", "워라웃"]);
    expect(["สันติ", "กิตติ"].map(soundOutThai), "소리 나는 것은 그대로다").toEqual(["산띠", "낏띠"]);
  });

  it("이름 끝의 วดี 는 앞의 홀소리와 붙이지 않고 와디로 읽는다", () => {
    expect(["สุภาวดี", "วิภาวดี", "รัชวดี", "ศิริวดี"].map(soundOutThai)).toEqual(["수파와디", "위파와디", "랏차와디", "시리와디"]);
    expect(options("กุลธิดา"), "두 가지로 부르는 이름이다").toEqual(["꾼티다", "꾼라티다"]);
  });

  it("별명 목록과 겹치지 않고 욕으로 읽히지 않는다", () => {
    const nicknames = new Set([...THAI_NICKNAMES.keys()].map(plainThai));
    for (const [thai, hangul] of THAI_REAL_NAMES) {
      expect(nicknames.has(plainThai(thai)), thai).toBe(false);
      for (const one of hangul) expect(readsRude(one), thai).toBe(false);
    }
  });
});

describe("로마자로 친 태국 이름", () => {
  it.each([
    ["Thanawat", "타나왓"], ["Natthawut", "낫타웃"], ["Nattapong", "낫타퐁"], ["Kittipong", "낏띠퐁"], ["Kanya", "깐야"], ["Siriporn", "시리폰"], ["Pornthip", "폰팁"], ["Phatthara", "팟타라"],
    ["Somchai", "솜차이"], ["Noey", "너이"], ["Aom", "옴"], ["Nok", "녹"], ["Pim", "핌"], ["Orawan", "오라완"], ["Prasert", "쁘라섯"], ["Malee", "말리"], ["Fah", "파"], ["Somchai Jaidee", "솜차이짜이디"],
  ])("%s 는 %s", (typed, hangul) => {
    expect(hangulOfThai(typed)?.options[0]).toBe(hangul);
  });

  it("한국 이름과 영어 이름 목록에 있는 것은 영어 화면과 같다", () => {
    for (const typed of ["Jimin", "Kim Minji", "Lisa", "Emma", "Jennie", "Jane", "Kim"]) expect(hangulOfThai(typed), typed).toEqual(hangulOfEnglish(typed));
  });

  it("영어에서 온 별명은 태국식으로 읽지 않는다", () => {
    for (const typed of ["Mint", "Bank", "Beam", "Best", "Ice", "Kitten", "Butter", "New", "Boss", "Cream", "Art"]) expect(hangulOfThai(typed)?.options[0], typed).toBe(hangulOfEnglish(typed)?.options[0]);
    expect(["Earth", "Guitar"].map((typed) => hangulOfThai(typed))).toEqual([{ options: ["어스"], by: ["list"] }, { options: ["기타"], by: ["list"] }]);
  });

  it.each([
    ["Gift", "กิ๊ฟ", "기프트"], ["View", "วิว", "뷰"], ["Beer", "เบียร์", "비어"], ["Ball", "บอล", "볼"], ["Fourth", "โฟร์ท", "포스"], ["Porsche", "ปอร์เช่", "포르셰"],
    ["Oil", "ออย", "오일"], ["Guide", "ไกด์", "가이드"], ["Touch", "ทัช", "터치"], ["Film", "ฟิล์ม", "필름"],
  ])("%s 와 %s 는 어느 글자로 쳐도 %s 다", (roman, thai, hangul) => {
    expect(hangulOfThai(roman)).toEqual({ options: [hangul], by: ["list"] });
    expect(options(thai)?.[0]).toBe(hangul);
  });

  it("태국어 화면에만 더한 별명이라 영어 화면의 답은 그대로다", () => {
    const typed = ["Gift", "View", "Beer", "Ball", "Fourth", "Porsche", "Oil", "Guide", "Touch", "Film"];
    expect(typed.map((one) => hangulOfEnglish(one)?.options)).toEqual([["지프트"], ["비"], ["비"], ["밸"], ["푸스"], ["포스크"], ["오일"], ["구드"], ["투치"], ["필므"]]);
  });

  it("영어 화면과 번체 화면의 답은 그대로다", () => {
    for (const read of [hangulOfEnglish, hangulOfChinese]) expect(["Thanawat", "Noey"].map((typed) => read(typed)?.options[0])).toEqual(["사노앗", "노에이"]);
  });

  it("어떤 글자를 이어 붙여도 던지지 않고 한글만 낸다", () => {
    const letters = "aeioutkphngcrlwysmbdj";
    let seed = 11;
    const next = (below: number) => (seed = (seed * 48_271) % 2_147_483_647) % below;
    for (let at = 0; at < 30_000; at += 1) {
      const word = Array.from({ length: 1 + next(8) }, () => letters[next(letters.length)]).join("");
      const found = hangulOfThai(word);
      if (found !== null) expect(found.options.length > 0 && found.options.length <= 3 && found.by.length === found.options.length && found.options.every((one) => /^[가-힣]+$/.test(one)), word).toBe(true);
    }
  });
});

describe("태국 글자로 적은 한국 이름", () => {
  it.each([
    ["จีมิน", "지민"], ["จองกุก", "정국"], ["แทฮยอง", "태형"], ["มงรยง", "몽룡"], ["ชุนฮยัง", "춘향"], ["บังจา", "방자"],
    ["คิมจีมิน", "김지민"], ["คิม จีมิน", "김지민"], ["อีมงรยง", "이몽룡"], ["ซองชุนฮยัง", "성춘향"],
  ])("%s 는 %s", (thai, hangul) => {
    expect(readThai(thai)).toMatchObject({ options: expect.arrayContaining([hangul]) });
    expect(options(thai)?.[0]).toBe(hangul);
    expect(readThai(thai)?.by[0]).toBe("korean");
  });

  it("목록의 한국 이름을 태국 글자로 적었다가 도로 읽으면 후보에 그 이름이 있다", () => {
    let count = 0;
    for (const hangul of KOREAN_GIVEN.keys()) {
      if (/[까-낗따-띻빠-삫싸-앃짜-찧]/.test(hangul)) continue;
      let thai: string;
      try {
        thai = thaiName(hangul);
      } catch {
        continue;
      }
      count += 1;
      expect(options(thai), `${hangul} ${thai}`).toContain(hangul);
    }
    expect(count).toBeGreaterThan(2600);
  });

  it("태국 이름이기도 한 것은 한국 이름이라고 하지 않는다", () => {
    expect(readThai("มีนา")).toEqual({ options: ["미나"], by: ["sound"] });
    expect(readThai("คิม")).toEqual({ options: ["킴", "김"], by: ["sound", "korean"] });
  });
});

describe("곤란한 한글", () => {
  it("된소리로 적으면 곤란한 별명은 거센소리로 적은 후보를 함께 낸다", () => {
    for (const [thai, tense, soft] of [["ป้อง", "뽕", "퐁"], ["โต้ง", "똥", "통"], ["ตอง", "똥", "통"], ["จ๊อด", "쫏", "촛"], ["จู๋จู๋", "쭈쭈", "추추"]] as const) {
      expect(options(thai), thai).toEqual([tense, soft]);
      expect([readsRude(tense), readsRude(soft)], thai).toEqual([true, false]);
    }
  });

  it("목록의 한글은 하나도 곤란한 말이 아니다", () => {
    for (const [thai, hangul] of THAI_NICKNAMES) for (const one of hangul) expect(readsRude(one), `${thai} ${one}`).toBe(false);
  });

  it("규칙만 쓰는 길은 목록을 보지 않는다", () => {
    expect(soundOutThai("พลอย")).toBe("플로이");
    expect(soundOutThai("เบสท์")).not.toBe("베스트");
  });
});
