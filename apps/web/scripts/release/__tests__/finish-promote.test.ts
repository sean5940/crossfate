import { describe, expect, it, vi } from "vitest";

import { createReleaseTestWorld, type ReleaseWorldOptions } from "../../../test-support/release.ts";
import { finishRelease } from "../finish.ts";
import { runPromoteStage } from "../promote-stage.ts";
import { runRelease, type ReleaseResult } from "../run.ts";

// 관문 길이 끝맺음을 몇 번 부르는지 세려고 원래 함수를 감싼다. 동작은 그대로다.
vi.mock("../finish.ts", async (importOriginal) => {
  const original = await importOriginal<typeof import("../finish.ts")>();
  return { ...original, finishRelease: vi.fn(original.finishRelease) };
});

async function release(options: ReleaseWorldOptions, world = createReleaseTestWorld(options), mergeCommit = "merge"): Promise<ReleaseResult> {
  return runRelease(world.input({ mergeCommit }), { ...world.deps, log: () => undefined });
}

function reportOf(res: ReleaseResult): string[] {
  return res.epics[0]?.report ?? [];
}

describe("관문 길 끝맺음과 차례 끝 값", () => {
  it("runPromoteStage 끝에서 finishRelease 를 한 번 부르고 에픽 기록을 낸다", async () => {
    const world = createReleaseTestWorld();
    const { versionId } = await world.target.uploadCandidate("merge");
    const calls = vi.mocked(finishRelease);
    calls.mockClear();

    const res = await runPromoteStage(
      {
        commit: "merge",
        version: versionId,
        expectActive: "v-before",
        expectMigrations: [],
        approvals: 1,
        mergeCommitAt: new Date(world.clock.now().getTime() - 60_000),
        epic: "auto-deploy-s6-i2-redo",
        env: "test",
      },
      { ...world.deps, log: () => undefined },
    );

    expect(res.exitCode).toBe(0);
    expect(calls).toHaveBeenCalledTimes(1);
    expect(res.epics.map((entry) => entry.epic)).toEqual(["auto-deploy-s6-i2-redo"]);
    expect(res.epics[0]?.deployed.params.approvals).toBe(1);
    expect(res.epics[0]?.report).toContain("- 사람 승인 기록 수: 1");
    expect(res.measurement).toEqual({ sent: true, reason: null });
    // 기록 파일 꼴(record.report)은 그대로다.
    expect(res.record.report.some((line) => line.startsWith("- 운영 변경: "))).toBe(true);

    // 대조 끝에서 멈춰도 끝맺음을 한 번 부른다. 앞 실행으로 후보가 운영이면 재실행이라 새 세계를 쓴다.
    const other = createReleaseTestWorld();
    const candidate = await other.target.uploadCandidate("merge");
    calls.mockClear();
    const halted = await runPromoteStage(
      { commit: "merge", version: candidate.versionId, expectActive: "v-other", expectMigrations: [], approvals: 1, mergeCommitAt: new Date(), env: "test" },
      { ...other.deps, log: () => undefined },
    );
    expect(halted.exitCode).toBe(1);
    expect(calls).toHaveBeenCalledTimes(1);
    expect(halted.epics[0]?.deployed.params.outcome).toBe("failed");
  });

  it("readEnvFile 이 NEXT_PUBLIC_SITE_URL 을 빼면 실패 단계가 빌드다", async () => {
    const res = await release({ envFile: {} });
    expect(res.exitCode).toBe(1);
    expect(res.deployed.failedStep).toBe("빌드");
    expect(res.deployed.reason).toContain("NEXT_PUBLIC_SITE_URL");
    expect(reportOf(res)).toContain("- 실패 단계: 빌드");

    // 파일을 읽지 못해도 빌드에서 멈춘다.
    const world = createReleaseTestWorld();
    const broken = await runRelease(world.input(), {
      ...world.deps,
      readEnvFile: () => Promise.reject(new Error("no file")),
      log: () => undefined,
    });
    expect(broken.deployed.failedStep).toBe("빌드");
  });

  it("tagApplied 가 false 면 에픽 리포트에 버전 꼬리표 없음 줄이 있다", async () => {
    const res = await release({ tagApplied: false });
    expect(res.exitCode).toBe(0);
    expect(reportOf(res)).toContain("- 버전 꼬리표: 없음");

    const tagged = await release({});
    expect(reportOf(tagged)).not.toContain("- 버전 꼬리표: 없음");
  });

  it("끝맺음 안에서 로그나 보내기가 던져도 runRelease 는 결과와 종료 코드를 그대로 낸다", async () => {
    const world = createReleaseTestWorld();
    let thrown = false;
    const res = await runRelease(world.input(), {
      ...world.deps,
      sender: { send: () => Promise.reject(new Error("collector down")) },
      log: (line) => {
        if (line.startsWith("release_measurement") && !thrown) {
          thrown = true;
          throw new Error("log down");
        }
      },
    });
    expect(thrown).toBe(true);
    expect(res.exitCode).toBe(0);
    expect(res.deployed.outcome).toBe("live");
    expect(res.measurement.sent).toBe(false);
  });

  it("운영 반영 뒤 활성 판 읽기가 실패해도 감시로 가고 운영 반영 끝으로 센다", async () => {
    const world = createReleaseTestWorld();
    let reads = 0;
    const target = Object.create(world.target) as typeof world.target;
    target.activeDeployment = () => {
      reads += 1;
      // 첫 읽기는 배포 전 판, 둘째(운영 반영 뒤)는 실패다.
      return reads === 2 ? Promise.reject(new Error("api down")) : world.target.activeDeployment();
    };
    const res = await runRelease(world.input(), { ...world.deps, target, log: () => undefined });
    expect(res.exitCode).toBe(0);
    expect(res.deployed.prodLiveAt).not.toBeNull();
    expect(res.deployed.watch).not.toBeNull();
  });

  it("같은 병합 커밋으로 다시 돌다 상한을 넘으면 deploymentHistory 의 앞 판으로 돌아간다", async () => {
    // 첫 실행의 감시(바퀴 20, 경로마다 요청 20)는 모두 200 이고 그 뒤 요청은 500 이다.
    const world = createReleaseTestWorld({ prodStatus: (_path, round) => (round >= 20 ? 500 : 200) });
    const first = await release({}, world);
    expect(first.exitCode).toBe(0);
    const live = await world.target.activeDeployment();
    expect(live.commit).toBe("merge");

    const rerun = await release({}, world);
    expect(rerun.exitCode).toBe(3);
    expect(rerun.deployed.outcome).toBe("self_rollback");
    const methods = world.target.calls().map((call) => call.method);
    expect(methods).toContain("deploymentHistory");
    expect((await world.target.activeDeployment()).versionId).toBe("v-before");
    expect(rerun.epics.map((entry) => entry.epic)).toEqual(["auto-deploy-s6-i2-redo"]);

    // 되돌릴 판이 없으면(배포 목록에 이번 커밋 판뿐) 되돌림 실패다.
    const lonely = createReleaseTestWorld({ activeCommit: "merge", prodStatus: () => 500 });
    const failed = await release({}, lonely);
    expect(failed.exitCode).toBe(4);
    expect(failed.deployed.outcome).toBe("rollback_failed");
  });
});
