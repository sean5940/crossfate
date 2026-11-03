/**
 * 운영 스크립트 셋이 같이 쓰는 인자 해석(`parseOpsArgs`)과 실행 뼈대(`runOps`)를 본다.
 *
 * 저장소는 메모리 저장소를 `openStore` 로 넘긴다. wrangler 를 실제로 부르지 않는다.
 */

import { describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { parseOpsArgs, runOps } from "../ops-cli";

const D_ARGS = ["--deployed-at", "2026-12-01T00:00:00+09:00"];
const M_ARGS = ["--measured-at", "2026-12-08T00:00:00+09:00"];
const USAGE = "사용: node apps/web/scripts/ops/example.ts --deployed-at <ISO 8601+오프셋> (--local | --remote)";

describe("parseOpsArgs", () => {
  it("--deployed-at 과 --local 을 주면 배포 시각을 UTC 로 바꿔 읽고 대상 local 에 환경 이름 null 이다", () => {
    const outcome = parseOpsArgs([...D_ARGS, "--local"], false);

    expect(outcome).toEqual({
      ok: true,
      value: { deployedAt: new Date("2026-11-30T15:00:00.000Z"), target: "local", wranglerEnv: null },
    });
  });

  it("--remote 와 --env dev 를 주면 대상 remote 에 환경 이름 dev 다", () => {
    const outcome = parseOpsArgs([...D_ARGS, "--remote", "--env", "dev"], false);

    expect(outcome).toMatchObject({ ok: true, value: { target: "remote", wranglerEnv: "dev" } });
  });

  it("--deployed-at 이 없으면 --deployed-at 이 필요하다는 오류다", () => {
    const outcome = parseOpsArgs(["--local"], false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("--deployed-at 이 필요하다") });
  });

  it("배포 시각에 오프셋이 없으면 입력 원문을 담은 오류다", () => {
    const outcome = parseOpsArgs(["--deployed-at", "2026-12-01T00:00:00", "--local"], false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining('"2026-12-01T00:00:00"') });
  });

  it("--local 과 --remote 를 함께 주면 정확히 하나를 줘야 한다는 오류다", () => {
    const outcome = parseOpsArgs([...D_ARGS, "--local", "--remote"], false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("정확히 하나") });
  });

  it("--local 도 --remote 도 없으면 정확히 하나를 줘야 한다는 오류다", () => {
    const outcome = parseOpsArgs(D_ARGS, false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("정확히 하나") });
  });

  it("모르는 인자는 그 인자 이름을 담은 오류다", () => {
    const outcome = parseOpsArgs([...D_ARGS, "--local", "--bogus"], false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("--bogus") });
  });

  it("--env 이름이 소문자로 시작하지 않으면 형식 오류다", () => {
    const outcome = parseOpsArgs([...D_ARGS, "--local", "--env", "Dev"], false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("--env") });
  });

  it("--measured-at 을 받는 스크립트에서 --measured-at 이 없으면 --measured-at 이 필요하다는 오류다", () => {
    const outcome = parseOpsArgs([...D_ARGS, "--local"], true);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("--measured-at 이 필요하다") });
  });

  it("--measured-at 을 받는 스크립트에서 두 시각을 모두 주면 측정 시각도 읽는다", () => {
    const outcome = parseOpsArgs([...D_ARGS, ...M_ARGS, "--local"], true);

    expect(outcome).toMatchObject({ ok: true, value: { measuredAt: new Date("2026-12-07T15:00:00.000Z") } });
  });

  it("--measured-at 을 받지 않는 스크립트에 --measured-at 을 주면 받지 않는 인자라는 오류다", () => {
    const outcome = parseOpsArgs([...D_ARGS, ...M_ARGS, "--local"], false);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("--measured-at") });
  });
});

describe("runOps", () => {
  const store = createMemoryPurchaseStore([]);

  it("인자 오류면 오류 줄 뒤에 사용법 줄을 붙여 종료 코드 1 로 끝낸다", async () => {
    const body = vi.fn(async () => ["본문"]);

    const result = await runOps(USAGE, parseOpsArgs([], false), {}, body);

    expect(result.exitCode).toBe(1);
    expect(result.lines).toHaveLength(2);
    expect(result.lines.at(-1)).toBe(USAGE);
  });

  it("인자 오류면 저장소를 열지 않고 본문도 부르지 않는다", async () => {
    const openStore = vi.fn(() => store);
    const body = vi.fn(async () => ["본문"]);

    await runOps(USAGE, parseOpsArgs([...D_ARGS], false), { openStore }, body);

    expect(openStore).not.toHaveBeenCalled();
    expect(body).not.toHaveBeenCalled();
  });

  it("읽은 대상과 환경 이름을 openStore 에 그대로 넘긴다", async () => {
    const openStore = vi.fn(() => store);

    await runOps(USAGE, parseOpsArgs([...D_ARGS, "--remote", "--env", "dev"], false), { openStore }, async () => []);

    expect(openStore).toHaveBeenCalledWith("remote", "dev");
  });

  it("인자가 맞으면 본문이 돌려준 줄을 그대로 내고 종료 코드 0 이다", async () => {
    const result = await runOps(
      USAGE,
      parseOpsArgs([...D_ARGS, "--local"], false),
      { openStore: () => store },
      async () => ["첫 줄", "둘째 줄"],
    );

    expect(result).toEqual({ exitCode: 0, lines: ["첫 줄", "둘째 줄"] });
  });

  it("본문이 오류를 던지면 실패 줄 하나만 내고 종료 코드 1 이다", async () => {
    const result = await runOps(USAGE, parseOpsArgs([...D_ARGS, "--local"], false), { openStore: () => store }, async () => {
      throw new Error("wrangler 가 실패를 알렸다");
    });

    expect(result).toEqual({ exitCode: 1, lines: ["실패: wrangler 가 실패를 알렸다"] });
  });
});
