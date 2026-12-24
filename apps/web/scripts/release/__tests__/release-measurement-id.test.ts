// @vitest-environment node
/**
 * 운영 빌드가 측정 ID 없이 나가지 못하는지 보는 시험이다 (ADR-0055 2.3, 6절 필수 게이트 시험).
 *
 * 검사 함수 둘은 고정 값(`G-TEST0000`)을 인자로 넘겨 본다. 환경의 실제 측정 ID 를 읽지 않는다.
 * `build.mjs` 는 가짜 `corepack` 을 PATH 앞에 둔 채 자식 프로세스로 돌린다.
 * 측정 ID 가 없으면 설치·빌드를 부르기 전에 멈춰야 하므로 가짜 `corepack` 이 남기는 기록이 비어야 한다.
 */
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ReleaseBuildEnvError, assertReleaseMeasurementId, bundleHasMeasurementId, measurementIdMismatch } from "../measurement-id-check";
import { REQUIRED_BUILD_ENV } from "../run";

const GOOD = "G-TEST0000";
const BUILD_SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "build.mjs");

let root = "";

beforeAll(() => {
  root = mkdtempSync(join(tmpdir(), "release-measurement-id-"));
});

afterAll(() => {
  if (root !== "") rmSync(root, { recursive: true, force: true });
});

function reasonOf(env: Readonly<Record<string, string | undefined>>): string | undefined {
  try {
    assertReleaseMeasurementId(env);
    return undefined;
  } catch (error) {
    expect(error).toBeInstanceOf(ReleaseBuildEnvError);
    return (error as ReleaseBuildEnvError).reason;
  }
}

/** 부른 인자를 기록 파일에 한 줄씩 남기고 성공으로 끝나는 가짜 corepack 을 둔다. */
function fakeCorepack(): { bin: string; log: string } {
  const bin = join(root, "bin");
  const log = join(root, "corepack.log");
  mkdirSync(bin, { recursive: true });
  const script = join(bin, "corepack");
  writeFileSync(script, `#!/bin/sh\necho "$@" >> "${log}"\nexit 0\n`);
  chmodSync(script, 0o755);
  return { bin, log };
}

describe("운영 빌드의 측정 ID 검사", () => {
  it("release build requires measurement id", async () => {
    // 검사 함수: 없음·빈 값·꼴 틀림은 거부하고 맞는 값은 돌려준다. 메시지에 값을 싣지 않는다.
    expect(reasonOf({})).toBe("missing");
    expect(reasonOf({ GA4_MEASUREMENT_ID: "" })).toBe("missing");
    expect(reasonOf({ GA4_MEASUREMENT_ID: "UA-12345-1" })).toBe("malformed");
    expect(reasonOf({ GA4_MEASUREMENT_ID: "g-test0000" })).toBe("malformed");
    expect(() => assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: "UA-12345-1" })).toThrow(/GA4_MEASUREMENT_ID/);
    expect(() => assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: "UA-12345-1" })).not.toThrow(/UA-12345-1/);
    expect(assertReleaseMeasurementId({ GA4_MEASUREMENT_ID: GOOD })).toBe(GOOD);
    expect(REQUIRED_BUILD_ENV).toContain("GA4_MEASUREMENT_ID");
    expect(REQUIRED_BUILD_ENV).toContain("NEXT_PUBLIC_SITE_URL");

    // 산출물 검사: 하위 폴더의 .js 까지 본다. .js 밖 파일의 글자는 세지 않는다.
    const withId = join(root, "withId", "_next", "static", "chunks");
    const htmlOnly = join(root, "htmlOnly");
    mkdirSync(withId, { recursive: true });
    mkdirSync(htmlOnly, { recursive: true });
    writeFileSync(join(withId, "app.js"), `self.__GA__="${GOOD}";`);
    writeFileSync(join(htmlOnly, "index.html"), `<script>gtag("config","${GOOD}")</script>`);
    expect(await bundleHasMeasurementId(join(root, "withId"), GOOD)).toBe(true);
    expect(await bundleHasMeasurementId(htmlOnly, GOOD)).toBe(false);
    expect(await bundleHasMeasurementId(join(root, "없는 폴더"), GOOD)).toBe(false);

    // build.mjs: 측정 ID 가 없으면 설치 전에 종료 코드 1 로 멈추고 실패 줄에 변수 이름이 있다.
    const { bin, log } = fakeCorepack();
    const env: NodeJS.ProcessEnv = { ...process.env, PATH: `${bin}:${process.env.PATH ?? ""}` };
    delete env.GA4_MEASUREMENT_ID;
    const run = spawnSync(process.execPath, [BUILD_SCRIPT], { env, encoding: "utf8", timeout: 60_000 });
    expect(run.status).toBe(1);
    expect(run.stderr).toContain("GA4_MEASUREMENT_ID");
    expect(existsSync(log) ? readFileSync(log, "utf8") : "").toBe("");

    // 꼴이 틀려도 설치 전에 멈추고 값은 남기지 않는다.
    const bad = spawnSync(process.execPath, [BUILD_SCRIPT], {
      env: { ...env, GA4_MEASUREMENT_ID: "UA-12345-1" },
      encoding: "utf8",
      timeout: 60_000,
    });
    expect(bad.status).toBe(1);
    expect(bad.stderr).toContain("GA4_MEASUREMENT_ID");
    expect(bad.stderr).not.toContain("UA-12345-1");
    expect(existsSync(log) ? readFileSync(log, "utf8") : "").toBe("");

    // 맞는 값이면 설치 → cf:build 차례로 부른 뒤 산출물을 본다.
    // 가짜 corepack 은 아무것도 빌드하지 않으므로 산출물에 G-TEST0000 이 없어 빌드 실패로 끝난다.
    const good = spawnSync(process.execPath, [BUILD_SCRIPT], {
      env: { ...env, GA4_MEASUREMENT_ID: GOOD },
      encoding: "utf8",
      timeout: 60_000,
    });
    expect(readFileSync(log, "utf8").trim().split("\n")).toEqual([
      "pnpm install --frozen-lockfile --prefer-offline",
      "pnpm --filter @crossfate/web cf:build",
    ]);
    expect(good.status).toBe(1);
    expect(good.stderr).toContain("빌드 산출물에 들지 않았다");
  });
});

describe("운영 측정 ID 대조", () => {
  const config = JSON.parse(readFileSync(new URL("../../../release.config.json", import.meta.url), "utf8")) as { measurementId?: string };

  it("설정 파일에 운영 측정 ID 가 있고 다른 속성의 ID 로는 멈춘다", () => {
    expect(config.measurementId).toMatch(/^G-[A-Z0-9]{4,}$/);
    expect(measurementIdMismatch({ GA4_MEASUREMENT_ID: config.measurementId }, config.measurementId)).toBeNull();
    const reason = measurementIdMismatch({ GA4_MEASUREMENT_ID: "G-OTHER0000" }, config.measurementId);
    expect(reason).toContain("GA4_MEASUREMENT_ID");
    expect(reason).not.toContain("G-OTHER0000");
    expect(measurementIdMismatch({ GA4_MEASUREMENT_ID: "G-OTHER0000" }, undefined)).toBeNull();
  });
});
