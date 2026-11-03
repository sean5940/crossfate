import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { main } from "./refund.mjs";

const SCRIPT = fileURLToPath(new URL("./refund.mjs", import.meta.url));

function run(args, extraEnv = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    env: { PATH: process.env.PATH, ...extraEnv },
    encoding: "utf8",
  });
}

// 두 케이스 모두 포트원과 wrangler 를 부르기 전에 끝나므로 네트워크를 쓰지 않는다.
describe("환불 스크립트 진입점", () => {
  it("인자 없이 실행하면 사용법을 출력하고 종료 코드 1 로 끝난다", () => {
    const result = run([]);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("사용:");
  });

  it("--local 과 --remote 가 둘 다 없으면 종료 코드 1 로 끝난다", () => {
    const result = run(["pay-1", "--reason", "중복 결제"], { PORTONE_API_SECRET: "dummy" });
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("--local");
  });
});

// 포트원·D1 대역을 factories 로 넘겨 실제 호출 없이 main 이 이 둘을 언제 만들고 부르는지 본다.
describe("환불 스크립트 main", () => {
  const ENV = { PORTONE_API_SECRET: "dummy" };
  const PAID = {
    kind: "found",
    payment: { id: "pay-1", status: "PAID", currency: "KRW", channel: { type: "TEST" }, amount: { total: 1000 }, customData: null },
  };

  function setup() {
    const portone = { getPayment: vi.fn(async () => PAID), cancelPayment: vi.fn() };
    const d1 = { findByPaymentId: vi.fn(async () => null), markRefundedSql: vi.fn() };
    const factories = {
      createPortoneClient: vi.fn(() => portone),
      createWranglerD1: vi.fn(() => d1),
      now: () => new Date("2026-10-12T00:00:00.000Z"),
    };
    return { portone, d1, factories };
  }

  it("--inquiry-at 없이 환불을 요청하면 사용법 오류로 끝나고 포트원과 D1 을 만들지도 부르지도 않는다", async () => {
    const { portone, d1, factories } = setup();
    const { exitCode, lines } = await main(["pay-1", "--reason", "중복 결제", "--local"], ENV, factories);
    expect(exitCode).toBe(1);
    expect(lines.join("\n")).toContain("사용:");
    expect(factories.createPortoneClient).not.toHaveBeenCalled();
    expect(factories.createWranglerD1).not.toHaveBeenCalled();
    expect(portone.getPayment).not.toHaveBeenCalled();
    expect(d1.findByPaymentId).not.toHaveBeenCalled();
  });

  it("--orphan 은 --inquiry-at 없이도 사용법 오류로 끝나지 않고 포트원과 D1 을 조회한다", async () => {
    const { portone, d1, factories } = setup();
    const { exitCode, lines } = await main(["pay-1", "--reason", "중복 결제", "--local", "--orphan"], ENV, factories);
    expect(exitCode).toBe(0);
    expect(lines.join("\n")).not.toContain("사용:");
    expect(d1.findByPaymentId).toHaveBeenCalledWith("pay-1");
    expect(portone.getPayment).toHaveBeenCalledWith("pay-1");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
  });
});
