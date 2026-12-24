/** 자기 칸의 이름과 글(TC-007·009·010). */

import type { BirthInput } from "@crossfate/engines";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  BASIS_SENTENCE,
  CELL_COUNT,
  FORBIDDEN_WORDS,
  IPCHUN_SENTENCE,
  SEOUL,
  charCount,
  loadEngines,
  loadNarrate,
  loadReadingAccuracy,
  loadTypeVariety,
} from "./support/variety";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const HANGUL = /[가-힣]/;

let restoreNetwork: () => void = () => undefined;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

afterAll(() => restoreNetwork());

/** 두 글에 함께 나오는 가장 긴 연속 구간의 글자 수. 구현 함수와 따로 짠 동적 계획법이다. */
function ownCommonRun(a: readonly string[], b: readonly string[]): number {
  let longest = 0;
  let previous = new Uint16Array(b.length + 1);
  for (const char of a) {
    const current = new Uint16Array(b.length + 1);
    for (let j = 0; j < b.length; j += 1) {
      if (char !== b[j]) continue;
      const run = previous[j]! + 1;
      current[j + 1] = run;
      if (run > longest) longest = run;
    }
    previous = current;
  }
  return longest;
}

async function cellTexts() {
  const { allBirthCells } = await loadEngines();
  const { birthCellText } = await loadNarrate();
  return allBirthCells().map((cell) => ({ cell, ...birthCellText(cell) }));
}

describe("자기 칸 글", () => {
  it("TC-type-variety-007 4,392칸을 모두 돌면 이름과 핵심 글이 모두 다르고 날짜 문장끼리 20자 넘게 겹치지 않는다", async () => {
    const { BIRTH_CELL_COUNT, UNREACHABLE_BIRTH_CELLS } = await loadEngines();
    const { CELL_BRIDGES, DATE_PROFILES, DDI_PROFILES, longestCommonRun } = await loadNarrate();
    const cells = await cellTexts();
    const indexesOf = (wrong: (entry: (typeof cells)[number]) => boolean) => cells.filter(wrong).map(({ cell }) => cell.index);

    expect.soft(BIRTH_CELL_COUNT, "칸 수 상수").toBe(CELL_COUNT);
    expect.soft(cells.length, "칸 수").toBe(CELL_COUNT);
    expect.soft(cells.filter(({ cell }, i) => cell.index !== i).length, "번호 차례가 어긋난 칸 수").toBe(0);
    const unreachable = [709, 710, 711, 713, 714, 715, 717, 718, 719];
    expect.soft(UNREACHABLE_BIRTH_CELLS, "아무도 들지 않는 칸").toEqual(unreachable);
    expect.soft(
      unreachable.filter((index) => !cells[index]?.name || !cells[index]?.text),
      "이름이나 글이 없는 빈 칸",
    ).toEqual([]);
    expect.soft(indexesOf(({ name }) => charCount(name) < 1 || charCount(name) > 20), "이름이 1~20자가 아닌 칸").toEqual([]);
    expect.soft(indexesOf(({ text }) => charCount(text) < 120), "글이 120자보다 짧은 칸").toEqual([]);
    expect.soft(indexesOf(({ name, text }) => !HANGUL.test(name) || !HANGUL.test(text)), "한글이 없는 칸").toEqual([]);
    expect.soft(new Set(cells.map(({ name }) => name)).size, "서로 다른 이름 수").toBe(CELL_COUNT);
    expect.soft(new Set(cells.map(({ text }) => text)).size, "서로 다른 글 수").toBe(CELL_COUNT);

    const sentences = DATE_PROFILES.map(({ sentence }) => sentence);
    expect.soft(sentences.length, "날짜 자료 수").toBe(366);
    expect.soft(new Set(sentences).size, "서로 다른 날짜 문장 수").toBe(366);
    expect.soft(DDI_PROFILES.length, "띠 자료 수").toBe(12);
    expect.soft(new Set(DDI_PROFILES.map(({ sentence }) => sentence)).size, "서로 다른 띠 문장 수").toBe(12);

    const chars = sentences.map((sentence) => Array.from(sentence));
    let pairs = 0;
    let longest = { run: 0, pair: "없음" };
    const tooLong: string[] = [];
    const differentRuns: string[] = [];
    for (let i = 0; i < chars.length; i += 1) {
      for (let j = i + 1; j < chars.length; j += 1) {
        const run = ownCommonRun(chars[i]!, chars[j]!);
        if (run > longest.run) longest = { run, pair: `${i}·${j}` };
        if (run > 19) tooLong.push(`${i}·${j}: ${run}자`);
        if (pairs < 200 && longestCommonRun(sentences[i]!, sentences[j]!) !== run) differentRuns.push(`${i}·${j}`);
        pairs += 1;
      }
    }
    console.info(`날짜 문장이 가장 길게 겹친 구간: ${longest.run}자, 날짜 번호 ${longest.pair}`);
    expect.soft(pairs, "견준 날짜 문장 쌍 수").toBe(66_795);
    expect.soft(tooLong, "20자 넘게 겹친 날짜 문장").toEqual([]);
    expect.soft(differentRuns, "구현 함수와 시험 셈이 다른 쌍").toEqual([]);

    const bridgesByDate = new Map<number, Set<string>>();
    const noBridge: number[] = [];
    for (const { cell, text } of cells) {
      const bridge = CELL_BRIDGES[cell.month - 1]?.[cell.ddiBranch];
      if (!bridge || !text.includes(bridge)) {
        noBridge.push(cell.index);
        continue;
      }
      bridgesByDate.set(cell.dateIndex, (bridgesByDate.get(cell.dateIndex) ?? new Set()).add(bridge));
    }
    expect.soft(noBridge, "잇는 문장이 글에 없는 칸").toEqual([]);
    // 이름은 「앞말 뒷말」, 글은 「날짜 문장 띠 문장 잇는 문장」 이다(ADR-0079 2.4).
    const misassembled = indexesOf(({ cell, name, text }) => {
      const [date, ddi] = [DATE_PROFILES[cell.dateIndex], DDI_PROFILES[cell.ddiBranch]];
      const bridge = CELL_BRIDGES[cell.month - 1]?.[cell.ddiBranch];
      return name !== `${date?.prefix} ${ddi?.suffix}` || text !== `${date?.sentence} ${ddi?.sentence} ${bridge}`;
    });
    expect.soft(misassembled.length, `자료를 엮은 꼴과 다른 칸 수. 예: ${misassembled[0] ?? "없음"}`).toBe(0);
    expect.soft([...bridgesByDate.values()].filter(({ size }) => size === 12).length, "잇는 문장 열둘이 모두 다른 날짜 수").toBe(366);
  });

  it("TC-type-variety-009 모든 날짜 두 해의 출력에 기준 문장이 있고 1·2월생에게만 입춘 문장이 있다", async () => {
    const { CELL_BASIS_TEXT, CELL_IPCHUN_TEXT, birthCellView } = await loadNarrate();
    const { birthCellOutput } = await loadTypeVariety();
    expect(CELL_BASIS_TEXT, "기준 문장 상수").toBe(BASIS_SENTENCE);
    expect(CELL_IPCHUN_TEXT, "입춘 문장 상수").toBe(IPCHUN_SENTENCE);

    const inputs = [2000, 2024].flatMap((year) =>
      Array.from({ length: 366 }, (_, day): BirthInput => ({
        date: new Date(Date.UTC(year, 0, 1 + day)).toISOString().slice(0, 10),
        gender: "female",
        ...SEOUL,
      })),
    );
    const early = inputs.filter(({ date }) => ["01", "02"].includes(date.slice(5, 7)));
    expect([inputs.length, early.length], "입력 수와 1·2월 입력 수").toEqual([732, 120]);

    const missing: string[] = [];
    const wrongIpchun: string[] = [];
    const noEnglish: string[] = [];
    for (const input of inputs) {
      const view = birthCellOutput(input);
      if (view === null || !view.basis.includes(BASIS_SENTENCE)) missing.push(input.date);
      const right = early.includes(input)
        ? view?.basis.includes(IPCHUN_SENTENCE) === true
        : ![...(view?.basis ?? []), view?.name, view?.text].some((text) => text?.includes("입춘"));
      if (!right) wrongIpchun.push(input.date);
      // 영어 글은 feat/type-cell-names 부터 있다. 한국어 근거 문장이 영어 화면에 섞이지 않는지도 본다.
      const english = birthCellView(input, "en");
      if (english === null || english.basis.length !== view?.basis.length || english.basis.some((text) => HANGUL.test(text))) noEnglish.push(input.date);
    }
    expect.soft(missing.length, `기준 문장이 없는 출력 수. 예: ${missing[0] ?? "없음"}`).toBe(0);
    expect.soft(wrongIpchun.length, `입춘 문장이 어긋난 출력 수. 예: ${wrongIpchun[0] ?? "없음"}`).toBe(0);
    expect.soft(noEnglish, "영어 칸이 없거나 근거 문장이 어긋난 날짜").toEqual([]);
  });

  it("TC-type-variety-010 4,392칸의 이름과 핵심 글에 체계 이름과 교차 판정 낱말이 0건이다", async () => {
    const { BIRTH_CELL_FORBIDDEN_WORDS } = await loadNarrate();
    expect(FORBIDDEN_WORDS.filter((word) => !BIRTH_CELL_FORBIDDEN_WORDS.includes(word)), "금지 목록에 없는 낱말").toEqual([]);

    const cells = await cellTexts();
    const seen = cells.filter(({ name, text }) => name !== "" && text !== "");
    const found = seen.flatMap(({ cell, name, text }) =>
      FORBIDDEN_WORDS.filter((word) => name.includes(word) || text.includes(word)).map((word) => `${cell.index}: ${word}`),
    );
    expect(found, "금지 낱말이 든 칸").toEqual([]);
    expect(seen.length, "이름과 글을 본 칸 수").toBe(CELL_COUNT);
  });
});
