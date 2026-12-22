/**
 * 시험용 빌드 사본이 쌓이지 않는지 본다. 2026-12-23 에 사본 76개가 장비 디스크를 채운 뒤 두었다.
 * 진짜 빌드는 하지 않고 작은 폴더로 지우는 규칙만 본다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { markInUse, pruneCopies, touchCopy } from "./support/build-copies";

const PREFIX = "web-";
let base = "";
const lockOf = (key: string) => join(base, `build-${key}.lock`);

/** `minutesAgo` 분 전에 마지막으로 쓴 사본을 만든다. */
function copy(key: string, minutesAgo: number): string {
  const dir = join(base, `${PREFIX}${key}`);
  mkdirSync(join(dir, "apps"), { recursive: true });
  const at = new Date(Date.now() - minutesAgo * 60_000);
  utimesSync(dir, at, at);
  return dir;
}

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), "build-copies-"));
});
afterEach(() => rmSync(base, { recursive: true, force: true }));

describe("시험용 빌드 사본 수 묶기", () => {
  it("지금 사본과 가장 최근에 쓴 하나만 남긴다", () => {
    const current = copy("aa", 9);
    const recent = copy("bb", 1);
    const old = copy("cc", 2);
    const older = copy("dd", 3);
    expect(pruneCopies(current, PREFIX, lockOf)).toEqual([old, older]);
    expect(existsSync(recent)).toBe(true);
    expect(readdirSync(base).sort()).toEqual(["web-aa", "web-bb"]);
  });

  it("다시 쓴 사본은 오래된 것으로 세지 않는다", () => {
    const current = copy("aa", 0);
    const reused = copy("bb", 60);
    const other = copy("cc", 1);
    touchCopy(reused);
    expect(pruneCopies(current, PREFIX, lockOf)).toEqual([other]);
  });

  it("살아 있는 프로세스가 쓰거나 빌드하는 사본은 남기고 놓으면 지운다", () => {
    const current = copy("aa", 0);
    const used = copy("bb", 5);
    const building = copy("cc", 6);
    const release = markInUse(used);
    mkdirSync(lockOf("cc"));
    writeFileSync(join(lockOf("cc"), "pid"), String(process.pid));
    expect(pruneCopies(current, PREFIX, lockOf, 0)).toEqual([]);
    release();
    rmSync(lockOf("cc"), { recursive: true });
    expect(pruneCopies(current, PREFIX, lockOf, 0)).toEqual([used, building]);
    expect(readdirSync(base)).toEqual(["web-aa"]);
  });

  it("죽은 프로세스가 남긴 표시와 잠금은 막지 않는다", () => {
    const current = copy("aa", 0);
    const stale = copy("bb", 5);
    const deadPid = spawnSync(process.execPath, ["-e", ""]).pid;
    writeFileSync(`${stale}.use-${deadPid}-00000000`, "");
    mkdirSync(lockOf("bb"));
    writeFileSync(join(lockOf("bb"), "pid"), String(deadPid));
    expect(pruneCopies(current, PREFIX, lockOf, 0)).toEqual([stale]);
    expect(readdirSync(base)).toEqual(["web-aa"]);
  });
});
