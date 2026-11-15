/**
 * ADR-0033 판정 대조표에서 끌어낸 목록과 시험 도움 모듈을 지킨다.
 * 대조표 열여섯 행이 모두 `unverifiable` 이라 고친 판정은 0개다(고친 판정 0 - 근거 보기에 규칙 출처 없음).
 * 그래서 고친 판정이 있을 때의 도출은 합성 표로 미리 고정한다.
 */
import { JUDGMENT_AUDIT, dependentSystems, fixedSystems } from "@crossfate/narrate";
import type { JudgmentAuditRow } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import {
  DEPENDENT_SYSTEMS,
  FIXED_SYSTEMS,
  FIXED_TRAIT_AXES,
  fieldItemOf,
  fixedTraitAxesOf,
} from "@/server/result-view/fixed-judgments";
import { TRAIT_AXES } from "@/server/result-view/timing-item";

vi.mock("server-only", () => ({}));

function makeRow(over: Partial<JudgmentAuditRow> & { system: string }): JudgmentAuditRow {
  return {
    area: "personality",
    subAxis: null,
    name: "합성 행",
    sourceRef: "",
    sourceRule: "",
    codeRuleBefore: "",
    verdict: "unverifiable",
    inputsFrom: [],
    values: [],
    evidence: [],
    ...over,
  };
}

describe("대조표에서 끌어낸 목록", () => {
  it("FIXED_SYSTEMS 와 DEPENDENT_SYSTEMS 는 대조표에서 함수로 끌어낸 값과 같다", () => {
    expect(FIXED_SYSTEMS).toEqual(fixedSystems(JUDGMENT_AUDIT));
    expect(DEPENDENT_SYSTEMS).toEqual(dependentSystems(JUDGMENT_AUDIT));
  });

  it("기둥 행은 많아야 하나이고 그 행의 system 은 pillars 다", () => {
    const pillarRows = JUDGMENT_AUDIT.filter((row) => row.area === "pillars");
    expect(pillarRows.length).toBeLessThanOrEqual(1);
    expect(pillarRows.every((row) => row.system === "pillars")).toBe(true);
  });

  it("FIXED_TRAIT_AXES 는 TRAIT_AXES 의 부분집합이고 E2 와 E3 가 없다", () => {
    expect(FIXED_TRAIT_AXES.filter((axis) => !TRAIT_AXES.includes(axis))).toEqual([]);
    expect(FIXED_TRAIT_AXES).not.toContain("E2");
    expect(FIXED_TRAIT_AXES).not.toContain("E3");
  });
});

describe("고친 성격 축 도출(합성 표)", () => {
  it("소축 A2 가 mismatch 이고 영역 A 가 그 소축을 읽으면 A2 와 type 을 TRAIT_AXES 순서로 낸다", () => {
    const audit = [
      makeRow({ system: "axis:A2", subAxis: "A2", verdict: "mismatch" }),
      makeRow({ system: "axis:A1", subAxis: "A1" }),
      makeRow({ system: "domain:A", inputsFrom: ["axis:A1", "axis:A2"] }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual(["A2", "type"]);
  });

  it("영역 A 만 mismatch 이면 type 하나를 낸다", () => {
    const audit = [
      makeRow({ system: "axis:A1", subAxis: "A1" }),
      makeRow({ system: "domain:A", verdict: "mismatch", inputsFrom: ["axis:A1"] }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual(["type"]);
  });

  it("기둥 행과 재물 행이 mismatch 여도 성격 축은 비어 있다", () => {
    const audit = [
      makeRow({ system: "pillars", area: "pillars", verdict: "mismatch" }),
      makeRow({ system: "axis:B1", subAxis: "B1", area: "wealth", verdict: "mismatch" }),
      makeRow({ system: "domain:A", inputsFrom: ["axis:A1"] }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual([]);
  });

  it("E2 와 E3 행이 mismatch 여도 성격 축에 넣지 않는다", () => {
    const audit = [
      makeRow({ system: "axis:E2", subAxis: "E2", verdict: "mismatch" }),
      makeRow({ system: "axis:E3", subAxis: "E3", verdict: "mismatch" }),
    ];
    expect(fixedTraitAxesOf(audit)).toEqual([]);
  });
});

describe("재물·사업 문장 출처의 항목", () => {
  it.each([
    [{ system: "axis", verdict: "B1_positive", slot: 0 }, "wealth"],
    [{ system: "domain", verdict: "D_nuance", slot: 0 }, "business"],
    [{ system: "axis", verdict: "B1_split", slot: 0 }, null],
    [{ system: "domain", verdict: "A_positive", slot: 0 }, null],
    [{ system: "axis_e2", verdict: "early", slot: 0 }, null],
  ] as const)("출처 %j 의 항목은 %s 이다", (source, expected) => {
    expect(fieldItemOf(source)).toBe(expected);
  });
});
