// @vitest-environment node

/**
 * 순수 함수 인수 테스트(TC-auto-deploy-s6-009~012, oracle: integration).
 * `evaluateSmoke`·`watchProduction`·`serverErrorRatio`·`checkDeployCredentials`·`formatDoctor`·`onTime`·
 * `migrationSequence`·`formatRecordLine`·`renderReleaseReport` 를 입력만으로 부른다. `runRelease` 는 견주지 않는다.
 * 머리 단언은 각 TC 가 쓰는 TASK-0a 값만 견준다. 실제 시간을 기다리지 않는다.
 */

import { describe, expect, it } from "vitest";

import { checkDeployCredentials, formatDoctor } from "@/scripts/release/doctor";
import { SMOKE_CHECK_LABELS_KO, evaluateSmoke, type SmokeObservations } from "@/scripts/release/preview-smoke";
import {
  ON_TIME_LIMIT_SECONDS,
  formatRecordLine,
  migrationSequence,
  onTime,
  renderReleaseReport,
  type ReleaseDeployedRecord,
  type ReleaseMigrationRecord,
} from "@/scripts/release/records";
import type { ReleaseOutcome } from "@/scripts/release/types";
import {
  WATCH_INTERVAL_MS,
  WATCH_MAX_5XX_RATIO,
  WATCH_MIN_REQUESTS,
  WATCH_PATHS,
  WATCH_WINDOW_MS,
  serverErrorRatio,
  watchProduction,
  type WatchSample,
} from "@/scripts/release/watch";

import { M_ADD, M_DROP, TOKEN, reportLabels, reportValue } from "./support/run-world";

// ---------------------------------------------------------------- TC-009

const OK_OBSERVATIONS: SmokeObservations = {
  home: { status: 200 },
  result: { status: 200 },
  checkout: { status: 200, purchaseButtonVisible: true },
};

function observed(change: {
  home?: number | null;
  result?: number | null;
  checkout?: number | null;
  purchaseButtonVisible?: boolean;
}): SmokeObservations {
  return {
    home: { status: change.home === undefined ? 200 : change.home },
    result: { status: change.result === undefined ? 200 : change.result },
    checkout: {
      status: change.checkout === undefined ? 200 : change.checkout,
      purchaseButtonVisible: change.purchaseButtonVisible ?? true,
    },
  };
}

function expectSmokeLabels(): void {
  expect(SMOKE_CHECK_LABELS_KO, "머리: 확인 넷의 표지").toEqual({
    home: "홈",
    result: "결과 화면",
    checkout: "결제 화면",
    checkout_purchase_button: "결제 화면 구매 버튼",
  });
}

const SMOKE_IDS = ["home", "result", "checkout", "checkout_purchase_button"];

describe("TC-auto-deploy-s6-009 스모크 판정", () => {
  it("TC-auto-deploy-s6-009 기준 관측값은 확인 넷이 모두 ok 이고 순서가 정해져 있다", () => {
    expectSmokeLabels();
    const checks = evaluateSmoke(OK_OBSERVATIONS);

    expect(checks.map((check) => check.id)).toEqual(SMOKE_IDS);
    expect(checks.map((check) => check.ok)).toEqual([true, true, true, true]);
  });

  const failures: Array<{ name: string; observations: SmokeObservations; ok: boolean[] }> = [
    { name: "구매 버튼이 안 보이면 넷째만 실패다", observations: observed({ purchaseButtonVisible: false }), ok: [true, true, true, false] },
    { name: "홈 500 은 첫째만 실패다", observations: observed({ home: 500 }), ok: [false, true, true, true] },
    { name: "홈 404 는 실패가 아니다", observations: observed({ home: 404 }), ok: [true, true, true, true] },
    { name: "홈 499 는 실패가 아니다", observations: observed({ home: 499 }), ok: [true, true, true, true] },
    { name: "결과 화면 응답 없음은 둘째만 실패다", observations: observed({ result: null }), ok: [true, false, true, true] },
    { name: "결제 화면 502 는 셋째만 실패다", observations: observed({ checkout: 502 }), ok: [true, true, false, true] },
  ];

  for (const item of failures) {
    it(`TC-auto-deploy-s6-009 ${item.name}`, () => {
      expectSmokeLabels();
      const checks = evaluateSmoke(item.observations);

      expect(checks.map((check) => check.id)).toEqual(SMOKE_IDS);
      expect(checks.map((check) => check.ok)).toEqual(item.ok);
    });
  }

  it("TC-auto-deploy-s6-009 결제 화면 응답 없음과 구매 버튼 없음이 함께면 셋째와 넷째가 실패이고 처음 실패한 확인은 결제 화면이다", () => {
    expectSmokeLabels();
    const checks = evaluateSmoke(observed({ checkout: null, purchaseButtonVisible: false }));

    expect(checks.map((check) => check.id)).toEqual(SMOKE_IDS);
    expect(checks.map((check) => check.ok)).toEqual([true, true, false, false]);
    expect(checks.find((check) => !check.ok)?.id).toBe("checkout");
  });
});

// ---------------------------------------------------------------- TC-010

const ORIGIN = "https://prod.test";

function expectWatchConstants(): void {
  expect(WATCH_WINDOW_MS, "머리: 감시 창").toBe(600_000);
  expect(WATCH_INTERVAL_MS, "머리: 바퀴 간격").toBe(30_000);
  expect(WATCH_MAX_5XX_RATIO, "머리: 5xx 상한").toBe(0.05);
  expect(WATCH_MIN_REQUESTS, "머리: 최소 요청 수").toBe(6);
  expect(WATCH_PATHS, "머리: 감시 경로").toContain("/");
  expect(WATCH_PATHS.length, "머리: 감시 경로 수").toBeGreaterThanOrEqual(3);
}

function sample(status: number | null): WatchSample {
  return { at: "2026-11-19T00:00:00.000Z", path: "/", status };
}

/** 시각 `t` 를 쥔 시계, `t` 를 앞으로 옮기는 sleep, 규칙대로 답하는 probe 를 한 벌로 만든다. */
function watchWorld(rule: (path: string, indexOfPath: number) => number | null) {
  let t = Date.UTC(2026, 10, 19, 0, 0, 0);
  const sleeps: number[] = [];
  const urls: string[] = [];
  const counts = new Map<string, number>();
  return {
    sleeps,
    urls,
    deps: {
      origin: ORIGIN,
      clock: { now: () => new Date(t) },
      sleep: async (waitMs: number): Promise<void> => {
        sleeps.push(waitMs);
        t += waitMs;
      },
      probe: {
        get: async (url: string): Promise<number | null> => {
          urls.push(url);
          const path = url.startsWith(ORIGIN) ? url.slice(ORIGIN.length) : url;
          const index = counts.get(path) ?? 0;
          counts.set(path, index + 1);
          return rule(path, index);
        },
      },
    },
  };
}

describe("TC-auto-deploy-s6-010 운영 감시", () => {
  it("TC-auto-deploy-s6-010 5xx 비율은 응답 없음과 500 이상만 센다", () => {
    expectWatchConstants();

    expect(serverErrorRatio([])).toBe(0);
    expect(serverErrorRatio([...Array.from({ length: 19 }, () => sample(200)), sample(500)])).toBeCloseTo(0.05, 10);
    expect(serverErrorRatio([sample(500), sample(null), sample(200), sample(200)])).toBeCloseTo(0.5, 10);
    expect(serverErrorRatio([sample(499), sample(404), sample(200)])).toBe(0);
  });

  it("TC-auto-deploy-s6-010 (가) 늘 200 이면 창을 끝까지 읽고 넘지 않는다", async () => {
    expectWatchConstants();
    const world = watchWorld(() => 200);
    const result = await watchProduction(world.deps);
    const n = WATCH_PATHS.length;

    expect(result.breached).toBe(false);
    expect(result.breachedAt).toBeNull();
    expect(result.serverErrors).toBe(0);
    expect(result.ratio).toBe(0);
    expect(result.requests, "요청 수는 probe 가 받은 수와 같다").toBe(world.urls.length);
    expect(result.requests % n, "요청 수는 경로 수의 배수다").toBe(0);
    expect(result.requests / n, "바퀴 수").toBeGreaterThanOrEqual(19);
    expect(result.requests / n, "바퀴 수").toBeLessThanOrEqual(21);
    const allowed = WATCH_PATHS.map((path) => `${ORIGIN}${path}`);
    for (const url of world.urls) expect(allowed, `받은 주소 ${url}`).toContain(url);
    expect(world.sleeps.reduce((sum, value) => sum + value, 0), "sleep 합").toBeLessThanOrEqual(WATCH_WINDOW_MS);
  });

  it("TC-auto-deploy-s6-010 (나) 홈만 늘 500 이면 첫 두 바퀴 안에 넘어 멈춘다", async () => {
    expectWatchConstants();
    const world = watchWorld((path) => (path === "/" ? 500 : 200));
    const result = await watchProduction(world.deps);
    const n = WATCH_PATHS.length;

    expect(result.breached).toBe(true);
    expect(result.breachedAt).not.toBeNull();
    expect(result.requests).toBeGreaterThanOrEqual(6);
    expect(result.requests).toBeLessThanOrEqual(2 * n);
    expect(result.ratio).toBeGreaterThan(0.05);
  });

  it("TC-auto-deploy-s6-010 (다) 응답이 늘 없으면 넘어서 멈춘다", async () => {
    expectWatchConstants();
    const world = watchWorld(() => null);
    const result = await watchProduction(world.deps);

    expect(result.breached).toBe(true);
  });

  it("TC-auto-deploy-s6-010 (라) 홈의 열다섯째 요청 하나만 500 이면 넘지 않고 오류 하나로 센다", async () => {
    expectWatchConstants();
    const world = watchWorld((path, index) => (path === "/" && index === 14 ? 500 : 200));
    const result = await watchProduction(world.deps);

    expect(result.breached).toBe(false);
    expect(result.serverErrors).toBe(1);
  });
});

// ---------------------------------------------------------------- TC-011

const ACCOUNT = "acct-test";

describe("TC-auto-deploy-s6-011 사전 점검", () => {
  const cases: Array<{
    name: string;
    env: Record<string, string | undefined>;
    whoami: boolean;
    configAccountId: string | null;
    missing: string[];
    lines: string[];
  }> = [
    { name: "(1) 토큰과 계정 id 가 환경에 있다", env: { CLOUDFLARE_API_TOKEN: TOKEN, CLOUDFLARE_ACCOUNT_ID: ACCOUNT }, whoami: false, configAccountId: null, missing: [], lines: ["deploy_doctor ok"] },
    { name: "(2) 환경이 비었다", env: {}, whoami: false, configAccountId: null, missing: ["wrangler 인증", "계정 id"], lines: ["deploy_doctor missing=wrangler 인증", "deploy_doctor missing=계정 id"] },
    { name: "(3) 환경 값이 빈 글이다", env: { CLOUDFLARE_API_TOKEN: "", CLOUDFLARE_ACCOUNT_ID: "" }, whoami: false, configAccountId: null, missing: ["wrangler 인증", "계정 id"], lines: ["deploy_doctor missing=wrangler 인증", "deploy_doctor missing=계정 id"] },
    { name: "(4) 계정 id 만 있다", env: { CLOUDFLARE_ACCOUNT_ID: ACCOUNT }, whoami: false, configAccountId: null, missing: ["wrangler 인증"], lines: ["deploy_doctor missing=wrangler 인증"] },
    { name: "(5) 토큰만 있다", env: { CLOUDFLARE_API_TOKEN: TOKEN }, whoami: false, configAccountId: null, missing: ["계정 id"], lines: ["deploy_doctor missing=계정 id"] },
    { name: "(6) 환경은 비었고 wrangler 로그인과 설정 파일 계정 id 가 있다", env: {}, whoami: true, configAccountId: "acct-from-config", missing: [], lines: ["deploy_doctor ok"] },
  ];

  // 사전 점검이 권한·미리보기 설정을 더 보게 된 뒤에도(ADR-0058 2.6) 이 TC 가 보는 인증·계정 id 판정만 남도록
  // 권한은 둘 다 참, 설정은 자리 표시가 아닌 값, 측정 비밀은 넣어 둔다. 기대값(빠진 이름과 그 순서)은 그대로다.
  const doctorConfig = {
    productionOrigin: "https://crossfate.app",
    previewOrigin: "https://crossfate-preview.test",
    previewEnv: "preview",
    productionWorker: "crossfate",
    d1: { production: "crossfate-db", preview: "crossfate-preview-db" },
  };

  for (const item of cases) {
    it(`TC-auto-deploy-s6-011 ${item.name}`, async () => {
      expect(TOKEN, "머리: 시험 토큰 값").toBe("token-test-0123456789");
      const result = await checkDeployCredentials(
        { ...item.env, GA4_MP_API_SECRET: "mp-secret-test-0123456789" },
        {
          whoami: async () => item.whoami,
          configAccountId: item.configAccountId,
          checkPermissions: async () => ({ workersWrite: true, d1Write: true, method: "token_policy" as const }),
          config: doctorConfig,
          previewDatabaseId: "d1-preview-0001",
        },
      );
      const lines = formatDoctor(result);

      expect(result).toMatchObject({ ok: item.missing.length === 0, missing: item.missing });
      expect(lines).toEqual(item.lines);
      for (const line of lines) expect(line).not.toContain(TOKEN);
    });
  }
});

// ---------------------------------------------------------------- TC-012

const M0 = Date.parse("2026-11-19T00:00:00.000Z");
const at = (seconds: number): string => new Date(M0 + seconds * 1000).toISOString();

const LIVE: ReleaseDeployedRecord = {
  record: "release_deployed",
  mergeCommit: "merge",
  mergeCommitAt: at(0),
  previewSmokePassedAt: at(120),
  prodLiveAt: at(300),
  finishedAt: at(900),
  humanApprovals: 0,
  outcome: "live",
  on_time: "yes",
  elapsedSeconds: 300,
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
};

const LIVE_MIGRATION: ReleaseMigrationRecord = {
  record: "release_migration_applied",
  mergeCommit: "merge",
  rewindPoint: "bookmark-1",
  rewindPointAt: at(150),
  pending: [M_DROP, M_ADD],
  applied: [M_DROP, M_ADD],
  failed: null,
  appliedAt: at(200),
  declaredCount: 2,
  declared: "yes",
  sequence: "clean",
};

const HALTED: ReleaseDeployedRecord = {
  ...LIVE,
  previewSmokePassedAt: at(120),
  prodLiveAt: null,
  finishedAt: at(210),
  outcome: "halted",
  on_time: "no",
  elapsedSeconds: null,
  failedStep: "이관 적용",
  reason: `이관 ${M_ADD} 적용에 실패했다`,
  versionId: null,
  previousVersionId: null,
  steps: LIVE.steps.slice(0, 6),
  watch: null,
};

const HALTED_MIGRATION: ReleaseMigrationRecord = {
  ...LIVE_MIGRATION,
  applied: [M_DROP],
  failed: M_ADD,
  appliedAt: null,
  sequence: "halted",
};

const ROLLED_BACK: ReleaseDeployedRecord = {
  ...LIVE,
  finishedAt: at(460),
  outcome: "self_rollback",
  on_time: "no",
  rolledBackAt: at(400),
  steps: [...LIVE.steps.slice(0, 7), { step: "watch", endedAt: at(380) }, { step: "rollback", endedAt: at(400) }],
  watch: { requests: 12, serverErrors: 12 },
};

const REPORT_HEAD = [
  "병합 커밋 시각",
  "미리보기 스모크 통과 시각",
  "되감기 지점 기록 시각",
  "북마크 값",
  "적용한 이관",
  "이관 적용 시각",
  "운영 반영 끝 시각",
  "사람 승인 기록 수",
  "끝난 꼴",
];

const sinceM0 = (seconds: number): { outcome: ReleaseOutcome; humanApprovals: number; mergeCommitAt: string; prodLiveAt: string | null } => ({
  outcome: "live",
  humanApprovals: 0,
  mergeCommitAt: at(0),
  prodLiveAt: at(seconds),
});

describe("TC-auto-deploy-s6-012 기록과 리포트", () => {
  it("TC-auto-deploy-s6-012 onTime 은 live 이고 승인 0 이고 600초 이하일 때만 yes 다", () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);

    const results = [
      onTime(sinceM0(600)),
      onTime(sinceM0(601)),
      onTime({ ...sinceM0(60), humanApprovals: 1 }),
      onTime({ ...sinceM0(60), outcome: "halted" }),
      onTime({ ...sinceM0(60), outcome: "self_rollback" }),
      onTime({ ...sinceM0(60), outcome: "rollback_failed" }),
      onTime({ ...sinceM0(0), prodLiveAt: null }),
    ];

    expect(results).toEqual(["yes", "no", "no", "no", "no", "no", "no"]);
  });

  it("TC-auto-deploy-s6-012 migrationSequence 는 unbookmarked, violation, halted, clean 순으로 먼저 맞는 값이다", () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const both = [M_DROP, M_ADD];

    const results = [
      migrationSequence({ rewindPoint: "bm", pending: both, applied: both, codeAlreadyLive: false }),
      migrationSequence({ rewindPoint: "bm", pending: both, applied: [M_DROP], codeAlreadyLive: false }),
      migrationSequence({ rewindPoint: null, pending: both, applied: [], codeAlreadyLive: false }),
      migrationSequence({ rewindPoint: null, pending: both, applied: [M_DROP], codeAlreadyLive: false }),
      migrationSequence({ rewindPoint: "bm", pending: both, applied: both, codeAlreadyLive: true }),
      migrationSequence({ rewindPoint: null, pending: both, applied: [M_DROP], codeAlreadyLive: true }),
      migrationSequence({ rewindPoint: "bm", pending: both, applied: [M_DROP], codeAlreadyLive: true }),
    ];

    expect(results).toEqual(["clean", "halted", "halted", "unbookmarked", "violation", "unbookmarked", "violation"]);
  });

  const recordCases: Array<{ name: string; record: ReleaseDeployedRecord | ReleaseMigrationRecord }> = [
    { name: "끝까지 간 차례의 배포 기록", record: LIVE },
    { name: "끝까지 간 차례의 이관 기록", record: LIVE_MIGRATION },
    { name: "이관에서 멈춘 차례의 배포 기록", record: HALTED },
    { name: "이관에서 멈춘 차례의 이관 기록", record: HALTED_MIGRATION },
    { name: "스스로 되돌린 차례의 배포 기록", record: ROLLED_BACK },
  ];

  for (const item of recordCases) {
    it(`TC-auto-deploy-s6-012 formatRecordLine: ${item.name}은 줄바꿈 없는 JSON 한 줄이다`, () => {
      expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
      const line = formatRecordLine(item.record);

      expect(line).not.toContain("\n");
      expect(JSON.parse(line)).toEqual(item.record);
    });
  }

  it("TC-auto-deploy-s6-012 끝까지 간 차례의 리포트는 정한 표지 아홉 줄이 순서대로 나온다", () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const report = renderReleaseReport(LIVE, LIVE_MIGRATION);

    for (const line of report) expect(line, "줄 꼴").toMatch(/^- .+: .*/);
    expect(reportLabels(report).slice(0, 9)).toEqual(REPORT_HEAD);
  });

  it("TC-auto-deploy-s6-012 이관 기록이 없으면 북마크 값·적용한 이관·이관 적용 시각 값이 없음이다", () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const report = renderReleaseReport(LIVE, null);

    expect(reportLabels(report).slice(0, 9)).toEqual(REPORT_HEAD);
    expect(reportValue(report, "북마크 값")).toBe("없음");
    expect(reportValue(report, "적용한 이관")).toBe("없음");
    expect(reportValue(report, "이관 적용 시각")).toBe("없음");
  });

  it("TC-auto-deploy-s6-012 이관에서 멈춘 차례의 리포트는 실패 단계와 실패한 이관 줄을 더한다", () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const report = renderReleaseReport(HALTED, HALTED_MIGRATION);

    expect(reportLabels(report).slice(0, 9)).toEqual(REPORT_HEAD);
    expect(report).toContain("- 실패 단계: 이관 적용");
    expect(reportValue(report, "실패한 이관")).toBe(M_ADD);
  });

  it("TC-auto-deploy-s6-012 스스로 되돌린 차례의 리포트는 돌린 시각과 스스로 되돌림 줄을 더한다", () => {
    expect(ON_TIME_LIMIT_SECONDS, "머리: 제때 한도(초)").toBe(600);
    const report = renderReleaseReport(ROLLED_BACK, LIVE_MIGRATION);

    expect(reportLabels(report).slice(0, 9)).toEqual(REPORT_HEAD);
    expect(reportValue(report, "돌린 시각")).not.toBeNull();
    expect(report).toContain("- 스스로 되돌림: 예");
  });
});
