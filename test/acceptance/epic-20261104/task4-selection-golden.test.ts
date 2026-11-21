// @vitest-environment node
/**
 * TASK-4(결과 문장 고침) 몫 TC-033 이다. 결과 문장을 새 판으로 다시 뽑아도 문장 글 밖 칸(유형 키·축 점수·궁합 판정·출처)은 같아야 한다.
 * `baseline: green` 이다. 바뀌기 전 골든(`selection-base.before.json`)과 이 에픽 판 골든(`selection-base.json`)은 지금 같다.
 * 차이 견줌 `diffSelectionSnapshots` 는 TASK-0a 스텁이라 빈 배열을 낸다. 빈 배열이면 「문장 밖 칸 차이 0건」이 거저 통과하므로
 * 실제 골든을 견주는 시험도 견본 쌍을 먼저 넣어 보고 차이를 잡는지 확인한다. 그래서 지금은 세 시험 모두 스텁 때문에 견본 단언에서
 * 실패하고 TASK-4 가 견줌을 채우면 함께 통과한다. 두 골든의 머리 칸 `baseCommit` 은 견주지 않는다(다시 뽑을 때마다 HEAD 로 바뀐다).
 * 궁합 판정을 보는 기존 단위 시험은 CIC-0001 이 기대값을 바꾸지 않은 채 돌린다. 이 파일은 돌리지 않는다.
 * 골든은 git 을 부르지 않고 커밋된 파일만 읽는다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { readQGolden } from "./__golden__/q-read-golden";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const AFTER_GOLDEN = fileURLToPath(new URL("../../../apps/web/server/results/__fixtures__/selection-base.json", import.meta.url));

type Snapshots = Record<string, Record<string, unknown>>;
interface SnapshotShape {
  type32: string;
  sections: { texts: string[] }[];
}

function diffOf(before: unknown, after: unknown) {
  return import("@/server/results/selection-snapshot").then(({ diffSelectionSnapshots }) => diffSelectionSnapshots(before, after));
}

/** 골든 `snapshots` 의 (결과 아이디 로캘) 쌍 수다. */
function snapshotCount(snapshots: Snapshots): number {
  return Object.values(snapshots).reduce((sum, perLocale) => sum + Object.keys(perLocale).length, 0);
}

/** 문장이 든 구획과 그 구획이 속한 스냅숏을 처음 것으로 고른다. */
function firstWithTexts(snapshots: Snapshots): { snapshot: SnapshotShape; texts: string[] } | null {
  for (const perLocale of Object.values(snapshots)) {
    for (const value of Object.values(perLocale)) {
      const snapshot = value as SnapshotShape;
      const section = snapshot.sections.find((candidate) => candidate.texts.length > 0);
      if (section !== undefined) return { snapshot, texts: section.texts };
    }
  }
  return null;
}

describe("결과 문장 골든", () => {
  it("TC-epic-20261104-033 문장 글 하나만 바뀐 쌍은 text 차이 1건을 낸다", async () => {
    const before = readQGolden("selection-base.before").snapshots;
    const after = structuredClone(before);
    const target = firstWithTexts(after);
    expect(target, "문장이 든 구획").not.toBeNull();
    if (target !== null) target.texts[0] = `${target.texts[0]}(바뀐 문장)`;

    const diffs = await diffOf(before, after);

    expect(diffs.map((diff) => diff.field)).toEqual(["text"]);
  });

  it("TC-epic-20261104-033 유형 키 하나만 바뀐 쌍은 other 차이 1건을 낸다", async () => {
    const before = readQGolden("selection-base.before").snapshots;
    const after = structuredClone(before);
    const target = firstWithTexts(after);
    expect(target, "문장이 든 구획").not.toBeNull();
    if (target !== null) target.snapshot.type32 = `${target.snapshot.type32}-바뀜`;

    const diffs = await diffOf(before, after);

    expect(diffs.map((diff) => diff.field)).toEqual(["other"]);
  });

  it("TC-epic-20261104-033 바뀌기 전 골든과 이 에픽 판 골든은 결과 수와 기준 시각이 같고 문장 밖 칸 차이가 0건이다", async () => {
    const before = readQGolden("selection-base.before");
    const after = JSON.parse(readFileSync(AFTER_GOLDEN, "utf8")) as { referenceTime: string; snapshots: Snapshots };
    expect(Object.keys(before.snapshots), "바뀌기 전 골든의 결과 아이디 수").toHaveLength(39);

    // 견본을 먼저 넣어 본다(테스트 계획 TC-033 동작 줄). 차이를 못 잡는 견줌이면 아래 「차이 0건」이 거저 통과한다.
    const probe = structuredClone(before.snapshots);
    const probeTarget = firstWithTexts(probe);
    expect(probeTarget, "문장이 든 구획").not.toBeNull();
    if (probeTarget !== null) probeTarget.snapshot.type32 = `${probeTarget.snapshot.type32}-바뀜`;
    const probeDiffs = await diffOf(before.snapshots, probe);
    expect(probeDiffs.map((diff) => diff.field), "견본 쌍에서 잡은 차이").toEqual(["other"]);

    const diffs = await diffOf(before.snapshots, after.snapshots);

    expect(snapshotCount(after.snapshots), "결과 수").toBe(snapshotCount(before.snapshots));
    expect(after.referenceTime, "기준 시각").toBe(before.referenceTime);
    expect(diffs.filter((diff) => diff.field === "other").map((diff) => diff.path), "문장 밖 칸 차이의 경로").toEqual([]);
  });
});
