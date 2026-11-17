// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * age-limit-off widget 시험 환경 확인이다(TC 가 아니다, 이름 앞머리 `env:`). 테스트 계획 4절과 `context/TASK-0d.md` 4절 끝 문단을 본다.
 * jsdom 에서 GA4 대역·스위치 환경 값·jsdom 용 시험 DB·어른 생년월일 제출이 도는지 본다. 이 에픽의 새 심볼은 import 하지 않는다.
 */

import { fileURLToPath } from "node:url";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

import { BIRTHS, newWorld, rowCounts, submitPersonal } from "../../../integration_test/acceptance/age-limit-off/support/world";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/age-limit-off/support/world-db")).worldHeadersModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("../../../integration_test/acceptance/age-limit-off/support/world-db")).worldDbModule }));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-env-jsdom-secret");
});
afterEach(() => {
  resetAnalyticsForTest();
  vi.unstubAllEnvs();
});

describe("env: age-limit-off widget 시험 환경", () => {
  it("env: CIC-0002 명령이 이 루트의 파일을 줍고 jsdom 창이 있다", () => {
    expect(fileURLToPath(import.meta.url)).toContain(join("test", "acceptance", "age-limit-off"));
    expect(typeof window).toBe("object");
    expect(window.location.origin).toBe("https://crossfate.app");
  });

  it("env: vi.stubEnv 로 둔 스위치 값이 보이고 unstubAllEnvs 뒤 사라진다", () => {
    vi.unstubAllEnvs();
    expect([process.env.AGE_GATE_KO, process.env.AGE_GATE_EN], "CI job 환경에 스위치 값이 없다").toEqual([undefined, undefined]);
    vi.stubEnv("AGE_GATE_EN", "13");
    expect(process.env.AGE_GATE_EN).toBe("13");
    vi.unstubAllEnvs();
    expect(process.env.AGE_GATE_EN).toBeUndefined();
  });

  it("env: installGtagProbe 를 놓고 동의한 상태에서 이벤트 한 건을 받는다", () => {
    resetAnalyticsForTest();
    const probe = installGtagProbe({ consent: "granted", measurementId: "G-TEST1234", callbackDelayMs: 0 });
    try {
      trackEvent("home_view", { layout: "dashboard" });
      expect(probe.calls.filter((call) => call.command === "event" && call.name === "home_view")).toHaveLength(1);
    } finally {
      probe.restore();
    }
  });

  it("env: jsdom 에서 시험 DB 를 열고 어른 생년월일로 개인 결과를 만든다", async () => {
    newWorld();
    const before = (await rowCounts()).readings;
    const made = await submitPersonal("ko", BIRTHS.B30);
    expect(made.ok).toBe(true);
    expect((await rowCounts()).readings - before).toBe(1);
  });
});
