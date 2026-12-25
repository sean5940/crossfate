/** 브라우저가 하는 셈이 엔진과 같은지, 사건과 설날이 바깥 자료와 맞는지 본다. */
import { sixtyGanji, yearGanji } from "@crossfate/engines/birth-year";
import { describe, expect, it, vi } from "vitest";

import { GANJI_EVENTS } from "@/content/ganji/events";
import { SEOLLAL_DAYS, yearsOf } from "@/server/ganji/view";

import { answerFor, yearDigits } from "../answer";
import { ganjiGlyphs, ganjiIndex, ganjiName, SEOLLAL_FROM, SEOLLAL_TO, SIXTY } from "../year";

vi.mock("server-only", () => ({}));

describe("해 이름", () => {
  it("예순 이름이 갑자부터 계해까지 차례로 있고 겹치지 않는다", () => {
    const names = SIXTY.map(ganjiName);
    expect(names).toEqual(sixtyGanji(1924).map(({ ganji }) => ganji.label));
    expect([names[0], names[59], new Set(names).size, new Set(SIXTY.map(ganjiGlyphs)).size]).toEqual(["갑자", "계해", 60, 60]);
    expect(SIXTY.map(yearsOf)).toEqual(sixtyGanji(1924).map(({ years }) => [...years]));
  });

  it("1년부터 3000년까지 엔진과 같다", () => {
    const wrong = Array.from({ length: 3000 }, (_, i) => i + 1).filter((year) => ganjiName(ganjiIndex(year)) !== yearGanji(year).label);
    expect(wrong).toEqual([]);
  });

  it.each([
    [1, 58, "신유"],
    [414, 51, "갑인"],
    [1592, 29, "임진"],
    [1884, 21, "갑신"],
    [1956, 33, "병신"],
    [1984, 1, "갑자"],
    [1994, 11, "갑술"],
    [2026, 43, "병오"],
    [2027, 44, "정미"],
    [2028, 45, "무신"],
    [9999, 36, "기해"],
  ])("%i년은 %i번 %s", (year, order, name) => {
    expect([ganjiIndex(year) + 1, ganjiName(ganjiIndex(year))]).toEqual([order, name]);
  });

  it("사건 이름의 앞 두 글자가 그해 이름이고 저마다 백과사전의 다른 글로 간다", () => {
    expect(GANJI_EVENTS).toHaveLength(37);
    for (const { year, name, source } of GANJI_EVENTS) {
      expect(name.slice(0, 2), `${year} ${name}`).toBe(ganjiName(ganjiIndex(year)));
      expect(source).toMatch(/^https:\/\/encykorea\.aks\.ac\.kr\/Article\/E\d{7}$/);
    }
    expect(new Set(GANJI_EVENTS.map(({ source }) => source)).size).toBe(37);
  });
});

describe("설날", () => {
  /** 한국천문연구원 음양력의 값이다. */
  it.each([
    [1940, 208],
    [1967, 209],
    [1984, 202],
    [1985, 220],
    [1994, 210],
    [2000, 205],
    [2020, 125],
    [2024, 210],
    [2026, 217],
    [2027, 207],
    [2028, 127],
    [2030, 203],
  ])("%i년은 %i", (year, day) => {
    expect(SEOLLAL_DAYS[year - SEOLLAL_FROM]).toBe(day);
  });

  it("1940년부터 2030년까지만 날짜를 말한다", () => {
    expect(SEOLLAL_DAYS).toHaveLength(SEOLLAL_TO - SEOLLAL_FROM + 1);
    for (const year of [1939, 2031]) expect(answerFor(String(year), SEOLLAL_DAYS).note, String(year)).toBe("해 이름은 설날에 바뀌어요");
    expect(answerFor("1940", SEOLLAL_DAYS).note).toBe("설날인 2월 8일부터예요. 그 전은 기묘년");
    expect(answerFor("2030", SEOLLAL_DAYS).note).toBe("설날인 2월 3일부터예요. 그 전은 기유년");
  });
});

describe("넣은 글자", () => {
  it("숫자 네 자리까지만 남긴다", () => {
    expect(["1592", "15920", "서기 525년", "", "-4"].map(yearDigits)).toEqual(["1592", "1592", "525", "", "4"]);
  });

  it("비었거나 0 이면 앞의 답을 남기지 않는다", () => {
    expect(answerFor("", SEOLLAL_DAYS)).toEqual({ index: null, note: "해를 넣어 주세요", spoken: "해를 넣어 주세요" });
    for (const zero of ["0", "0000"]) expect(answerFor(zero, SEOLLAL_DAYS), zero).toMatchObject({ index: null, note: "1부터 9999까지 넣어 주세요" });
  });
});
