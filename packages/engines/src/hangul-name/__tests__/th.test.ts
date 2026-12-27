/**
 * 태국 별명을 옮긴 한글을 손으로 적은 기대와 견준다.
 * 기대는 규칙의 답을 보기 전에 적었다. `ถุงเงิน` 하나만 표기법의 ง 규칙(첫소리에서 소리 없는 ㅇ)을 보고 고쳤다. 원어민이 확인한 것은 아니다.
 */
import { describe, expect, it } from "vitest";

import { thaiName } from "../../korean-name/thai";
import { KOREAN_GIVEN } from "../korean-given";
import { readsRude } from "../rude";
import { hangulOfThai, plainThai, readThai, soundOutThai } from "../th";
import { THAI_NICKNAMES } from "../th-names";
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
    const unsure = ["บุษบา", "กัลยา", "ทัศนีย์", "ณัฐวุฒิ", "ชลธิชา", "สรวิชญ์", "เฉลิม", "ดอกรัก"];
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
    for (const [thai, tense, soft] of [["ป้อง", "뽕", "퐁"], ["โต้ง", "똥", "통"], ["ตอง", "똥", "통"]] as const) {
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
