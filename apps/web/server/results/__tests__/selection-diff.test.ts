/**
 * 결과 문장 골든 두 판의 차이를 문장 글 칸과 그 밖 칸으로 나누는 견줌을 본다 (TASK-4 V3).
 * 커밋된 골든 대신 손으로 만든 작은 스냅숏을 쓴다. 실제 골든 견줌은 인수 시험 TC-epic-20261104-033 이 본다.
 */
import { describe, expect, it } from "vitest";

import { diffSelectionSnapshots } from "../selection-snapshot";

function snapshotsOf(texts: readonly string[], type32 = "lead-flow-open-wide-early") {
  return {
    t01: {
      ko: {
        type32,
        scores: { A1: 60 },
        crossVerdicts: ["agree"],
        sections: [{ sectionId: "domain_b", sources: [{ kind: "domain" }], texts: [...texts] }],
      },
    },
  };
}

describe("골든 차이 견줌", () => {
  it("구획 문장 글 하나만 바뀌면 그 문장 경로로 text 차이 하나를 낸다", () => {
    const diffs = diffSelectionSnapshots(snapshotsOf(["버는 달이 있어요.", "모아 두는 편이에요."]), snapshotsOf(["버는 달이 있어요.", "아껴 쓰는 편이에요."]));

    expect(diffs).toEqual([
      { path: "t01.ko.sections[0].texts[1]", field: "text", before: "모아 두는 편이에요.", after: "아껴 쓰는 편이에요." },
    ]);
  });

  it("유형 키가 바뀌면 문장 글이 같아도 other 차이 하나를 낸다", () => {
    const diffs = diffSelectionSnapshots(snapshotsOf(["버는 달이 있어요."]), snapshotsOf(["버는 달이 있어요."], "lead-flow-open-wide-late"));

    expect(diffs.map((diff) => [diff.path, diff.field])).toEqual([["t01.ko.type32", "other"]]);
  });

  it("구획의 문장 수가 달라지면 문장 글 차이가 아니라 그 배열 경로의 other 차이 하나다", () => {
    const diffs = diffSelectionSnapshots(snapshotsOf(["버는 달이 있어요."]), snapshotsOf(["버는 달이 있어요.", "모아 두는 편이에요."]));

    expect(diffs.map((diff) => [diff.path, diff.field])).toEqual([["t01.ko.sections[0].texts", "other"]]);
  });

  it("골든 파일 통째를 넘기면 머리 칸 baseCommit 차이는 빼고 문장 글 차이만 낸다", () => {
    const before = { baseCommit: "aaa", referenceTime: "2026-09-06T03:00:00.000Z", snapshots: snapshotsOf(["모아 두는 편이에요."]) };
    const after = { baseCommit: "bbb", referenceTime: "2026-09-06T03:00:00.000Z", snapshots: snapshotsOf(["아껴 쓰는 편이에요."]) };

    const diffs = diffSelectionSnapshots(before, after);

    expect(diffs.map((diff) => [diff.path, diff.field])).toEqual([["snapshots.t01.ko.sections[0].texts[0]", "text"]]);
  });
});
