// @vitest-environment node
/**
 * 운영 빌드가 두 소유 확인 값 없이 나가지 못하는지 보는 시험이다 (ADR-0064 2.4, 6절 필수 게이트 시험).
 *
 * 검사 함수는 시험용 고정 값만 인자로 넘겨 본다. 환경의 실제 값을 읽지 않는다.
 * `build.mjs` 는 가짜 `corepack` 을 PATH 앞에 둔 채 자식 프로세스로 돌린다.
 * 소유 확인 값이 없으면 설치·빌드를 부르기 전에 멈춰야 하므로 가짜 `corepack` 이 남기는 기록이 비어야 한다.
 */
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ReleaseBuildEnvError } from "../measurement-id-check";
import { REQUIRED_BUILD_ENV } from "../run";
import { assertReleaseSiteVerification, homeHtmlHasVerification } from "../site-verification-check";

const GOOGLE = "test-google-token";
const NAVER = "test-naver-token";
const BUILD_SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "build.mjs");

let root = "";

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "release-site-verification-"));
});

afterAll(() => {
  if (root !== "") rmSync(root, { recursive: true, force: true });
});

function thrownBy(env: Readonly<Record<string, string | undefined>>): ReleaseBuildEnvError | null {
  try {
    assertReleaseSiteVerification(env);
    return null;
  } catch (error) {
    expect(error).toBeInstanceOf(ReleaseBuildEnvError);
    return error as ReleaseBuildEnvError;
  }
}

describe("운영 빌드의 소유 확인 값 검사", () => {
  it("release build requires site verification values", async () => {
    // 검사 함수: 하나라도 비거나 공백뿐이면 그 이름의 missing 으로 던지고 메시지에 값이 없다.
    expect(thrownBy({ GOOGLE_SITE_VERIFICATION: GOOGLE, NAVER_SITE_VERIFICATION: NAVER })).toBeNull();
    for (const [env, variable] of [
      [{ NAVER_SITE_VERIFICATION: NAVER }, "GOOGLE_SITE_VERIFICATION"],
      [{ GOOGLE_SITE_VERIFICATION: GOOGLE, NAVER_SITE_VERIFICATION: "  " }, "NAVER_SITE_VERIFICATION"],
      [{}, "GOOGLE_SITE_VERIFICATION"],
    ] as const) {
      const error = thrownBy(env);
      expect(error?.reason).toBe("missing");
      expect(error?.variable).toBe(variable);
      expect(error?.message).toContain(variable);
      expect(error?.message).not.toContain(GOOGLE);
      expect(error?.message).not.toContain(NAVER);
    }
    expect(REQUIRED_BUILD_ENV).toEqual(expect.arrayContaining(["GOOGLE_SITE_VERIFICATION", "NAVER_SITE_VERIFICATION"]));

    // 산출물 검사: 미리 그린 첫 화면이 없으면 null(건너뜀), 있으면 두 meta 가 있는지.
    const none = join(root, "none");
    const good = join(root, "good");
    const bad = join(root, "bad");
    for (const dir of [none, good, bad]) mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(good, "ko.html"),
      `<html><head><meta name="google-site-verification" content="${GOOGLE}"/><meta name="naver-site-verification" content="${NAVER}"/></head></html>`,
    );
    writeFileSync(join(bad, "ko.html"), `<html><head><meta name="google-site-verification" content="${GOOGLE}"/></head></html>`);
    expect(await homeHtmlHasVerification(none)).toBeNull();
    expect(await homeHtmlHasVerification(good)).toBe(true);
    expect(await homeHtmlHasVerification(bad)).toBe(false);

    // build.mjs: 두 값이 없으면 설치 전에 종료 코드 1 로 멈추고 실패 줄에 두 이름이 있다.
    const bin = join(root, "bin");
    const log = join(root, "corepack.log");
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, "corepack"), `#!/bin/sh\necho "$@" >> "${log}"\nexit 0\n`);
    chmodSync(join(bin, "corepack"), 0o755);
    const env: NodeJS.ProcessEnv = { ...process.env, PATH: `${bin}:${process.env.PATH ?? ""}`, GA4_MEASUREMENT_ID: "G-TEST0000" };
    delete env.GOOGLE_SITE_VERIFICATION;
    delete env.NAVER_SITE_VERIFICATION;
    const run = spawnSync(process.execPath, [BUILD_SCRIPT], { env, encoding: "utf8", timeout: 60_000 });
    expect(run.status).toBe(1);
    expect(run.stderr).toContain("GOOGLE_SITE_VERIFICATION");
    expect(run.stderr).toContain("NAVER_SITE_VERIFICATION");
    expect(existsSync(log) ? readFileSync(log, "utf8") : "").toBe("");

    // 하나만 빠져도 같은 자리에서 멈추고 있는 값은 남기지 않는다.
    const one = spawnSync(process.execPath, [BUILD_SCRIPT], {
      env: { ...env, GOOGLE_SITE_VERIFICATION: GOOGLE },
      encoding: "utf8",
      timeout: 60_000,
    });
    expect(one.status).toBe(1);
    expect(one.stderr).toContain("NAVER_SITE_VERIFICATION");
    expect(one.stderr).not.toContain("GOOGLE_SITE_VERIFICATION");
    expect(`${one.stdout}${one.stderr}`).not.toContain(GOOGLE);
    expect(existsSync(log) ? readFileSync(log, "utf8") : "").toBe("");
  }, 120_000);
});
