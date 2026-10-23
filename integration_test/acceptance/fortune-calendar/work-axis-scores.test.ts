// @vitest-environment node
/**
 * TC-fortune-calendar-032: 그룹 궁합은 연애 6축이 아닌 일하는 방식 축 점수다.
 * 순수 함수만 부른다(Key·문구 상수를 쓰지 않아 먼저 대조하는 단언이 없다).
 * 기대값 75·45·100·91(종합 78)은 그룹 픽스처 B(55·90·60·41)와 A(80·35·60·50)에서 `100 - |차이|` 를 손으로 계산한 값이다
 * (support/groups.ts `GROUP_AXIS_EXPECTED`, support-groups.test.ts 가 입력 표와 대조한다). 구현 함수는 기대값 쪽에 두지 않는다.
 */

import { expect, it } from "vitest";

import {
  MissingSubAxisError,
  ROMANCE_AXIS_LABELS_KO,
  WORK_AXES,
  overallWorkScore,
  workAxisScores,
  workAxisValue,
} from "@/server/groups/work-axes";
import type { WorkAxisDef } from "@/server/groups/work-axes";

import { GROUP_RESULTS, subAxisValuesOf } from "./support/groups";
import { settle } from "./support/observe";

const viewer = subAxisValuesOf(GROUP_RESULTS.B.axes);
const peer = subAxisValuesOf(GROUP_RESULTS.A.axes);

it("TC-fortune-calendar-032 그룹 궁합은 연애 6축이 아닌 일하는 방식 축 점수다", async () => {
  // 축 이름은 일하는 방식 넷이고 연애 6축 이름과 겹치지 않는다.
  expect(WORK_AXES.map((axis) => axis.id), "축 id 차례").toEqual(["pace", "structure", "communication", "decision"]);
  expect(WORK_AXES.map((axis) => axis.label), "축 이름 차례").toEqual(["일의 속도", "계획과 즉흥", "말하는 방식", "정하는 방식"]);
  expect(ROMANCE_AXIS_LABELS_KO, "연애 6축 이름 수").toHaveLength(6);
  for (const axis of WORK_AXES) expect(ROMANCE_AXIS_LABELS_KO, `${axis.label} 은 연애 6축 이름이 아님`).not.toContain(axis.label);
  const bound = WORK_AXES.flatMap((axis) => axis.subAxes);
  expect(new Set(bound).size, "축 사이에 겹치는 소축 id 없음").toBe(bound.length);

  // B 가 A 를 보면 75·45·100·91 이고 종합은 78 이다. 순서와 이름이 사전 순서를 따른다.
  const scores = workAxisScores(viewer, peer);
  expect(scores.map((score) => score.id), "점수의 축 id").toEqual(["pace", "structure", "communication", "decision"]);
  expect(scores.map((score) => score.label), "점수의 축 이름").toEqual(["일의 속도", "계획과 즉흥", "말하는 방식", "정하는 방식"]);
  expect(scores.map((score) => score.score), "축 점수").toEqual([75, 45, 100, 91]);
  expect(overallWorkScore(scores), "종합 점수").toBe(78);

  // 묶인 소축 평균은 반올림한다: (80, 81) 은 81, (10, 10, 11) 은 10 이다.
  const two: WorkAxisDef = { id: "pace", label: "시험 축 둘", subAxes: ["t1", "t2"] };
  const three: WorkAxisDef = { id: "pace", label: "시험 축 셋", subAxes: ["t1", "t2", "t3"] };
  expect(workAxisValue({ t1: 80, t2: 81 }, two), "소축 둘 (80, 81) 의 축 값").toBe(81);
  expect(workAxisValue({ t1: 10, t2: 10, t3: 11 }, three), "소축 셋 (10, 10, 11) 의 축 값").toBe(10);

  // 묶인 소축 하나가 빠지면 어느 소축인지 밝혀 던진다.
  const first = WORK_AXES[0];
  const missingId = first?.subAxes[0] ?? "";
  const { [missingId]: _removed, ...withoutOne } = viewer;
  const missing = await settle(() => workAxisValue(withoutOne, first as WorkAxisDef));
  expect(missing.ok, "소축을 뺀 값은 던짐").toBe(false);
  const thrown = missing.ok ? null : missing.thrown;
  expect(thrown, "던진 오류 종류").toBeInstanceOf(MissingSubAxisError);
  expect((thrown as MissingSubAxisError | null)?.subAxis, "던진 오류가 밝힌 소축").toBe(missingId);

  // 보는 사람과 동료를 바꿔도 점수가 같다.
  expect(workAxisScores(peer, viewer).map((score) => score.score), "A 가 B 를 볼 때 축 점수").toEqual([75, 45, 100, 91]);
});
