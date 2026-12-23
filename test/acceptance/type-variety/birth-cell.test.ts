/**
 * 태어난 날과 띠로 정하는 자기 칸(TC-005·006).
 *
 * 경계 표의 입춘 날짜와 시각대는 한국천문연구원 달력자료(https://astro.kasi.re.kr/life/post/calendardata)와 견줬다.
 * 확인 날짜는 2026-12-23 이다.
 * - 2022-02-04 05:51, 2024-02-04 17:27, 2025-02-03 23:10, 2026-02-04 05:02: 표와 같다.
 * - 2018·2020년: 그 페이지에 자료가 없어 공개 출처 미확인이다.
 *   저장소 절기 표의 2018-02-04 06:28, 2020-02-04 18:03 은 경계 표의 시각대와 같다.
 */

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { CELL_COUNT, SEOUL, birthArgs, loadEngines, loadNarrate, loadReadingAccuracy, loadTypeVariety } from "./support/variety";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 300_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** 생년월일, 시각(`-` 는 없음), 띠 번호(쥐 0 ~ 돼지 11), 날짜 번호, 칸 번호. */
const BOUNDARY_ROWS = [
  ["2000-01-01", "-", 3, 0, 3],
  ["2000-12-31", "-", 4, 365, 4384],
  ["2023-02-28", "-", 3, 58, 699],
  ["2024-02-29", "-", 4, 59, 712],
  ["1996-02-29", "12:00", 0, 59, 708],
  ["2024-03-01", "-", 4, 60, 724],
  // 2018년 입춘 2월 4일 06시대
  ["2018-02-03", "-", 9, 33, 405],
  ["2018-02-04", "05:00", 9, 34, 417],
  ["2018-02-04", "10:00", 10, 34, 418],
  ["2018-02-04", "-", 10, 34, 418],
  ["2018-02-05", "-", 10, 35, 430],
  // 2020년 입춘 2월 4일 18시대
  ["2020-02-03", "-", 11, 33, 407],
  ["2020-02-04", "15:00", 11, 34, 419],
  ["2020-02-04", "21:00", 0, 34, 408],
  ["2020-02-04", "-", 0, 34, 408],
  ["2020-02-05", "-", 0, 35, 420],
  // 2022년 입춘 2월 4일 05시대
  ["2022-02-03", "-", 1, 33, 397],
  ["2022-02-04", "03:00", 1, 34, 409],
  ["2022-02-04", "09:00", 2, 34, 410],
  ["2022-02-04", "-", 2, 34, 410],
  ["2022-02-05", "-", 2, 35, 422],
  // 2024년 입춘 2월 4일 17시대
  ["2024-02-03", "-", 3, 33, 399],
  ["2024-02-04", "14:00", 3, 34, 411],
  ["2024-02-04", "20:00", 4, 34, 412],
  ["2024-02-04", "-", 4, 34, 412],
  ["2024-02-05", "-", 4, 35, 424],
  // 2025년 입춘 2월 3일 23시대
  ["2025-02-02", "-", 4, 32, 388],
  ["2025-02-03", "20:00", 4, 33, 400],
  ["2025-02-03", "23:50", 5, 33, 401],
  ["2025-02-03", "-", 5, 33, 401],
  ["2025-02-04", "-", 5, 34, 413],
  // 2026년 입춘 2월 4일 05시대
  ["2026-02-03", "-", 5, 33, 401],
  ["2026-02-04", "02:00", 5, 34, 413],
  ["2026-02-04", "08:00", 6, 34, 414],
  ["2026-02-04", "-", 6, 34, 414],
  ["2026-02-05", "-", 6, 35, 426],
] as const;

let restoreNetwork: () => void = () => undefined;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

afterAll(() => restoreNetwork());

/** 띠 계산 함수의 입춘 기준 띠 번호. 셈이 실패하면 오류 이름이다. */
async function ddiBranchReader() {
  const { computeDdi } = await loadEngines();
  return ({ birth, time }: ReturnType<typeof birthArgs>): number | string => {
    const result = computeDdi({ birth, ...(time === undefined ? {} : { birthTime: time }), targetYear: birth.year });
    return result.ok ? result.ipchun.ddi.branch : result.error;
  };
}

/**
 * 절기 시각만 읽고 입춘 기준 띠를 시험 안에서 센다. 시각이 없으면 입춘 당일도 새 해다.
 * 띠 계산 함수가 받지 않는 1940년 설 앞의 출생까지 덮는다.
 */
async function ownDdiBranchReader() {
  const { jieEntry } = await loadEngines();
  return ({ birth: { year, month, day }, time }: ReturnType<typeof birthArgs>): number => {
    const ipchun = new Date(jieEntry(year, "ipchun").at.getTime() + 540 * 60_000);
    const started =
      time === undefined
        ? Date.UTC(year, month - 1, day) >= Date.UTC(year, ipchun.getUTCMonth(), ipchun.getUTCDate())
        : Date.UTC(year, month - 1, day, time.hour, time.minute) >= ipchun.getTime();
    return ((started ? year : year - 1) - 4) % 12;
  };
}

describe("자기 칸", () => {
  it("TC-type-variety-005 경계 표의 행마다 자기 칸이 표와 같고 띠가 입춘 기준 띠 계산과 같다", async () => {
    const { birthCellOf, ipchunDdiOf } = await loadEngines();
    const ddiBranchOf = await ddiBranchReader();
    expect(BOUNDARY_ROWS, "경계 표의 행 수").toHaveLength(36);

    const rows = BOUNDARY_ROWS.map(([date, clock, ddi, dateIndex, index]) => ({
      at: `${date} ${clock}`,
      args: birthArgs({ date, ...(clock === "-" ? {} : { time: clock }) }),
      ddi,
      dateIndex,
      index,
    }));
    expect(rows.map(({ at, args }) => `${at} ${ddiBranchOf(args)}`), "띠 계산의 띠").toEqual(rows.map(({ at, ddi }) => `${at} ${ddi}`));
    expect.soft(
      rows.map(({ at, args }) => `${at} ${ipchunDdiOf(args.birth, args.time)?.branch ?? "null"}`),
      "입춘 기준 띠",
    ).toEqual(rows.map(({ at, ddi }) => `${at} ${ddi}`));
    expect.soft(
      rows.map(({ at, args }) => ({ at, cell: birthCellOf(args.birth, args.time) })),
      "자기 칸",
    ).toEqual(
      rows.map(({ at, args, ddi, dateIndex, index }) => ({
        at,
        cell: { month: args.birth.month, day: args.birth.day, dateIndex, ddiBranch: ddi, index },
      })),
    );

    const { birthCellText, birthCellView } = await loadNarrate();
    expect.soft(
      BOUNDARY_ROWS.map(([date, clock]) => {
        const view = birthCellView({ date, ...(clock === "-" ? {} : { time: clock }), gender: "female", ...SEOUL }, "ko");
        return { at: `${date} ${clock}`, index: view?.index, name: view?.name, text: view?.text };
      }),
      "화면에 낼 칸",
    ).toEqual(
      rows.map(({ at, args, ddi, dateIndex, index }) => ({
        at,
        index,
        ...birthCellText({ month: args.birth.month, dateIndex, ddiBranch: ddi }),
      })),
    );
  });

  it("TC-type-variety-006 같은 입력을 두 번 부르면 같은 칸이고 유형 키가 자기 칸 계산과 따로 정해진다", async () => {
    const { birthCellOf, ipchunDdiOf } = await loadEngines();
    const ddiBranchOf = await ddiBranchReader();
    const ownDdiBranchOf = await ownDdiBranchReader();
    const { birthCellText, birthCellView } = await loadNarrate();
    const { findAxesImportsOfBirthCell, typeKeyFromResult, typeKeyWithoutBirthCell } = await loadTypeVariety();
    const samples = (await loadReadingAccuracy()).auditSample();
    expect(samples, "점검 표본 수").toHaveLength(1200);

    const noCell: string[] = [];
    const unstable: string[] = [];
    const wrongIndex: string[] = [];
    const wrongDdi: string[] = [];
    const wrongReference: string[] = [];
    const wrongView: string[] = [];
    const wrongType: string[] = [];
    for (const { id, input } of samples) {
      const args = birthArgs(input);
      const [first, second] = [birthCellOf(args.birth, args.time), birthCellOf(args.birth, args.time)];
      if (JSON.stringify(first) !== JSON.stringify(second)) unstable.push(id);
      if (first === null) noCell.push(id);
      else if (first.index !== first.dateIndex * 12 + first.ddiBranch || !(first.index >= 0 && first.index < CELL_COUNT)) wrongIndex.push(id);

      const view = birthCellView(input, "ko");
      const text = first === null ? null : birthCellText(first);
      if (view === null || text === null || view.index !== first?.index || view.name !== text.name || view.text !== text.text) wrongView.push(id);

      const [actual, own] = [ipchunDdiOf(args.birth, args.time)?.branch ?? null, ownDdiBranchOf(args)];
      if (actual !== own) wrongDdi.push(`${id}: ${actual}, 시험 셈 ${own}`);
      // 띠 계산은 음력 1940년(설 1940-02-08)부터 받는다. 그 앞은 시험 셈으로만 견준다.
      const reference = ddiBranchOf(args);
      const expected = input.date < "1940-02-08" ? "year_out_of_range" : own;
      if (reference !== expected) wrongReference.push(`${id}: 띠 계산 ${reference}, 기대 ${expected}`);

      const [shown, judged] = [await typeKeyFromResult(input), typeKeyWithoutBirthCell(input)];
      if (shown !== judged) wrongType.push(`${id}: 결과 ${shown}, 판정 ${judged}`);
    }
    expect(wrongReference, "띠 계산이 시험 셈과 다른 표본").toEqual([]);
    expect.soft(noCell.length, "칸이 없는 표본 수").toBe(0);
    expect.soft(unstable, "두 번 불러 다른 표본").toEqual([]);
    expect.soft(wrongIndex, "칸 번호가 날짜와 띠에 안 맞는 표본").toEqual([]);
    expect.soft(wrongView.length, `화면에 낼 칸이 자기 칸과 다른 표본 수. 예: ${wrongView[0] ?? "없음"}`).toBe(0);
    expect.soft(wrongDdi.length,`띠가 다른 표본 수. 예: ${wrongDdi[0] ?? "없음"}`).toBe(0);
    expect.soft(wrongType, "결과와 판정의 유형 키가 다른 표본").toEqual([]);

    expect(await findAxesImportsOfBirthCell(REPO_ROOT), "도움 함수가 찾은 import").toEqual([]);
    const axesDir = path.join(REPO_ROOT, "packages/axes/src");
    const files = readdirSync(axesDir, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".ts"));
    expect(files.length, "훑은 축 파일 수").toBeGreaterThan(0);
    const importing = files.filter((file) => /["'`][^"'`\n]*birth-cell["'`]|\bbirthCellOf\b/.test(readFileSync(path.join(axesDir, file), "utf8")));
    expect(importing, "직접 훑어 찾은 축 파일").toEqual([]);
  });
});
