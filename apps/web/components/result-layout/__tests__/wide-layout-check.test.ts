/**
 * 폭 1024 이상 배치 실측 스크립트의 인자 읽기와 판정을 본다.
 * 브라우저 측정은 가짜 playwright 가 정해진 값을 돌려주게 해 판정과 출력 모양만 본다.
 */

import { describe, expect, it } from "vitest";

import { judgeRow } from "@/scripts/qa/wide-layout-check";
import type { WideLayoutRow } from "@/scripts/qa/wide-layout-check";

/** 폭 1280 두 단 결과가 화면 명세 기준을 모두 지킨 값이다. */
const GOOD_SPLIT: WideLayoutRow = {
  kind: "split",
  id: "r-split",
  width: 1280,
  layout: "split",
  headerLeft: 140,
  bodyLeft: 140,
  columnLeft: 640,
  columnRight: 320,
  paidSlotTop: 420,
  fortuneSummaryTop: 420,
  leftGaps: [32, 32],
  scrollWidth: 1280,
  innerWidth: 1280,
  paidSlotInnerChecked: 12,
  paidSlotOverflows: [],
};

function splitRow(change: Partial<WideLayoutRow>): WideLayoutRow {
  return { ...GOOD_SPLIT, ...change };
}

describe("판정", () => {
  it("기준을 모두 지킨 두 단 칸은 어긋남이 없다", () => {
    expect(judgeRow(GOOD_SPLIT)).toEqual([]);
  });

  it.each([
    [141, 0],
    [142, 1],
  ])("본문 왼쪽 끝이 %i 이면 머리줄 140 과의 어긋남이 %i 줄이다", (bodyLeft, count) => {
    expect(judgeRow(splitRow({ bodyLeft }))).toHaveLength(count);
  });

  it.each([
    [641, 319, 0],
    [600, 360, 1],
  ])("폭 1280 두 칸이 %i·%i 이면 어긋남이 %i 줄이다", (columnLeft, columnRight, count) => {
    expect(judgeRow(splitRow({ columnLeft, columnRight }))).toHaveLength(count);
  });

  it("두 칸 폭은 폭 1280 에서만 본다", () => {
    expect(judgeRow(splitRow({ width: 1440, columnLeft: 700, columnRight: 350 }))).toEqual([]);
  });

  it.each([
    [421, 0],
    [422, 1],
  ])("유료 안내 자리 윗끝이 %i 이면 운세 요약 420 과의 어긋남이 %i 줄이다", (paidSlotTop, count) => {
    expect(judgeRow(splitRow({ paidSlotTop }))).toHaveLength(count);
  });

  it("왼쪽 덩어리 간격이 32 가 아닌 곳이 있으면 어긋난다", () => {
    expect(judgeRow(splitRow({ leftGaps: [32, 64] }))).toEqual([expect.stringContaining("64")]);
  });

  it("가로로 넘치면 어긋난다", () => {
    expect(judgeRow(splitRow({ scrollWidth: 1295 }))).toEqual([expect.stringContaining("scrollWidth 1295")]);
  });

  it("폭 1024 에서 유료 안내 자리 안 요소가 넘치면 그 요소마다 어긋난다", () => {
    const row = splitRow({ width: 1024, columnLeft: 621, columnRight: 307, paidSlotOverflows: [{ tag: "button", scrollWidth: 320, clientWidth: 307 }] });
    expect(judgeRow(row)).toEqual([expect.stringContaining("button 의 scrollWidth 320")]);
  });

  it("폭 1024 에서 유료 안내 자리 안에 잰 요소가 없으면 확인하지 않은 것이라 어긋난다", () => {
    expect(judgeRow(splitRow({ width: 1024, paidSlotInnerChecked: 0 }))).toHaveLength(1);
  });

  it("배치 값이 기대 종류와 다르면 어긋난다", () => {
    expect(judgeRow(splitRow({ layout: "single" }))).toEqual([expect.stringContaining("기대 split")]);
  });

  it("한 단 칸은 두 칸 폭·윗끝·간격·자리 안 넘침을 보지 않는다", () => {
    const single: WideLayoutRow = {
      ...GOOD_SPLIT,
      kind: "single",
      layout: "single",
      columnLeft: null,
      columnRight: null,
      paidSlotTop: 900,
      leftGaps: [32, 80],
      paidSlotInnerChecked: 0,
    };
    expect(judgeRow(single)).toEqual([]);
  });

  it("화면이 열리지 않은 칸은 그 까닭 한 줄로 어긋난다", () => {
    expect(judgeRow(splitRow({ httpError: "HTTP 404" }))).toEqual([expect.stringContaining("HTTP 404")]);
  });
});
