// @vitest-environment node
/**
 * 테스트 실행 환경 확인(node, plan-qa-05)이다. TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * vitest 가 이 디렉터리를 줍는지, node TC 가 쓰는 심볼(ADR-0055 6절 측정 ID 검사, ADR-0043 `REQUIRED_BUILD_ENV`,
 * ADR-0052 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE`)을 import 할 수 있는지, 기준 파일 덤프가 node 에서 서는지 본다.
 * 스텁 함수의 반환값은 견주지 않는다(다른 task 몫). 함수·클래스 꼴만 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { ReleaseBuildEnvError, assertReleaseMeasurementId, bundleHasMeasurementId } from "@/scripts/release/measurement-id-check";
import { REQUIRED_BUILD_ENV } from "@/scripts/release/run";
import { OMIKUJI_ACCEPTANCE_BASELINE, runAcceptanceDirs } from "@/test-support/acceptance-run";

import { dumpHomeBaseline, readHomeBaseline } from "./home-baseline";
import { CARD_PERSONAL } from "./support/constants";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

afterEach(() => vi.unstubAllEnvs());

describe("env: ko-omikuji-2026-11 node 실행 환경", () => {
  it("env: 측정 ID 검사 심볼과 REQUIRED_BUILD_ENV 를 import 한다", () => {
    expect(typeof assertReleaseMeasurementId).toBe("function");
    expect(typeof bundleHasMeasurementId).toBe("function");
    expect(new ReleaseBuildEnvError("missing")).toBeInstanceOf(Error);
    expect(Array.isArray(REQUIRED_BUILD_ENV)).toBe(true);
  });

  it("env: runAcceptanceDirs 를 import 하고 앞 증분 디렉터리 기준 수가 있다", () => {
    expect(typeof runAcceptanceDirs).toBe("function");
    expect(OMIKUJI_ACCEPTANCE_BASELINE["test/acceptance/epic-20261119-i2"]).toBeGreaterThanOrEqual(1);
  });

  it("env: 기준 파일을 읽고 server-only·next/server 대체 아래 node 에서 첫 화면 덤프가 선다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");

    const baseline = readHomeBaseline();
    const ko = await dumpHomeBaseline("ko");

    expect(baseline.sourceCommit).toMatch(/^[0-9a-f]{40}$/);
    expect(ko.cards.some((card) => card.key === CARD_PERSONAL)).toBe(true);
    expect(ko.links.length).toBeGreaterThan(0);
  });
});
