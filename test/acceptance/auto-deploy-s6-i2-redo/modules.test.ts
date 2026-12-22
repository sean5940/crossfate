// @vitest-environment node

/**
 * 배포 실행기 부품 모듈 인수 테스트(TC-auto-deploy-s6-i2-redo-009·011·012·013·014, oracle: integration).
 * 측정 이벤트·병합 제목과 날짜 조건 읽기·지우거나 고치는 이관 판별·사전 점검·운영 감시를 입력만으로 부른다.
 * 머리 단언은 TASK-0a 가 채운 상수(`MEASUREMENT_*`·`HYPOTHESIS_PARAMS`·`SECRET_ENV_NAMES`·`RELEASE_CONDITION_PATH`·`WATCH_*`)만 견준다.
 * `WATCH_REQUEST_TIMEOUT_MS` 는 TC-014 안에서만 견준다. 실제 시간을 기다리지 않고 네트워크에 닿지 않는다.
 */

import { describe, expect, it } from "vitest";

import { checkDeployCredentials, formatDoctor, isPlaceholder } from "@/scripts/release/doctor";
import { RELEASE_CONDITION_PATH, parseEpicFromMergeSubject, parseReleaseCondition } from "@/scripts/release/git-log";
import {
  HYPOTHESIS_PARAMS,
  MEASUREMENT_CLIENT_ID,
  MEASUREMENT_SECRET_ENV,
  buildMeasurementPayload,
  createGa4MeasurementSender,
  toOutcome,
  type MeasurementEvent,
} from "@/scripts/release/measurement";
import { isDestructiveMigration } from "@/scripts/release/migration-kind";
import { SECRET_ENV_NAMES, redactSecrets } from "@/scripts/release/redact";
import type { PermissionCheck, ReleaseConfig } from "@/scripts/release/types";
import {
  WATCH_INTERVAL_MS,
  WATCH_MAX_5XX_RATIO,
  WATCH_MIN_ERRORS,
  WATCH_MIN_REQUESTS,
  WATCH_PATHS,
  WATCH_REQUEST_TIMEOUT_MS,
  WATCH_WINDOW_MS,
  watchProduction,
} from "@/scripts/release/watch";

import { ACCOUNT, MEASUREMENT_ID, MP_SECRET, TOKEN, isFilled, paramsOf } from "./support/run-world";

// ---------------------------------------------------------------- TC-009

const LIVE_AT = "2026-11-19T00:10:00.000Z";

const prodDeployed: MeasurementEvent = {
  name: "release_deployed",
  params: {
    epic: "auto-deploy-s6-i2-redo",
    merge_commit: "merge",
    merge_commit_at: "2026-11-19T00:00:00.000Z",
    live_at: LIVE_AT,
    elapsed_seconds: 600,
    on_time: "yes",
    approvals: 0,
    outcome: "live",
    carried: "no",
    date_conditioned: "no",
    not_before: "none",
    failed_step: "none",
    env: "production",
    session_id: 1763510400,
    engagement_time_msec: 1,
  },
};

const testDeployed: MeasurementEvent = {
  name: "release_deployed",
  params: { ...prodDeployed.params, epic: "test-only-epic", env: "test", session_id: 1763510401 },
} as MeasurementEvent;

const prodMigration: MeasurementEvent = {
  name: "release_migration_applied",
  params: {
    epic: "auto-deploy-s6-i2-redo",
    bookmark: "bookmark-1",
    bookmark_at: "2026-11-19T00:05:00.000Z",
    applied_at: "2026-11-19T00:06:00.000Z",
    live_at: LIVE_AT,
    declared: 1,
    applied: 1,
    pending: 1,
    rewound: "no",
    sequence: "clean",
    failed_migration: "none",
    destructive: "no",
    env: "production",
    session_id: 1763510402,
    engagement_time_msec: 1,
  },
};

interface FetchRecord {
  url: string;
  body: unknown;
}

/** 받은 주소와 몸통을 모으고 정한 상태로 답하는 `fetch` 대역이다. `status` 가 `throw` 면 던진다. */
function fakeFetch(status: number | "throw"): { fetch: typeof fetch; requests: FetchRecord[] } {
  const requests: FetchRecord[] = [];
  const fn = async (input: unknown, init?: { body?: unknown }): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : String((input as { url?: string }).url);
    let body: unknown = init?.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        // JSON 이 아니면 글 그대로 둔다.
      }
    }
    requests.push({ url, body });
    if (status === "throw") throw new Error(`network down ${url}`);
    return new Response(null, { status });
  };
  return { fetch: fn as unknown as typeof fetch, requests };
}

/** 요청 몸통의 이벤트들이다. */
function bodyEvents(request: FetchRecord): Array<{ name?: string; params?: Record<string, unknown> }> {
  const body = request.body as { events?: unknown } | null;
  return Array.isArray(body?.events) ? (body.events as Array<{ name?: string; params?: Record<string, unknown> }>) : [];
}

const SENDER_ENV = { GA4_MEASUREMENT_ID: MEASUREMENT_ID, GA4_MP_API_SECRET: MP_SECRET };

/** throw 하면 단언으로 실패한다. */
async function sendSafely(send: () => Promise<{ sent: boolean; reason: string | null }>, label: string): Promise<{ sent: boolean; reason: string | null }> {
  let thrown: unknown = null;
  let result: { sent: boolean; reason: string | null } = { sent: true, reason: null };
  try {
    result = await send();
  } catch (error) {
    thrown = error;
  }
  expect(thrown, `${label}: send 가 throw 하지 않는다`).toBeNull();
  return result;
}

describe("TC-auto-deploy-s6-i2-redo-009 측정 이벤트와 보내는 쪽", () => {
  it("TC-auto-deploy-s6-i2-redo-009 측정 이벤트가 hypothesis 이름으로 빈칸 없이 실리고 보내는 쪽은 시험 기록을 거르며 비밀을 남기지 않는다", async () => {
    expect(MEASUREMENT_CLIENT_ID, "머리: client_id").toBe("release-runner.crossfate");
    expect(MEASUREMENT_SECRET_ENV, "머리: 비밀 환경 변수 이름").toBe("GA4_MP_API_SECRET");
    expect(SECRET_ENV_NAMES, "머리: 가릴 비밀 이름").toContain("CLOUDFLARE_API_TOKEN");
    expect(SECRET_ENV_NAMES, "머리: 가릴 비밀 이름").toContain("GA4_MP_API_SECRET");

    // (1) 끝난 꼴 옮기기
    expect(["live", "self_rollback", "halted", "rollback_failed"].map((value) => toOutcome(value as never)), "(1) toOutcome").toEqual([
      "live",
      "self_rollback",
      "failed",
      "failed",
    ]);

    // (2) 몸통
    const payload = buildMeasurementPayload([prodDeployed, prodMigration]);
    expect(payload.client_id, "(2) client_id").toBe(MEASUREMENT_CLIENT_ID);
    expect(payload.events.map((event) => event.name), "(2) 이벤트 이름 순서").toEqual(["release_deployed", "release_migration_applied"]);
    for (const event of payload.events) {
      const params = paramsOf(event);
      const names = HYPOTHESIS_PARAMS[event.name as keyof typeof HYPOTHESIS_PARAMS] ?? [];
      for (const name of names) expect(name in params, `(2) ${event.name}.${name} 칸이 있다`).toBe(true);
      for (const [name, value] of Object.entries(params)) expect(isFilled(value), `(2) ${event.name}.${name} 빈칸 없음`).toBe(true);
      expect(Number.isInteger(event.timestamp_micros), `(2) ${event.name} timestamp_micros 정수`).toBe(true);
    }

    // (3) 운영 기록만 보낸다
    const ok = fakeFetch(204);
    const sender = createGa4MeasurementSender({ env: SENDER_ENV, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: ok.fetch });
    const sent = await sendSafely(() => sender.send([prodDeployed, testDeployed, prodMigration]), "(3)");
    expect(sent, "(3) 결과").toEqual({ sent: true, reason: null });
    expect(ok.requests.length, "(3) 요청 수").toBeGreaterThan(0);
    // 요청을 몇 개로 나눠 보내도 운영 기록 둘이 몸통에 모두 실렸는지 본다.
    expect(ok.requests.flatMap((request) => bodyEvents(request).map((event) => event.name)), "(3) 몸통에 실린 운영 기록").toEqual([
      "release_deployed",
      "release_migration_applied",
    ]);
    for (const request of ok.requests) {
      expect(request.url.startsWith("https://www.google-analytics.com/mp/collect"), `(3) 주소 ${request.url}`).toBe(true);
      expect(request.url).toContain(`measurement_id=${MEASUREMENT_ID}`);
      for (const event of bodyEvents(request)) {
        expect(event.params?.env, "(3) 몸통 이벤트 env").toBe("production");
        expect(event.params?.epic, "(3) 시험 기록이 몸통에 없다").not.toBe("test-only-epic");
      }
    }

    // (4) 시험 기록만 넘기면 몸통에 시험 기록이 없다
    const before4 = ok.requests.length;
    await sendSafely(() => sender.send([testDeployed]), "(4)");
    for (const request of ok.requests.slice(before4)) {
      for (const event of bodyEvents(request)) expect(event.params?.env, "(4) 시험 기록이 몸통에 없다").not.toBe("test");
    }

    // (5) 비밀이 빠졌다
    const noSecret = fakeFetch(204);
    const missing = await sendSafely(
      () => createGa4MeasurementSender({ env: { GA4_MEASUREMENT_ID: MEASUREMENT_ID }, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: noSecret.fetch }).send([prodDeployed]),
      "(5)",
    );
    expect(missing.sent, "(5) sent").toBe(false);
    expect(isFilled(missing.reason), "(5) reason").toBe(true);
    expect(noSecret.requests, "(5) 요청이 나가지 않았다").toHaveLength(0);

    // (6) 500 응답, (7) 네트워크 throw
    for (const [label, status] of [["(6)", 500], ["(7)", "throw"]] as const) {
      const fake = fakeFetch(status);
      const result = await sendSafely(
        () => createGa4MeasurementSender({ env: SENDER_ENV, measurementEnvName: "GA4_MEASUREMENT_ID", fetch: fake.fetch }).send([prodDeployed]),
        label,
      );
      expect(result.sent, `${label} sent`).toBe(false);
      expect(isFilled(result.reason), `${label} reason`).toBe(true);
      expect(result.reason ?? "", `${label} reason 에 비밀이 없다`).not.toContain(MP_SECRET);
    }

    expect(redactSecrets(`요청 실패 ${MP_SECRET} 끝`, SENDER_ENV), "redactSecrets").not.toContain(MP_SECRET);
  });
});

// ---------------------------------------------------------------- TC-011

describe("TC-auto-deploy-s6-i2-redo-011 병합 제목과 날짜 조건 읽기", () => {
  it("TC-auto-deploy-s6-i2-redo-011 병합 커밋 제목에서 에픽 key 를, 날짜 조건 파일에서 날짜를 정한 꼴로만 읽는다", () => {
    expect(RELEASE_CONDITION_PATH, "머리: 날짜 조건 파일 경로").toBe(".planning/epics/<key>/release-condition.json");

    const subjects = [
      "Merge pull request #41 from owner/epic/auto-deploy-s6-i2-redo",
      "Merge branch 'epic/svg-css-8-280ms'",
      "fix: typo in release report",
      "Merge pull request #42 from owner/task/TASK-3",
    ];
    expect(subjects.map((subject) => parseEpicFromMergeSubject(subject)), "제목에서 읽은 에픽").toEqual([
      "auto-deploy-s6-i2-redo",
      "svg-css-8-280ms",
      null,
      null,
    ]);

    const texts = ['{"not_before": "2026-12-10", "why": "처리방침 새 판 시행일"}', '{"not_before": "12/10/2026"}', "{}", "not json"];
    const dates = texts.map((text) => {
      try {
        return parseReleaseCondition(text);
      } catch (error) {
        return `throw: ${String(error)}`;
      }
    });
    expect(dates, "날짜 조건에서 읽은 날짜").toEqual(["2026-12-10", null, null, null]);
  });
});

// ---------------------------------------------------------------- TC-012

describe("TC-auto-deploy-s6-i2-redo-012 지우거나 고치는 이관 판별", () => {
  it("TC-auto-deploy-s6-i2-redo-012 지우거나 고치는 이관 판별은 주석과 문자열 밖만 보고 확신 없는 고치기를 참으로 센다", () => {
    const destructive = [
      "ALTER TABLE results DROP COLUMN legacy_note;",
      "DROP TABLE old_results;",
      "ALTER TABLE results RENAME TO results_v1;",
      "ALTER TABLE results RENAME COLUMN a TO b;",
      "DROP INDEX idx_results_created;",
      "CREATE TABLE results_new (id TEXT PRIMARY KEY); INSERT INTO results_new SELECT id FROM results; DROP TABLE results; ALTER TABLE results_new RENAME TO results;",
      "UPDATE results SET locale = 'ko';",
    ];
    const additive = [
      "CREATE TABLE release_notes (id INTEGER PRIMARY KEY);",
      "CREATE INDEX idx_notes ON release_notes(id);",
      "ALTER TABLE release_notes ADD COLUMN body TEXT;",
      "-- DROP TABLE results\nCREATE TABLE a (id INTEGER);",
      "CREATE TABLE notes (body TEXT DEFAULT 'DROP TABLE results'); /* DROP COLUMN x */",
    ];

    expect(destructive.map((sql) => isDestructiveMigration(sql)), "참 기대 일곱").toEqual(destructive.map(() => true));
    expect(additive.map((sql) => isDestructiveMigration(sql)), "거짓 기대 다섯").toEqual(additive.map(() => false));
  });
});

// ---------------------------------------------------------------- TC-013

const TEST_CONFIG = {
  productionOrigin: "https://crossfate.app",
  previewOrigin: "https://preview.crossfate.test",
  previewEnv: "preview",
  d1: { production: "d1-prod-0001", preview: "d1-preview-0001" },
} as unknown as ReleaseConfig;

interface DoctorCase {
  name: string;
  env: Record<string, string | undefined>;
  whoami?: boolean;
  configAccountId?: string | null;
  permissions?: Partial<{ workersWrite: boolean; d1Write: boolean }>;
  previewDatabaseId?: string | null;
  config?: ReleaseConfig;
  missing: string[];
  lines?: string[];
  permissionCalls?: number;
}

const BASE_ENV = { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT, GA4_MP_API_SECRET: MP_SECRET };

describe("TC-auto-deploy-s6-i2-redo-013 사전 점검 다섯 항목", () => {
  it("TC-auto-deploy-s6-i2-redo-013 사전 점검은 다섯 항목을 정한 순서로 보고 인증이 없으면 권한을 묻지 않으며 측정 비밀이 없으면 경고만 낸다", async () => {
    const withoutSecret: Record<string, string | undefined> = { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT };
    const cases: DoctorCase[] = [
      { name: "(1) 기본", env: BASE_ENV, missing: [], lines: ["deploy_doctor ok"] },
      { name: "(2) 측정 비밀 없음", env: withoutSecret, missing: [], lines: ["deploy_doctor ok", "deploy_doctor warn=측정 기록 비밀"] },
      { name: "(3) 인증·계정 id 없음", env: {}, whoami: false, configAccountId: null, missing: ["wrangler 인증", "계정 id"], permissionCalls: 0 },
      { name: "(4) Workers 쓰기 권한 없음", env: BASE_ENV, permissions: { workersWrite: false }, missing: ["Workers 쓰기 권한"] },
      { name: "(5) D1 쓰기 권한 없음", env: BASE_ENV, permissions: { d1Write: false }, missing: ["D1 쓰기 권한"] },
      { name: "(6) 권한 둘 다 없음", env: BASE_ENV, permissions: { workersWrite: false, d1Write: false }, missing: ["Workers 쓰기 권한", "D1 쓰기 권한"] },
      { name: "(7) 미리보기 D1 id 자리 표시", env: BASE_ENV, previewDatabaseId: "TODO", missing: ["미리보기 설정"] },
      { name: "(8) 미리보기 주소 자리 표시", env: BASE_ENV, config: { ...TEST_CONFIG, previewOrigin: "<preview-origin>" }, missing: ["미리보기 설정"] },
      {
        name: "(9) 계정 id 없고 권한도 없음",
        env: { CLOUDFLARE_API_TOKEN: TOKEN },
        configAccountId: null,
        permissions: { workersWrite: false, d1Write: false },
        missing: ["계정 id"],
        permissionCalls: 0,
      },
    ];

    for (const item of cases) {
      let permissionCalls = 0;
      const checkPermissions = async (): Promise<PermissionCheck> => {
        permissionCalls += 1;
        return { workersWrite: item.permissions?.workersWrite ?? true, d1Write: item.permissions?.d1Write ?? true, method: "token_policy" };
      };
      const result = await checkDeployCredentials(item.env, {
        whoami: async () => item.whoami ?? false,
        configAccountId: item.configAccountId === undefined ? null : item.configAccountId,
        checkPermissions,
        config: item.config ?? TEST_CONFIG,
        previewDatabaseId: item.previewDatabaseId === undefined ? "d1-preview-0001" : item.previewDatabaseId,
      });
      const lines = formatDoctor(result);

      expect(result.ok, `${item.name}: ok`).toBe(item.missing.length === 0);
      expect(result.missing, `${item.name}: missing`).toEqual(item.missing);
      if (item.lines !== undefined) expect(lines, `${item.name}: 줄`).toEqual(item.lines);
      expect(
        lines.filter((line) => line.startsWith("deploy_doctor missing=")),
        `${item.name}: 빠진 항목 줄 순서`,
      ).toEqual(item.missing.map((name) => `deploy_doctor missing=${name}`));
      if (item.permissionCalls !== undefined) expect(permissionCalls, `${item.name}: checkPermissions 부른 수`).toBe(item.permissionCalls);
      for (const line of lines) {
        expect(line, `${item.name}: 토큰이 줄에 없다`).not.toContain(TOKEN);
        expect(line, `${item.name}: 측정 비밀이 줄에 없다`).not.toContain(MP_SECRET);
      }
    }

    const placeholders: Array<string | null | undefined> = ["", null, undefined, "TODO", "<preview-origin>", "REPLACE_ME", "https://preview.crossfate.test", "d1-preview-0001"];
    expect(placeholders.map((value) => isPlaceholder(value)), "isPlaceholder").toEqual([true, true, true, true, true, true, false, false]);
  });
});

// ---------------------------------------------------------------- TC-014

const ORIGIN = "https://crossfate.app";

/** 시각 `t` 를 쥔 시계, `t` 를 옮기는 sleep, 받은 주소와 그 경로의 바퀴 번호를 모으고 규칙대로 답하는 probe. */
function watchWorld(rule: (path: string, round: number) => number | null) {
  let t = Date.UTC(2026, 10, 19, 0, 0, 0);
  const urls: string[] = [];
  const rounds = new Map<string, number>();
  return {
    urls,
    deps: {
      origin: ORIGIN,
      clock: { now: () => new Date(t) },
      sleep: async (waitMs: number): Promise<void> => {
        t += waitMs;
      },
      probe: {
        get: async (url: string): Promise<number | null> => {
          urls.push(url);
          const path = url.startsWith(ORIGIN) ? url.slice(ORIGIN.length) : url;
          const round = rounds.get(path) ?? 0;
          rounds.set(path, round + 1);
          return rule(path, round);
        },
      },
    },
  };
}

describe("TC-auto-deploy-s6-i2-redo-014 운영 감시 상한", () => {
  it("TC-auto-deploy-s6-i2-redo-014 운영 감시는 5xx 가 두 건 이상이고 비율이 상한을 넘을 때만 멈추고 경로 하나가 계속 5xx 면 둘째 바퀴 안에 멈춘다", async () => {
    expect(WATCH_MIN_ERRORS, "머리: 최소 5xx 수").toBe(2);
    expect(WATCH_MIN_REQUESTS, "머리: 최소 요청 수").toBe(6);
    expect(WATCH_MAX_5XX_RATIO, "머리: 5xx 상한").toBe(0.05);
    expect(WATCH_INTERVAL_MS, "머리: 바퀴 간격").toBe(30_000);
    expect(WATCH_WINDOW_MS, "머리: 감시 창").toBe(600_000);
    expect(WATCH_PATHS.length, "머리: 감시 경로 수").toBe(3);
    expect(WATCH_PATHS[0], "머리: 첫 감시 경로").toBe("/");
    expect(WATCH_REQUEST_TIMEOUT_MS, "전제: 감시 요청 시간 제한").toBe(10_000);

    const n = WATCH_PATHS.length;
    const second = WATCH_PATHS[1] as string;
    const realStart = Date.now();

    const always = watchWorld(() => 200);
    const resultA = await watchProduction(always.deps);
    expect(resultA.breached, "(가) breached").toBe(false);
    expect(resultA.serverErrors, "(가) serverErrors").toBe(0);

    const firstOnly = watchWorld((path, round) => (path === "/" && round === 0 ? 500 : 200));
    const resultB = await watchProduction(firstOnly.deps);
    expect(resultB.breached, "(나) breached").toBe(false);
    expect(resultB.serverErrors, "(나) serverErrors").toBe(1);

    const rootDown = watchWorld((path) => (path === "/" ? 500 : 200));
    const resultC = await watchProduction(rootDown.deps);
    expect(resultC.breached, "(다) breached").toBe(true);
    expect(resultC.breachedAt, "(다) breachedAt").not.toBeNull();
    expect(resultC.requests, "(다) requests 하한").toBeGreaterThanOrEqual(WATCH_MIN_REQUESTS);
    expect(resultC.requests, "(다) requests 상한").toBeLessThanOrEqual(2 * n);

    const firstRound = watchWorld((path, round) => (round === 0 && (path === "/" || path === second) ? 500 : 200));
    const resultD = await watchProduction(firstRound.deps);
    expect(resultD.breached, "(라) breached").toBe(true);
    expect(resultD.serverErrors, "(라) serverErrors").toBe(2);
    expect(resultD.requests, "(라) requests 상한").toBeLessThanOrEqual(2 * n);

    const allowed = WATCH_PATHS.map((path) => `${ORIGIN}${path}`);
    for (const world of [always, firstOnly, rootDown, firstRound]) {
      for (const url of world.urls) expect(allowed, `받은 주소 ${url}`).toContain(url);
    }
    expect(Date.now() - realStart, "실제 시간을 기다리지 않는다").toBeLessThan(5_000);
  });
});
