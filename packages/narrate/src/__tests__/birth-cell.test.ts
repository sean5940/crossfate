import { allBirthCells } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import {
  BIRTH_CELL_FORBIDDEN_WORDS,
  CELL_BASIS_TEXT,
  CELL_BRIDGES,
  CELL_IPCHUN_TEXT,
  DATE_PROFILES,
  DDI_PROFILES,
  birthCellText,
  birthCellView,
  longestCommonRun,
} from "../birth-cell";
import { M01 } from "../birth-cell/date-profiles/m01";
import { M02 } from "../birth-cell/date-profiles/m02";
import { M03 } from "../birth-cell/date-profiles/m03";
import { M04 } from "../birth-cell/date-profiles/m04";
import { M05 } from "../birth-cell/date-profiles/m05";
import { M06 } from "../birth-cell/date-profiles/m06";
import { M07 } from "../birth-cell/date-profiles/m07";
import { M08 } from "../birth-cell/date-profiles/m08";
import { M09 } from "../birth-cell/date-profiles/m09";
import { M10 } from "../birth-cell/date-profiles/m10";
import { M11 } from "../birth-cell/date-profiles/m11";
import { M12 } from "../birth-cell/date-profiles/m12";
import type { DateProfile, DdiProfile } from "../birth-cell";

vi.setConfig({ testTimeout: 120_000 });

type Material = {
  dates: readonly DateProfile[];
  ddis: readonly DdiProfile[];
  bridges: readonly (readonly string[])[];
};

const MATERIAL: Material = { dates: DATE_PROFILES, ddis: DDI_PROFILES, bridges: CELL_BRIDGES };

const charCount = (text: string) => Array.from(text).length;

/** 날짜 문장 둘이 이 글자 수만큼 이어서 같으면 겹친 것으로 본다. */
const OVERLAP_CHARS = 20;

/** 결과 겉면 문구에서 걷어낸 표현이다. 칸 글도 결과 겉면에 보인다. */
const RETIRED_EXPRESSIONS = [
  "뜻입니다", "로 봅니다", "형태예요", "형태입니다", "타고났습니다", "유일한", "드문 유형", "이 유형",
  "최대의 적", "관건", "커리어", "번아웃", "능력치", "협상력", "다만", "체계", "갈림", "일치", "축 가운데",
];
const COMMA_AFTER_CONNECTIVE = /(다가|는데|지만|면서|어서|아서|니까|고), /;

function duplicates(texts: readonly string[], where: string): string[] {
  return texts.filter((text, i) => texts.indexOf(text) !== i).map((text) => `${where} 중복: ${text}`);
}

/** 20자 조각마다 처음 나온 날짜를 적어 두고 다른 날짜에 또 나오면 겹친 것으로 센다. */
function overlaps(sentences: readonly string[]): string[] {
  const firstSeen = new Map<string, number>();
  const pairs = new Set<string>();
  sentences.forEach((sentence, i) => {
    const chars = Array.from(sentence);
    for (let start = 0; start + OVERLAP_CHARS <= chars.length; start += 1) {
      const piece = chars.slice(start, start + OVERLAP_CHARS).join("");
      const first = firstSeen.get(piece);
      if (first === undefined) firstSeen.set(piece, i);
      else if (first !== i) pairs.add(`날짜 문장 겹침: ${first}·${i}`);
    }
  });
  return [...pairs];
}

/** 글 자료가 어긴 규칙을 모두 낸다. 어긴 것이 없으면 빈 목록이다. */
function problemsOf({ dates, ddis, bridges }: Material): string[] {
  const out: string[] = [];
  const need = (ok: boolean, message: string) => {
    if (!ok) out.push(message);
  };

  need(dates.length === 366, `날짜 자료 ${dates.length}개`);
  need(ddis.length === 12, `띠 자료 ${ddis.length}개`);
  need(bridges.length === 12 && bridges.every((row) => row.length === 12), "잇는 문장이 12 × 12 가 아니다");

  dates.forEach(({ prefix, sentence }, i) => {
    need(prefix !== "" && charCount(prefix) <= 12, `앞말 길이 ${charCount(prefix)}: ${i} ${prefix}`);
    need(charCount(sentence) >= 60, `날짜 문장 길이 ${charCount(sentence)}: ${i} ${sentence}`);
  });
  ddis.forEach(({ suffix, sentence }, i) => {
    need(suffix !== "" && charCount(suffix) <= 6 && !/\s/.test(suffix), `뒷말 길이나 공백: ${i} ${suffix}`);
    need(charCount(sentence) >= 40, `띠 문장 길이 ${charCount(sentence)}: ${i} ${sentence}`);
  });
  bridges.flat().forEach((bridge, i) => {
    need(charCount(bridge) >= 25, `잇는 문장 길이 ${charCount(bridge)}: ${i} ${bridge}`);
  });

  const sentences = dates.map(({ sentence }) => sentence);
  out.push(
    ...duplicates(dates.map(({ prefix }) => prefix), "앞말"),
    ...duplicates(ddis.map(({ suffix }) => suffix), "뒷말"),
    ...duplicates([...sentences, ...ddis.map(({ sentence }) => sentence), ...bridges.flat()], "문장"),
    ...overlaps(sentences),
  );

  const names = [...dates.map(({ prefix }) => prefix), ...ddis.map(({ suffix }) => suffix)];
  const texts = [...sentences, ...ddis.map(({ sentence }) => sentence), ...bridges.flat()];
  for (const text of [...names, ...texts]) {
    for (const word of [...BIRTH_CELL_FORBIDDEN_WORDS, ...RETIRED_EXPRESSIONS]) {
      need(!text.includes(word), `쓰지 않는 말 ${word}: ${text}`);
    }
  }
  for (const text of texts) {
    need(!COMMA_AFTER_CONNECTIVE.test(text), `연결어미 뒤 쉼표: ${text}`);
    need(text.split(/(?<=\.) /).every((sentence) => /[요죠]\.$/.test(sentence)), `해요체로 끝나지 않는다: ${text}`);
  }
  return out;
}

/** 첫 날짜 자료의 문장만 바꾼 자료다. */
const withFirstSentence = (sentence: string): Material => ({
  ...MATERIAL,
  dates: [{ ...DATE_PROFILES[0]!, sentence }, ...DATE_PROFILES.slice(1)],
});

describe("칸 글 자료", () => {
  it("달마다 그달의 날 수만큼 글이 있다", () => {
    expect([M01, M02, M03, M04, M05, M06, M07, M08, M09, M10, M11, M12].map((month) => month.length)).toEqual([
      31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31,
    ]);
  });

  it("길이·중복·겹침·금지 낱말·문체 규칙을 모두 지킨다", () => {
    expect(problemsOf(MATERIAL)).toEqual([]);
  });

  it("일부러 규칙을 어긴 자료는 같은 검사에 걸린다", () => {
    const [first, second] = [DATE_PROFILES[0]!.sentence, DATE_PROFILES[1]!.sentence];
    expect(problemsOf(withFirstSentence(second)).join("\n")).toMatch(/문장 중복[\s\S]*날짜 문장 겹침: 0·1/);

    const run = (length: number) => Array.from(second).slice(0, length).join("");
    expect(problemsOf(withFirstSentence(`${run(20)}#${first}`))).toContain("날짜 문장 겹침: 0·1");
    expect(problemsOf(withFirstSentence(`${run(19)}#${first}`))).toEqual([]);

    expect(problemsOf(withFirstSentence("짧아요.")).join()).toContain("날짜 문장 길이 4");
    expect(problemsOf(withFirstSentence(`입춘에 ${first}`)).join()).toContain("쓰지 않는 말 입춘");
    expect(problemsOf(withFirstSentence(`밥을 먹고, ${first}`)).join()).toContain("연결어미 뒤 쉼표");
    expect(problemsOf(withFirstSentence(`${first} 그렇습니다.`)).join()).toContain("해요체로 끝나지 않는다");
  });
});

describe("칸 글 엮기", () => {
  it("4,392칸의 이름과 글이 모두 다르고 길이 범위 안이다", () => {
    const texts = allBirthCells().map((cell) => birthCellText(cell));
    expect(new Set(texts.map(({ name }) => name)).size).toBe(4392);
    expect(new Set(texts.map(({ text }) => text)).size).toBe(4392);
    expect(texts.filter(({ name, text }) => charCount(name) > 20 || charCount(text) < 120)).toEqual([]);
  });

  it("날짜 글, 띠 글, 그달과 띠의 잇는 글을 차례로 잇는다", () => {
    // 3월 1일(60번)에 태어난 용띠(4)다.
    expect(birthCellText({ month: 3, dateIndex: 60, ddiBranch: 4 })).toEqual({
      name: `${M03[0]!.prefix} ${DDI_PROFILES[4]!.suffix}`,
      text: `${M03[0]!.sentence} ${DDI_PROFILES[4]!.sentence} ${CELL_BRIDGES[2]![4]!}`,
    });
  });
});

describe("화면에 그릴 칸", () => {
  it("2월생은 근거 문장 둘, 3월생은 하나를 받는다", () => {
    expect(birthCellView({ date: "2024-02-29" }, "ko")).toMatchObject({
      index: 712,
      basis: [CELL_BASIS_TEXT, CELL_IPCHUN_TEXT],
    });
    expect(birthCellView({ date: "2024-03-01" }, "ko")).toMatchObject({ index: 724, basis: [CELL_BASIS_TEXT] });
  });

  it("입춘 당일은 적은 시각으로 띠를 가른다", () => {
    expect(birthCellView({ date: "2024-02-04", time: "14:00" }, "ko")?.index).toBe(411);
    expect(birthCellView({ date: "2024-02-04", time: "20:00" }, "ko")?.index).toBe(412);
    expect(birthCellView({ date: "2024-02-04" }, "ko")?.index).toBe(412);
  });

  it("글이 없는 언어이거나 날짜를 읽을 수 없으면 null 이다", () => {
    expect(birthCellView({ date: "2024-02-29" }, "ar")).toBeNull();
    expect(birthCellView({ date: "2023-02-29" }, "ko")).toBeNull();
    expect(birthCellView({ date: "" }, "ko")).toBeNull();
    expect(birthCellView({ date: "2024-03-01", time: "25:00" }, "ko")).toBeNull();
  });
});

describe("가장 긴 같은 구간", () => {
  it.each([
    ["", "가나다", 0],
    ["가나다", "라마바", 0],
    ["가나다라", "마나다바", 2],
    ["가가가", "가가", 2],
    ["아침에 걸어요", "아침에 걸어요", 7],
  ])("%j 와 %j 는 %i자다", (a, b, expected) => {
    expect(longestCommonRun(a, b)).toBe(expected);
    expect(longestCommonRun(b, a)).toBe(expected);
  });
});
