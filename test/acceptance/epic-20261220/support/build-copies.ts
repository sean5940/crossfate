/**
 * 시험용 빌드 사본(임시 디렉터리의 git worktree)의 수를 묶는다. `web.ts` 의 `buildMeasured()` 와 three-js-bucket `web-server.ts` 의 `startIsolatedWeb()` 이 쓴다.
 *
 * 사본은 저장소 경로마다 하나다. task 마다 worktree 경로가 달라 사본이 task 수만큼 생기고 지우는 곳이 없었다.
 * 2026-12-23 에 76개가 쌓여 장비 디스크가 가득 찼다. 그래서 새로 쓸 때마다 오래 안 쓴 사본을 지운다.
 *
 * - 사본을 쓰는 동안 `<사본>.use-<pid>-<무작위>` 파일을 둔다. 그 프로세스가 살아 있으면 지우지 않는다.
 * - 지우는 쪽은 그 사본의 빌드 잠금을 먼저 쥔다. 쓰는 쪽은 표시를 두고 나서 같은 잠금을 쥐므로 반쯤 지운 사본을 만나지 않는다.
 */

import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

/** 지금 쓰는 사본 말고 남겨 두는 수다. 두 task 를 번갈아 볼 때 다시 빌드하지 않을 만큼만 둔다. */
export const SPARE_COPIES = 1;
const USE_MARK = ".use-";
const TRASH_MARK = ".trash-";

/** 읽지 못한 pid 는 살아 있는 것으로 본다. */
function processAlive(pid: number): boolean {
  if (!Number.isInteger(pid) || pid <= 0) return true;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code !== "ESRCH";
  }
}

/** 잠금 안 pid 파일의 프로세스가 없으면 참이다. pid 파일을 아직 못 쓴 잠금은 살아 있는 것으로 본다. */
export function lockOwnerDead(lock: string): boolean {
  const owner = join(lock, "pid");
  return existsSync(owner) && !processAlive(Number(readFileSync(owner, "utf8").trim()));
}

/** `dir` 를 쓴다고 표시한다. 돌려준 함수를 부르면 표시를 걷는다. */
export function markInUse(dir: string): () => void {
  const mark = `${dir}${USE_MARK}${process.pid}-${randomBytes(4).toString("hex")}`;
  writeFileSync(mark, "");
  return () => rmSync(mark, { force: true });
}

/** `dir` 를 방금 썼다고 시각을 남긴다. 오래 안 쓴 사본을 고를 때 이 시각을 본다. */
export function touchCopy(dir: string): void {
  const now = new Date();
  utimesSync(dir, now, now);
}

/** 살아 있는 프로세스가 쓰는가. 죽은 프로세스가 남긴 표시는 걷는다. */
function inUse(dir: string): boolean {
  const head = `${basename(dir)}${USE_MARK}`;
  let live = false;
  for (const name of readdirSync(dirname(dir))) {
    if (!name.startsWith(head)) continue;
    if (processAlive(Number(name.slice(head.length).split("-")[0]))) live = true;
    else rmSync(join(dirname(dir), name), { force: true });
  }
  return live;
}

function tryLock(lock: string): boolean {
  if (existsSync(lock) && lockOwnerDead(lock)) rmSync(lock, { recursive: true, force: true });
  try {
    mkdirSync(lock);
  } catch {
    return false;
  }
  writeFileSync(join(lock, "pid"), String(process.pid));
  return true;
}

/**
 * `current` 와 같은 폴더에 있는 `prefix` 사본 가운데 가장 최근에 쓴 `spare` 개만 남기고 지운다. 지운 경로를 낸다.
 * `lockOf` 는 사본 이름의 끝(key)으로 그 사본의 빌드 잠금 경로를 낸다.
 */
export function pruneCopies(current: string, prefix: string, lockOf: (key: string) => string, spare = SPARE_COPIES): string[] {
  const base = dirname(current);
  const others = readdirSync(base)
    .filter((name) => name.startsWith(prefix) && /^[0-9a-f]+$/.test(name.slice(prefix.length)) && name !== basename(current))
    .map((name) => ({
      dir: join(base, name),
      key: name.slice(prefix.length),
      at: statSync(join(base, name), { throwIfNoEntry: false })?.mtimeMs ?? 0,
    }))
    .sort((a, b) => b.at - a.at);
  const removed: string[] = [];
  for (const { dir, key } of others.slice(spare)) {
    const lock = lockOf(key);
    if (!tryLock(lock)) continue;
    const trash = `${dir}${TRASH_MARK}${process.pid}`;
    try {
      if (inUse(dir)) continue;
      renameSync(dir, trash);
      removed.push(dir);
    } catch {
      // 다른 프로세스가 먼저 지웠다.
    } finally {
      rmSync(lock, { recursive: true, force: true });
    }
    rmSync(trash, { recursive: true, force: true });
  }
  return removed;
}
