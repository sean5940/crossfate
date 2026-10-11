import { describe, expect, it, vi } from "vitest";

import { main } from "./reconcile-payments.mjs";

const NOW = new Date("2026-10-09T05:00:00.000Z");
const ENV = { PORTONE_API_SECRET: "dummy-secret" };
const ARGV = ["--from", "2026-10-01", "--remote"];

const payment = (id) => ({ id, status: "PAID", amount: { total: 1000 }, currency: "KRW", channel: { type: "LIVE" }, paidAt: "2026-10-08T01:02:03.000Z", customData: JSON.stringify({ p: "luck-deep", t: `target-${id}` }) });
const row = (id) => ({ payment_id: id, product_id: "luck-deep", target_id: `target-${id}` });

// 대체한 협력자는 포트원과 D1 둘이다. 취소 함수는 불리지 않는다는 것을 보려고 둔다.
async function run(argv, setup) {
  const rows = async () => [row("pay-1"), row("pay-2")];
  const deps = {
    now: NOW,
    portone: {
      listPaidPayments: vi.fn(async () => ({ kind: "ok", payments: [payment("pay-1"), payment("pay-2"), payment("pay-3")] })),
      cancelPayment: vi.fn(),
    },
    d1: { viaWrangler: vi.fn(rows), fromFile: vi.fn(rows) },
  };
  setup?.(deps);
  const { exitCode, lines } = await main(argv, ENV, deps);
  return { deps, exitCode, text: lines.join("\n") };
}

describe("결제 대조 진입점", () => {
  // V4 끝에서 끝까지. D1 에 있는 결제가 출력에 새면 운영자가 멀쩡한 결제를 취소할 수 있다.
  it("포트원 결제 세 건 중 D1 에 없는 한 건만 --orphan 명령 예시와 함께 출력하고 종료 코드 0 으로 끝난다", async () => {
    const { exitCode, text } = await run(ARGV);

    expect(exitCode).toBe(0);
    expect(text).toContain("pay-3");
    expect(text).not.toMatch(/pay-[12]/);
    expect(text).toMatch(/refund\.mjs pay-3 .*--remote --orphan/);
  });

  // V4: 읽기 전용이다. 포트원에는 목록 조회만 가고 취소 함수는 불리지 않는다.
  it("포트원에는 기간을 넘긴 목록 조회를 한 번만 하고 취소는 부르지 않는다", async () => {
    const { deps } = await run(ARGV);

    expect(deps.portone.listPaidPayments.mock.calls).toEqual([
      [{ from: "2026-10-01T00:00:00.000Z", until: "2026-10-09T04:50:00.000Z" }],
    ]);
    expect(deps.portone.cancelPayment).not.toHaveBeenCalled();
  });

  it("--from 이 없으면 사용법과 함께 종료 코드 1 로 끝나고 포트원도 D1 도 부르지 않는다", async () => {
    const { deps, exitCode, text } = await run(["--remote"]);

    expect(exitCode).toBe(1);
    expect(text).toContain("--from 을 줘야 한다");
    expect(deps.portone.listPaidPayments).not.toHaveBeenCalled();
    expect(deps.d1.viaWrangler).not.toHaveBeenCalled();
  });

  // 읽지 못한 것을 빈 목록으로 보고하면 "D1 에 없는 결제가 없다" 로 끝나 이중 결제를 놓친다.
  it.each([
    ["포트원 조회가 오류를 돌려주면", (deps) => deps.portone.listPaidPayments.mockResolvedValue({ kind: "error", message: "HTTP 401" }), "HTTP 401"],
    ["D1 읽기가 던지면", (deps) => deps.d1.viaWrangler.mockRejectedValue(new Error("wrangler 출력이 JSON 이 아니다.")), "JSON 이 아니다"],
  ])("%s 원인을 출력하고 종료 코드 3 으로 끝난다", async (_, setup, reason) => {
    const { exitCode, text } = await run(ARGV, setup);

    expect(exitCode).toBe(3);
    expect(text).toContain(reason);
    expect(text).not.toContain("D1 에 없는 결제");
  });

  it.each([
    ["--d1-json 을 주면 저장한 파일로만", [...ARGV, "--d1-json", "d1.json"], "fromFile", ["d1.json"], "viaWrangler"],
    ["--d1-json 을 안 주면 wrangler 로만", ARGV, "viaWrangler", [], "fromFile"],
  ])("%s D1 을 읽는다", async (_, argv, used, usedArgs, unused) => {
    const { deps } = await run(argv);

    expect(deps.d1[used].mock.calls).toEqual([usedArgs]);
    expect(deps.d1[unused]).not.toHaveBeenCalled();
  });

  it("--help 를 주면 사용법을 내고 종료 코드 0 으로 끝난다", async () => {
    const { deps, exitCode, text } = await run(["--help"]);

    expect(exitCode).toBe(0);
    expect(text).toContain("사용:");
    expect(deps.portone.listPaidPayments).not.toHaveBeenCalled();
  });
});
