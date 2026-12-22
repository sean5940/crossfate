/** 기준값 묶음 셋의 출처와 망 없는 대조(TC-015), 기준 도구 흔적 0개(TC-016). */

import { execFileSync } from "node:child_process";
import dns from "node:dns";
import { readFileSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReferenceSet } from "@/test-support/reading-accuracy";

import {
  branchTenGodMismatches,
  compareMoon,
  loadReadingAccuracy,
  thaiDayMismatches,
  type BranchTenGodRow,
  type MoonRow,
  type ThaiDayRow,
} from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const EPHEMERIS_PATTERN = /swisseph|sweph|libswe|swe_/i;
const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"] as const;

let restoreNetwork: () => void = () => undefined;
let tenGods: ReferenceSet<BranchTenGodRow>;
let thaiDays: ReferenceSet<ThaiDayRow>;
let moon: ReferenceSet<MoonRow>;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  tenGods = await support.loadReferenceSet<BranchTenGodRow>("saju-branch-ten-gods");
  thaiDays = await support.loadReferenceSet<ThaiDayRow>("thai-day-boundaries");
  moon = await support.loadReferenceSet<MoonRow>("moon-longitudes");
});

afterAll(() => restoreNetwork());

/** 호출이 바로 던지든 거절되든 콜백·이벤트로 알리든 오류로 끝났는지 본다. */
async function endsInError(run: (done: (error: unknown) => void) => unknown): Promise<boolean> {
  try {
    await new Promise<void>((resolve, reject) => {
      const done = (error: unknown) => (error ? reject(error) : resolve());
      Promise.resolve(run(done)).then((value) => {
        if (value instanceof Response) resolve();
      }, reject);
    });
    return false;
  } catch {
    return true;
  }
}

describe("기준값 묶음", () => {
  it("TC-reading-accuracy-fix-015 세 기준값 시험이 네트워크 없이 통과하고 묶음마다 출처와 날짜가 있다", async () => {
    const blocked = {
      fetch: await endsInError(() => fetch("https://example.com")),
      connect: await endsInError((done) => {
        const socket = net.connect(443, "example.com", () => done(null));
        socket.on("error", done);
      }),
      lookup: await endsInError((done) => dns.lookup("example.com", (error) => done(error))),
    };
    expect(blocked, "망 호출이 오류로 끝났는지").toEqual({ fetch: true, connect: true, lookup: true });

    for (const [name, set] of Object.entries({ tenGods, thaiDays, moon })) {
      expect(set.source.trim(), `${name} source`).not.toBe("");
      expect(set.extractedAt, `${name} extractedAt`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(tenGods.values, "십신 칸 수").toHaveLength(120);
    expect(thaiDays.values.length, "태국 경계 행 수").toBeGreaterThanOrEqual(20);
    expect(moon.values.length, "달 시각 수").toBeGreaterThanOrEqual(252);

    const moonResult = await compareMoon(moon.values);
    expect.soft(await branchTenGodMismatches(tenGods.values), "십신 대조").toEqual([]);
    expect.soft(await thaiDayMismatches(thaiDays.values), "태국 요일 대조").toEqual([]);
    expect.soft(moonResult.tooFar, "달 황경 대조").toEqual([]);
    expect.soft(moonResult.wrongSign, "달 별자리 대조").toEqual([]);
  });

  it("TC-reading-accuracy-fix-016 저장소에 기준 도구의 의존성과 소스 파일이 0개다", async () => {
    const { findEphemerisArtifacts } = await loadReadingAccuracy();
    expect(await findEphemerisArtifacts(REPO_ROOT), "시험 도움이 찾은 흔적").toEqual([]);

    const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
      .split("\0")
      .filter((file) => file !== "" && !file.split("/").includes("node_modules"));
    const manifests = tracked.filter((file) => path.basename(file) === "package.json");
    expect(manifests, "추적하는 package.json").toContain("package.json");

    const read = (file: string) => readFileSync(path.join(REPO_ROOT, file), "utf8");
    const dependencies = manifests.flatMap((file) => {
      const manifest = JSON.parse(read(file)) as Partial<Record<(typeof DEPENDENCY_FIELDS)[number], Record<string, string>>>;
      return DEPENDENCY_FIELDS.flatMap((field) => Object.keys(manifest[field] ?? {}));
    });
    // 잠금 파일에서 패키지 이름은 `packages`·`snapshots` 아래 두 칸 들여 쓴 `이름@판:` 줄이다.
    const locked = [...read("pnpm-lock.yaml").matchAll(/^ {2}'?(@?[^\s'@]+)@[^\n]*:/gm)].map((match) => match[1] ?? "");
    expect(dependencies.length, "읽은 의존성 이름 수").toBeGreaterThan(0);
    expect(locked.length, "잠금 파일에서 읽은 패키지 수").toBeGreaterThan(100);

    // 추적 파일의 경로에는 디렉터리 이름도 들어 있다.
    const hits = [...dependencies, ...locked, ...tracked].filter((name) => EPHEMERIS_PATTERN.test(name));
    expect(hits, "시험이 직접 훑어 찾은 흔적").toEqual([]);
  });
});
