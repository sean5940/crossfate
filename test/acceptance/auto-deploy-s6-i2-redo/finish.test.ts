// @vitest-environment node

/**
 * 끝맺음(`finishRelease`) 인수 테스트(TC-auto-deploy-s6-i2-redo-010, oracle: integration).
 * 시험 세계의 수집기·시계와 정한 병합 목록을 돌려주는 `git` 대역으로 끝맺음을 다섯 꼴로 부른다.
 * 기록은 ADR-0043 6절 칸을 모두 채워 글자로 적는다. 머리 단언은 시험 세계만 쓴다.
 */

import { describe, expect, it } from "vitest";

import { finishRelease, type FinishInput } from "@/scripts/release/finish";
import type { EpicMerge, GitLog } from "@/scripts/release/git-log";
import { migrationSequence, type ReleaseDeployedRecord, type ReleaseMigrationRecord } from "@/scripts/release/records";
import type { ReleaseOutcome } from "@/scripts/release/types";
import { createReleaseTestWorld, type ReleaseTestWorld } from "@/test-support/release";

import { M_ADD, eventsNamed, paramsOf, present, reportIndex } from "./support/run-world";

const M0 = Date.parse("2026-11-19T00:00:00.000Z");
const at = (seconds: number): string => new Date(M0 + seconds * 1000).toISOString();

const TWO_MERGES: EpicMerge[] = [
  { epic: "carried-a", mergeCommit: "merge-a", mergeCommitAt: at(-120), notBefore: null },
  { epic: "dated-b", mergeCommit: "merge", mergeCommitAt: at(-60), notBefore: "2026-12-10" },
];
const ONE_MERGE: EpicMerge[] = [{ epic: "auto-deploy-s6-i2-redo", mergeCommit: "merge", mergeCommitAt: at(-60), notBefore: null }];

function gitOf(merges: EpicMerge[]): GitLog {
  return { listEpicMerges: async () => merges.map((merge) => ({ ...merge })) };
}

function deployedRecord(change: Partial<ReleaseDeployedRecord>): ReleaseDeployedRecord {
  return {
    record: "release_deployed",
    mergeCommit: "merge",
    mergeCommitAt: at(-60),
    previewSmokePassedAt: at(120),
    prodLiveAt: at(300),
    finishedAt: at(900),
    humanApprovals: 0,
    outcome: "live",
    on_time: "yes",
    elapsedSeconds: 360,
    failedStep: null,
    failedCheck: null,
    reason: null,
    versionId: "v-1",
    previousVersionId: "v-before",
    rolledBackAt: null,
    rewindPoint: "bookmark-1",
    steps: [
      { step: "doctor", endedAt: at(10) },
      { step: "build", endedAt: at(60) },
      { step: "preview_deploy", endedAt: at(100) },
      { step: "preview_smoke", endedAt: at(120) },
      { step: "rewind_point", endedAt: at(150) },
      { step: "migrate", endedAt: at(200) },
      { step: "promote", endedAt: at(300) },
      { step: "watch", endedAt: at(900) },
    ],
    watch: { requests: 60, serverErrors: 0 },
    ...change,
  };
}

function migrationRecord(change: Partial<ReleaseMigrationRecord>): ReleaseMigrationRecord {
  return {
    record: "release_migration_applied",
    mergeCommit: "merge",
    rewindPoint: "bookmark-1",
    rewindPointAt: at(150),
    pending: [M_ADD],
    applied: [M_ADD],
    failed: null,
    appliedAt: at(200),
    declaredCount: 1,
    declared: "yes",
    sequence: "clean",
    ...change,
  };
}

interface Case {
  label: string;
  epic: string;
  merges: EpicMerge[];
  outcome: ReleaseOutcome;
  deployed: Partial<ReleaseDeployedRecord>;
  migration: ReleaseMigrationRecord | null;
}

async function finish(world: ReleaseTestWorld, item: Case) {
  const lines: string[] = [];
  const exitCode = item.outcome === "live" ? 0 : item.outcome === "self_rollback" ? 3 : item.outcome === "rollback_failed" ? 4 : 1;
  const finishInput = {
    input: world.input({ epic: item.epic, mergeCommit: "merge", mergeCommitAt: new Date(at(-60)) }),
    result: {
      exitCode,
      deployed: deployedRecord({ outcome: item.outcome, ...item.deployed }),
      migration: item.migration,
      report: [],
      migrationEvent: null,
    },
    previousCommit: "before",
    destructive: [],
    rootCheck: { status: 200, textFound: true },
    tagMissing: false,
  } as unknown as FinishInput;
  const out = await finishRelease(finishInput, {
    git: gitOf(item.merges),
    sender: world.collector,
    clock: world.clock,
    env: {},
    log: (line: string) => {
      lines.push(line);
    },
  });
  return { out, lines };
}

describe("TC-auto-deploy-s6-i2-redo-010 끝맺음", () => {
  it("TC-auto-deploy-s6-i2-redo-010 끝맺음이 끝난 꼴을 hypothesis 셋으로 옮기고 운영에 서지 못한 이관 차례를 clean 으로 세지 않으며 에픽 리포트에 표시 줄을 더한다", async () => {
    const world = createReleaseTestWorld();
    const cases: Case[] = [
      {
        label: "(가)",
        epic: "dated-b",
        merges: TWO_MERGES,
        outcome: "halted",
        deployed: { failedStep: "운영 반영", prodLiveAt: null, on_time: "no", elapsedSeconds: null, versionId: null },
        migration: migrationRecord({ sequence: "clean" }),
      },
      {
        label: "(나)",
        epic: "dated-b",
        merges: TWO_MERGES,
        outcome: "rollback_failed",
        deployed: { on_time: "no", rolledBackAt: null },
        migration: null,
      },
      {
        label: "(다)",
        epic: "dated-b",
        merges: TWO_MERGES,
        outcome: "self_rollback",
        deployed: { on_time: "no", rolledBackAt: at(600) },
        migration: migrationRecord({ sequence: "clean" }),
      },
      {
        label: "(라)",
        epic: "auto-deploy-s6-i2-redo",
        merges: ONE_MERGE,
        outcome: "live",
        deployed: {},
        migration: migrationRecord({ sequence: "violation" }),
      },
      {
        label: "(마)",
        epic: "auto-deploy-s6-i2-redo",
        merges: ONE_MERGE,
        outcome: "live",
        deployed: {},
        migration: migrationRecord({ sequence: "unbookmarked", rewindPoint: null, rewindPointAt: null }),
      },
    ];

    for (const item of cases) {
      const deployedBefore = eventsNamed(world.collector.events(), "release_deployed").length;
      const migrationBefore = eventsNamed(world.collector.events(), "release_migration_applied").length;
      const { out } = await finish(world, item);
      const epics = Array.isArray(out.epics) ? out.epics : [];

      expect(epics.map((entry) => entry.epic), `${item.label} 에픽 기록`).toEqual(item.merges.map((merge) => merge.epic));
      expect(
        eventsNamed(world.collector.events(), "release_deployed").length - deployedBefore,
        `${item.label} 수집기 release_deployed 증가`,
      ).toBe(item.merges.length);

      const migration = item.migration === null ? null : paramsOf(present(out.migration, `${item.label} 이관 이벤트`));
      if (migration !== null) expect(migration.rewound, `${item.label} rewound`).toBe("no");

      for (const entry of epics) {
        const report = entry.report;
        for (const label of ["지우거나 고치는 이관", "운영 / 확인", "버전 꼬리표", "측정 기록 보냄"]) {
          expect(reportIndex(report, label), `${item.label} ${entry.epic}: 「${label}」 줄`).toBeGreaterThanOrEqual(0);
        }
        const mergeAt = reportIndex(report, "병합 커밋 시각");
        const liveAt = reportIndex(report, "운영 반영 끝 시각");
        expect(mergeAt, `${item.label} ${entry.epic}: 병합 커밋 시각 줄`).toBeGreaterThanOrEqual(0);
        expect(mergeAt, `${item.label} ${entry.epic}: 병합 커밋 시각 줄이 운영 반영 끝 시각 줄 앞`).toBeLessThan(liveAt);
      }

      if (item.label === "(가)") {
        expect(migration?.sequence, "(가) sequence").toBe("halted");
        expect(migration?.live_at, "(가) live_at").toBe("none");
        for (const entry of epics) {
          expect(paramsOf(entry.deployed).outcome, `(가) ${entry.epic} outcome`).toBe("failed");
          expect(paramsOf(entry.deployed).failed_step, `(가) ${entry.epic} failed_step`).toBe("운영 반영");
        }
        const reportA = epics[0]?.report ?? [];
        const reportB = epics[1]?.report ?? [];
        const carriedLine = reportA.find((line) => line.startsWith("- 함께 실림: 예")) ?? "";
        expect(carriedLine, "(가) carried-a 함께 실림 줄").not.toBe("");
        // 자기 병합(merge-a)의 부분 글자로 통과하지 않게 낱말 경계로 본다.
        expect(carriedLine, "(가) carried-a 를 실어 낸 병합").toMatch(/(^|[^\w-])merge($|[^\w-])/);
        expect(reportB.some((line) => line.startsWith("- 함께 실림: 아니오")), "(가) dated-b 함께 실림 줄").toBe(true);
        expect(reportB, "(가) dated-b 날짜 조건 줄").toContain("- 날짜 조건 병합: 예(2026-12-10)");
      }
      if (item.label === "(나)") {
        for (const entry of epics) expect(paramsOf(entry.deployed).outcome, `(나) ${entry.epic} outcome`).toBe("failed");
        expect(out.migration, "(나) 이관 이벤트").toBeNull();
        expect(eventsNamed(world.collector.events(), "release_migration_applied").length, "(나) 이관 이벤트가 늘지 않았다").toBe(migrationBefore);
      }
      if (item.label === "(다)") {
        for (const entry of epics) expect(paramsOf(entry.deployed).outcome, `(다) ${entry.epic} outcome`).toBe("self_rollback");
        expect(migration?.sequence, "(다) sequence").toBe("clean");
      }
      if (item.label === "(라)") expect(migration?.sequence, "(라) sequence").toBe("violation");
      if (item.label === "(마)") {
        expect(migration?.sequence, "(마) sequence").toBe("unbookmarked");
        expect(migration?.bookmark, "(마) bookmark").toBe("none");
      }
    }

    expect(
      migrationSequence({ rewindPoint: "bm", pending: [M_ADD], applied: [M_ADD], codeAlreadyLive: true }),
      "migrationSequence 코드가 먼저 운영에 섰다",
    ).toBe("violation");
    expect(
      migrationSequence({ rewindPoint: null, pending: [M_ADD], applied: [M_ADD], codeAlreadyLive: false }),
      "migrationSequence 북마크 없음",
    ).toBe("unbookmarked");
  });
});
