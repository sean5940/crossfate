import { describe, expect, it } from "vitest";

import { createReleaseTestWorld } from "../../../test-support/release.ts";
import {
  AGENTS_RELEASE_RULES,
  AGENTS_RETIRED_RULES,
  AGENTS_RULES_DECIDED_ON,
} from "../agents-rules.ts";
import { SMOKE_CHECK_LABELS_KO } from "../preview-smoke.ts";
import { ON_TIME_LIMIT_SECONDS } from "../records.ts";
import { SECRET_ENV_NAMES } from "../redact.ts";
import { RELEASE_OUTCOME_LABELS_KO, RELEASE_STEP_LABELS_KO } from "../types.ts";
import {
  WATCH_INTERVAL_MS,
  WATCH_MAX_5XX_RATIO,
  WATCH_MIN_ERRORS,
  WATCH_MIN_REQUESTS,
  WATCH_PATHS,
  WATCH_WINDOW_MS,
} from "../watch.ts";

describe("release shared values", () => {
  it("step and outcome labels match ADR-0043 section 6", () => {
    expect(RELEASE_STEP_LABELS_KO).toEqual({
      doctor: "사전 점검",
      build: "빌드",
      preview_deploy: "미리보기 배포",
      preview_smoke: "미리보기 스모크",
      rewind_point: "되감기 지점 기록",
      migrate: "이관 적용",
      promote: "운영 반영",
      watch: "운영 감시",
      rollback: "코드 되돌림",
      candidate_upload: "트래픽 없는 운영 버전 올리기",
      production_read: "운영 판과 남은 이관 읽기",
      expect_check: "승인 값 대조",
    });
    expect(RELEASE_OUTCOME_LABELS_KO).toEqual({
      live: "운영 반영 끝",
      halted: "중간 멈춤",
      self_rollback: "스스로 되돌림",
      rollback_failed: "되돌림 실패",
    });
    expect(SMOKE_CHECK_LABELS_KO).toEqual({
      home: "홈",
      result: "결과 화면",
      checkout: "결제 화면",
      checkout_purchase_button: "결제 화면 구매 버튼",
    });
  });

  it("watch constants and paths are fixed", () => {
    expect(WATCH_WINDOW_MS).toBe(600_000);
    expect(WATCH_INTERVAL_MS).toBe(30_000);
    expect(WATCH_MAX_5XX_RATIO).toBe(0.05);
    expect(WATCH_MIN_REQUESTS).toBe(6);
    expect(WATCH_MIN_ERRORS).toBe(2);
    expect(WATCH_PATHS.length).toBeGreaterThanOrEqual(3);
    expect(WATCH_PATHS).toContain("/");
  });

  it("time limit, secret names and agents rules are fixed", () => {
    expect(ON_TIME_LIMIT_SECONDS).toBe(600);
    expect(SECRET_ENV_NAMES).toEqual(["CLOUDFLARE_API_TOKEN", "GA4_MP_API_SECRET"]);
    expect(AGENTS_RULES_DECIDED_ON).toBe("2026-11-26");
    expect(AGENTS_RELEASE_RULES).toEqual([
      "운영 승인 관문(release.promote_gate)을 켠 동안에는 사람이 승인한 뒤에 하네스 프로젝트 실행이 운영 D1 이관과 운영 배포를 잇는다. 에픽 S6 는 스스로 배포하지 않는다.",
      "관문을 켠 동안에는 release:run·cf:deploy·opennextjs-cloudflare deploy 를 손이나 감시 세션이 직접 돌리지 않는다. 사람 승인을 건너뛰고 운영에 올라가기 때문이다.",
      "관문을 끈 동안에는 release.json target 이 cloudflare-workers 인 에픽을 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포로 잇는다.",
      "S6 와 프로젝트 실행 밖에서 손으로 도는 d1:remote 는 사용자 승인 뒤에만 한다. 관문을 끈 동안의 손 cf:deploy 도 같다.",
      "관문을 켠 뒤에도 새로 여는 에픽의 release.json 은 target 을 cloudflare-workers 로 적고 이관이 있으면 db_migrations 에 적는다.",
      "조기 중단 때는 release.json target 을 none 으로 돌려 사용자 승인 배포로 돌아간다.",
    ]);
    expect(AGENTS_RETIRED_RULES).toEqual([
      "운영 배포(`cf:deploy`)와 운영 D1 반영(`d1:remote`)은 사용자 승인을 받은 뒤에 에이전트가 실행한다. 승인 없이 실행하지 않는다(2026-09-25 사용자 결정).",
      "release.json target 이 cloudflare-workers 인 에픽은 main 병합 뒤 S6 가 사용자 승인 없이 운영 D1 이관과 운영 배포를 잇는다.",
    ]);
  });
});

describe("createReleaseTestWorld", () => {
  it("starts with the default production state", async () => {
    const world = createReleaseTestWorld();
    expect(await world.target.activeDeployment()).toMatchObject({ commit: "before" });
    expect(await world.target.listPendingMigrations("production")).toEqual([]);
    expect(world.target.rewinds()).toBe(0);
    expect(world.input()).toMatchObject({ mergeCommit: "merge", declaredMigrations: [] });
  });

  it("applies pending migrations in order and shrinks the list", async () => {
    const world = createReleaseTestWorld({ pending: ["0001_a.sql", "0002_b.sql"] });
    expect(await world.target.listPendingMigrations("production")).toHaveLength(2);
    expect(await world.target.applyMigrations("production")).toEqual({ ok: true, error: null });
    expect(await world.target.listPendingMigrations("production")).toEqual([]);
  });

  it("stops at the failing migration", async () => {
    const world = createReleaseTestWorld({
      pending: ["0001_a.sql", "0002_b.sql", "0003_c.sql"],
      failMigration: "0002_b.sql",
    });
    const result = await world.target.applyMigrations("production");
    expect(result.ok).toBe(false);
    expect(result.error).toContain("0002_b.sql");
    expect(await world.target.listPendingMigrations("production")).toEqual(["0002_b.sql", "0003_c.sql"]);
  });

  it("throws from recordRewindPoint when asked to", async () => {
    const world = createReleaseTestWorld({ failRewindPoint: true });
    await expect(world.target.recordRewindPoint()).rejects.toThrow();
  });

  it("returns a bookmark otherwise", async () => {
    const world = createReleaseTestWorld();
    expect(await world.target.recordRewindPoint()).not.toBe("");
  });

  it("activate goes back to the previous deployment after promote", async () => {
    const world = createReleaseTestWorld();
    const before = await world.target.activeDeployment();
    const promoted = await world.target.promote("c");
    expect(promoted.commit).toBe("c");
    expect((await world.target.activeDeployment()).commit).toBe("c");
    await world.target.activate(before.versionId);
    expect(await world.target.activeDeployment()).toEqual(before);
  });

  it("call times never go backwards and sleep moves the clock", async () => {
    const world = createReleaseTestWorld();
    await world.target.whoami();
    await world.target.deployPreview("c");
    await world.deps.sleep(30_000);
    await world.target.promote("c");
    const times = world.target.calls().map((call) => Date.parse(call.at));
    expect(times).toHaveLength(3);
    for (let i = 1; i < times.length; i += 1) {
      expect(times[i]).toBeGreaterThan(times[i - 1] as number);
    }
    expect(world.target.calls().map((call) => [call.method, call.stage])).toEqual([
      ["whoami", null],
      ["deployPreview", "preview"],
      ["promote", "production"],
    ]);
    expect((times[2] as number) - (times[1] as number)).toBeGreaterThanOrEqual(30_000);
    expect(world.target.previewDeploys()).toBe(1);
  });

  it("counts watch rounds per path", async () => {
    const seen: Array<[string, number]> = [];
    const world = createReleaseTestWorld({
      prodStatus: (path, round) => {
        seen.push([path, round]);
        return round === 1 ? 503 : 200;
      },
    });
    expect(await world.deps.probe.get("https://crossfate.app/")).toBe(200);
    expect(await world.deps.probe.get("https://crossfate.app/guides")).toBe(200);
    expect(await world.deps.probe.get("https://crossfate.app/")).toBe(503);
    expect(seen).toEqual([
      ["/", 0],
      ["/guides", 0],
      ["/", 1],
    ]);
  });

  it("smoke observations use the defaults and overrides", async () => {
    const base = createReleaseTestWorld();
    expect(await base.deps.smoke.observe("https://x")).toEqual({
      home: { status: 200 },
      result: { status: 200 },
      checkout: { status: 200, purchaseButtonVisible: true },
    });
    const changed = createReleaseTestWorld({ smoke: { checkout: 500, purchaseButtonVisible: false } });
    expect((await changed.deps.smoke.observe("https://x")).checkout).toEqual({
      status: 500,
      purchaseButtonVisible: false,
    });
  });
});
