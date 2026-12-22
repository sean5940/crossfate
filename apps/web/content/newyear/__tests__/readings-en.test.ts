/** 신년 영어 글이 빠짐없고 한글이 섞이지 않았는지 본다. 뜻이 맞는지는 사람이 본다. */
import { TOJEONG_READINGS } from "@crossfate/narrate";
import { describe, expect, it } from "vitest";

import { listNewyearTextsEn, TOJEONG_READINGS_EN } from "@/content/newyear/readings.en";
import { ONE_LINE_SUMMARY_MAX, oneLineSummary } from "@/server/newyear/texts";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const FIRST_SENTENCE = /^.+?[.!?]"?(?= )/;

const entries = Object.entries(TOJEONG_READINGS_EN);

describe("토정비결 영어 글", () => {
  it("한국어 글과 같은 괘 144개를 갖는다", () => {
    expect(entries).toHaveLength(144);
    expect(Object.keys(TOJEONG_READINGS_EN).sort()).toEqual(Object.keys(TOJEONG_READINGS).sort());
  });

  it("달마다 글이 하나씩 있고 첫 문장이 그 달을 말한다", () => {
    const wrong = entries.flatMap(([key, { months }]) =>
      MONTHS.flatMap((name, i) => {
        const first = FIRST_SENTENCE.exec(months[i] ?? "")?.[0] ?? "";
        return months.length === 12 && new RegExp(`\\b${name}\\b`).test(first) ? [] : [`${key}/${name}`];
      }),
    );
    expect(wrong).toEqual([]);
  });

  it("총평 첫 문장이 한 줄 총평 길이 안이라 잘리지 않는다", () => {
    const max = ONE_LINE_SUMMARY_MAX.en;
    const cut = entries.flatMap(([key, { overview }]) => {
      const line = oneLineSummary(overview, max);
      return line.length <= max && !line.endsWith("…") ? [] : [`${key}: ${line}`];
    });
    expect(cut).toEqual([]);
  });

  it("같은 글을 두 괘가 나눠 쓰지 않는다", () => {
    const texts = entries.flatMap(([, { overview, months }]) => [overview, ...months]);
    expect(new Set(texts).size).toBe(texts.length);
  });
});

describe("신년 영어 글 전체", () => {
  it("빈 글이 없고 한글이 한 글자도 없다", () => {
    const texts = listNewyearTextsEn();
    expect(texts.filter((text) => text.trim() === "")).toEqual([]);
    expect(texts.filter((text) => /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/.test(text))).toEqual([]);
  });

  it("줄바꿈과 겹친 빈칸이 없다", () => {
    expect(listNewyearTextsEn().filter((text) => / {2}|\n/.test(text))).toEqual([]);
  });
});
