import { describe, expect, it } from "vitest";

import { parseReconcileArgs } from "./reconcile-args.mjs";

const NOW = new Date("2026-10-09T05:00:00.000Z");
const ENV = { PORTONE_API_SECRET: "dummy-secret" };
const BASE = ["--from", "2026-10-01", "--remote"];

function parse(argv, env = ENV) {
  return parseReconcileArgs(argv, env, NOW);
}

// 거절 사유까지 본다. 다른 이유로 거절돼도 통과하는 테스트가 되지 않게 한다.
function expectRejected(result, reason) {
  expect(result.ok).toBe(false);
  expect(result.message).toContain(reason);
}

describe("대조 스크립트 인자 해석", () => {
  // V4: 조회 기간과 취소 명령 예시의 D1 대상이 여기서 정해진다. 날짜만 적으면 UTC 자정이고 +09:00 시각은 UTC 로 바뀐다.
  it("기간과 대상과 --env 와 --d1-json 을 주면 UTC ISO 문자열 기간과 그 D1 대상으로 해석한다", () => {
    const result = parse([
      "--from", "2026-10-01", "--until", "2026-10-08T12:00:00+09:00", "--local", "--env", "dev", "--d1-json", "d1.json",
    ]);

    expect(result).toEqual({
      ok: true,
      args: {
        from: "2026-10-01T00:00:00.000Z",
        until: "2026-10-08T03:00:00.000Z",
        target: "local",
        wranglerEnv: "dev",
        d1JsonPath: "d1.json",
        storeId: null,
      },
    });
  });

  // 결제 직후 아직 확인하지 않은 결제를 D1 에 없는 결제로 보고하지 않도록 기본 종료 시각은 현재보다 10분 앞이다.
  it("--until 을 안 주면 종료 시각은 현재보다 10분 앞이다", () => {
    expect(parse(BASE).args.until).toBe("2026-10-09T04:50:00.000Z");
  });

  // 상점 아이디가 빠지면 같은 계정의 다른 상점 결제까지 D1 에 없는 결제로 보고돼 취소 후보가 된다.
  it.each([
    { name: "--store 를 안 줘도 환경 변수 PORTONE_STORE_ID 가 있으면 그 값이 상점 아이디가 된다", extra: [], expected: "store-env" },
    { name: "--store 를 주면 환경 변수보다 앞서 상점 아이디가 된다", extra: ["--store", "store-arg"], expected: "store-arg" },
  ])("$name", ({ extra, expected }) => {
    const env = { ...ENV, PORTONE_STORE_ID: "store-env" };

    expect(parse([...BASE, ...extra], env).args.storeId).toBe(expected);
  });

  // 취소 명령 예시가 가리킬 D1 은 이 값이 정한다. 한쪽으로 굳으면 로컬 대조에 운영 명령이 나간다.
  it.each(["local", "remote"])("--%s 를 주면 D1 대상이 그 값이 된다", (target) => {
    expect(parse(["--from", "2026-10-01", `--${target}`]).args.target).toBe(target);
  });

  it("--from 을 안 주면 거절한다", () => {
    expectRejected(parse(["--remote"]), "--from");
  });

  // --d1-json 으로 읽어도 취소 명령 예시에 D1 대상이 들어가므로 대상은 늘 정확히 하나여야 한다.
  it.each([
    ["둘 다 주면", ["--local", "--remote"]],
    ["하나도 안 주면(--d1-json 을 줘도)", ["--d1-json", "d1.json"]],
  ])("--local 과 --remote 를 %s 거절한다", (_, targetArgs) => {
    expectRejected(parse(["--from", "2026-10-01", ...targetArgs]), "--local");
  });

  it.each([
    ["--from 이 날짜 모양이 아니면", ["--from", "2026/10/01", "--remote"], "--from"],
    ["--until 이 시간대 없는 시각이면", [...BASE, "--until", "2026-10-08T12:00:00"], "--until"],
  ])("%s 거절한다", (_, argv, reason) => {
    expectRejected(parse(argv), reason);
  });

  // 같은 시각은 기간이 비어 있다. 한 칸 차이로 통과와 거절이 갈린다.
  it("--from 이 --until 과 같은 시각이면 거절하고 1초 앞서면 통과한다", () => {
    const until = ["--until", "2026-10-01T00:00:00Z", "--remote"];

    expectRejected(parse(["--from", "2026-10-01T00:00:00Z", ...until]), "앞이어야");
    expect(parse(["--from", "2026-09-30T23:59:59Z", ...until]).ok).toBe(true);
  });

  // 기본 종료 시각(10분 앞)에도 같은 검사가 걸려야 오늘 날짜를 --from 으로 준 실수가 빈 기간으로 끝나지 않는다.
  it("--until 을 안 줬을 때 --from 이 기본 종료 시각 이후이면 거절한다", () => {
    expectRejected(parse(["--from", "2026-10-09T04:55:00Z", "--remote"]), "앞이어야");
  });

  it("환경 변수 PORTONE_API_SECRET 이 없으면 거절한다", () => {
    expectRejected(parse(BASE, {}), "PORTONE_API_SECRET");
  });

  it("--env 이름 형식이 틀리면 거절한다", () => {
    expectRejected(parse([...BASE, "--env", "Dev Server"]), "--env");
  });

  it("--help 를 주면 도움말을 낸다", () => {
    expect(parse(["--help"])).toEqual({ ok: true, help: true });
  });
});
