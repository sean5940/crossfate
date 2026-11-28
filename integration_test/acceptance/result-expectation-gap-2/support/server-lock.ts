/**
 * 시험용 앱 서버(`next dev`)를 쓰는 시험 파일끼리 차례를 맞추는 잠금이다.
 * vitest 는 파일을 서로 다른 작업 프로세스에서 함께 돌린다. 같은 `apps/web` 에 `next dev` 를 둘 띄우면 둘째가 종료 1 로 끝난다
 * (2026-11-28 이 task 에서 TC-004·009 를 함께 돌려 확인). 그래서 파일 머리 `beforeAll` 에서 잠그고 `afterAll` 에서 서버를 끈 뒤 푼다.
 * 잠금은 운영체제 임시 폴더의 디렉터리 하나다. 잡은 프로세스가 죽었으면(pid 가 없으면) 빼앗는다.
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// 잠금 이름은 이 파일 경로 전체의 해시다. vitest 를 어느 폴더에서 띄워도 같은 작업트리면 같은 잠금을 본다.
const LOCK_DIR = join(tmpdir(), `crossfate-result-app-server-${createHash("sha256").update(dirname(fileURLToPath(import.meta.url))).digest("hex").slice(0, 24)}.lock`);
const OWNER_FILE = join(LOCK_DIR, "pid");
const WAIT_LIMIT_MS = 30 * 60_000;

function ownerAlive(): boolean {
  try {
    const pid = Number(readFileSync(OWNER_FILE, "utf8"));
    if (!Number.isInteger(pid) || pid <= 0) return false;
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** 잠금을 잡을 때까지 기다린다. 30분 안에 못 잡으면 던진다. */
export async function acquireServerLock(): Promise<void> {
  const deadline = Date.now() + WAIT_LIMIT_MS;
  for (;;) {
    try {
      mkdirSync(LOCK_DIR);
      writeFileSync(OWNER_FILE, String(process.pid));
      return;
    } catch {
      // 잡은 쪽이 pid 를 쓰기 전일 수 있어 잠깐 기다린 뒤 다시 본다
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (!ownerAlive()) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (!ownerAlive()) rmSync(LOCK_DIR, { recursive: true, force: true });
      }
    }
    if (Date.now() > deadline) throw new Error(`시험용 앱 서버 잠금을 30분 안에 잡지 못했다: ${LOCK_DIR}`);
  }
}

/** 이 프로세스가 잡은 잠금을 푼다. */
export function releaseServerLock(): void {
  try {
    if (Number(readFileSync(OWNER_FILE, "utf8")) === process.pid) rmSync(LOCK_DIR, { recursive: true, force: true });
  } catch {
    // 잠금이 이미 없으면 할 일이 없다
  }
}
