// @vitest-environment node
/**
 * age-limit-off 시험 환경 확인이다(TC 가 아니다, 이름 앞머리 `env:`). 테스트 계획 4절과 `context/TASK-0d.md` 4절 끝 문단을 본다.
 * 여기가 서야 TC 파일의 빨간불이 환경 탓이 아니라 assertion 이라고 읽을 수 있다.
 * 이 에픽의 새 심볼은 import 하지 않는다. 어른 생년월일로 세 제출 경로가 도는지만 본다(나이 판정과 상관없는 경로 확인).
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { termsPageElement } from "@/components/open-step/refund-policy-page";
import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { ReactDOMServer } from "../open-to-unlock/support/web-modules";
import {
  BIRTHS,
  T0,
  clearWorldCookies,
  createAdultResult,
  createGroupOf,
  groupMemberIds,
  joinGroupAs,
  newWorld,
  rowCounts,
  submitInvitee,
} from "./support/world";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/world-db")).worldHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/world-db")).worldDbModule }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** 자식 vitest 의 환경이다. 부모 작업자의 `VITEST*` 값을 물려주면 자식이 자기를 작업자로 알고 멈춘다. */
function childVitestEnv(extra: Readonly<Record<string, string>>): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [name, value] of Object.entries(process.env)) {
    // 일꾼 수 상한(VITEST_MAX_*·VITEST_MIN_*)은 넘긴다. 지우면 자식 vitest 가 코어 수만큼 일꾼을 띄운다.
    const workerLimit = /^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/.test(name);
    if ((!name.startsWith("VITEST") || workerLimit) && name !== "NODE_OPTIONS" && name !== "TEST") env[name] = value;
  }
  return { ...env, ...extra };
}

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-env-secret");
  newWorld();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  clearWorldCookies();
});

describe("env: age-limit-off 통합 시험 환경", () => {
  it("env: CIC-0002 명령이 이 루트의 파일을 줍는다", () => {
    expect(fileURLToPath(import.meta.url)).toContain(join("integration_test", "acceptance", "age-limit-off"));
  });

  it("env: server-only 대체가 선다", async () => {
    await expect(import("@/node_modules/server-only/index.js")).resolves.toBeDefined();
  });

  it("env: vi.stubEnv 로 둔 스위치 값이 보이고 unstubAllEnvs 뒤 사라진다", () => {
    vi.unstubAllEnvs();
    expect(process.env.AGE_GATE_KO, "CI job 환경에 AGE_GATE_KO 가 없다").toBeUndefined();
    expect(process.env.AGE_GATE_EN, "CI job 환경에 AGE_GATE_EN 이 없다").toBeUndefined();
    vi.stubEnv("AGE_GATE_KO", "14");
    vi.stubEnv("AGE_GATE_EN", "off");
    expect([process.env.AGE_GATE_KO, process.env.AGE_GATE_EN]).toEqual(["14", "off"]);
    vi.unstubAllEnvs();
    expect([process.env.AGE_GATE_KO, process.env.AGE_GATE_EN]).toEqual([undefined, undefined]);
  });

  it("env: sqliteD1 을 만들 수 있고 결과·궁합·그룹 멤버 표가 있다", async () => {
    const db = sqliteD1();
    const tables = await db.prepare("select name from sqlite_master where type = 'table'").run<{ name: string }>();
    const names = tables.results.map((row) => row.name);
    for (const table of ["readings", "matches", "work_groups", "work_group_members", "purchases", "smoke_markers"]) {
      expect(names, `${table} 표`).toContain(table);
    }
  });

  it("env: 한국어 약관 페이지를 정적 렌더해 JSDOM 으로 읽을 수 있다", async () => {
    const html = ReactDOMServer.renderToStaticMarkup(await termsPageElement("ko"));
    const main = new JSDOM(html).window.document.querySelector("main");
    expect(main?.textContent?.length ?? 0).toBeGreaterThan(0);
  });

  it("env: 시계를 T0 로 옮길 수 있다", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(T0());
    expect(new Date().toISOString()).toBe("2026-11-20T03:00:00.000Z");
  });

  it("env: 어른 생년월일로 개인·궁합 초대 상대·그룹 참여 세 경로가 돈다", async () => {
    const before = await rowCounts();
    const inviter = await createAdultResult();
    const match = await submitInvitee("ko", inviter, BIRTHS.B30);
    expect(match.ok, "궁합 초대 상대 제출").toBe(true);
    const groupId = await createGroupOf(inviter);
    const joined = await joinGroupAs({ groupId, creatorResultId: inviter, birthDate: BIRTHS.B30, requestId: "env-join" });
    expect(joined.status, "그룹 참여").toBe("joined");
    const after = await rowCounts();
    expect({ readings: after.readings - before.readings, matches: after.matches - before.matches, groupMembers: after.groupMembers - before.groupMembers }).toEqual({
      readings: 3,
      matches: 1,
      groupMembers: 2,
    });
    if (joined.status === "joined") expect(await groupMemberIds(groupId)).toContain(joined.resultId);
  });

  it("env: 저장소 루트에서 vitest CLI 를 자식 프로세스로 띄워 JSON 리포트를 받는다", () => {
    const dir = mkdtempSync(join(tmpdir(), "age-limit-off-env-"));
    const report = join(dir, "report.json");
    try {
      execFileSync(
        process.execPath,
        [join(REPO_ROOT, "node_modules/vitest/vitest.mjs"), "run", "apps/web/lib/__tests__/parse.test.ts", "--reporter=json", `--outputFile=${report}`],
        { cwd: REPO_ROOT, stdio: "pipe", timeout: 90_000, env: childVitestEnv({ AGE_GATE_KO: "14", AGE_GATE_EN: "14" }) },
      );
      const parsed = JSON.parse(readFileSync(report, "utf8")) as { numTotalTests: number; numFailedTests: number };
      expect(parsed.numTotalTests).toBeGreaterThan(0);
      expect(parsed.numFailedTests).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
