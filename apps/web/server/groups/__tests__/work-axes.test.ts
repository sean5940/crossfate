import { readFileSync } from "node:fs";

import { AXES } from "@crossfate/axes";
import { MATCH_AXES } from "@crossfate/match";
import { describe, expect, it } from "vitest";

import { ROMANCE_AXIS_LABELS_KO, WORK_AXES } from "../work-axes";

const WORK_LABELS = WORK_AXES.map((axis) => axis.label);

// 화면에 보이는 연애 6축 제목이다. 기계 이름(MATCH_AXES 의 label)과 따로 적혀 있어 파일에서 읽는다.
const matchJson = JSON.parse(
  readFileSync(new URL("../../../../../packages/narrate/src/locales/ko/match.json", import.meta.url), "utf8"),
) as { titles: Record<string, string> };

describe("일하는 방식 축의 소축 묶음", () => {
  it("묶인 소축 id 가 모두 기존 소축 열아홉 개 안에 있다", () => {
    const known = new Set(AXES.map((axis) => axis.id));
    const unknown = WORK_AXES.flatMap((axis) => axis.subAxes).filter((id) => !known.has(id as never));

    expect(known.size).toBe(19);
    expect(unknown).toEqual([]);
  });

  it("같은 소축이 두 축에 함께 묶이지 않는다", () => {
    const all = WORK_AXES.flatMap((axis) => axis.subAxes);
    const repeated = all.filter((id, index) => all.indexOf(id) !== index);

    expect(repeated).toEqual([]);
  });

  it("소축이 하나도 묶이지 않은 축이 없다", () => {
    const empty = WORK_AXES.filter((axis) => axis.subAxes.length === 0).map((axis) => axis.id);

    expect(empty).toEqual([]);
  });
});

describe("일하는 방식 축 이름", () => {
  it("연애 6축의 기계 이름 여섯과 겹치지 않는다", () => {
    expect(ROMANCE_AXIS_LABELS_KO).toEqual(MATCH_AXES.map((axis) => axis.label));
    expect(ROMANCE_AXIS_LABELS_KO).toHaveLength(6);
    expect(WORK_LABELS.filter((label) => ROMANCE_AXIS_LABELS_KO.includes(label))).toEqual([]);
  });

  it("화면에 보이는 연애 6축 제목 여섯과 겹치지 않는다", () => {
    const titles = Object.values(matchJson.titles);

    expect(titles).toHaveLength(6);
    expect(WORK_LABELS.filter((label) => titles.includes(label))).toEqual([]);
  });
});
