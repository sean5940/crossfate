// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 결과 화면을 실제 브라우저로 잴 때 쓰는 시험용 앱 서버와 결과 픽스처다(ADR-0054 확인 11).
// 서버는 첫 부름에 `apps/web` 에서 빈 포트로 `next dev` 를 한 번 띄운다. 한국어와 영어 화면을 함께 켠다.
// 결과는 `scripts/qa/seed-fixtures.ts` 가 넣는다. `first-view-check.ts` 가 쓰는 길과 같다(ADR-0029 2.10).
// 그 스크립트는 지어낸 생년월일을 `apps/web/.data/` 에 쓰고 개발 서버는 같은 파일 저장소를 읽는다. 그 폴더는 커밋하지 않는다.
import { execFile, spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/** `resultLayoutFixtures` 가 넣은 결과의 아이디와 소유 쿠키다(`seed-fixtures.ts` 출력의 일부). */
export interface ResultLayoutFixtures {
  /** 닉네임이 있고 luck-deep 을 결제만 하고 열지 않은 결과다. */
  p1ResultId: string;
  /** 시각·닉네임이 없고 산 것이 없는 결과다. */
  p2ResultId: string;
  /** 두 결과의 소유 쿠키(`Cookie` 헤더 값)다. 만든 사람 문맥에서 쓴다. */
  ownerCookie: string;
}

export interface AppServer {
  baseUrl: string;
  child: ChildProcess;
}

const WEB_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const NEXT_BIN = join(WEB_ROOT, "node_modules", "next", "dist", "bin", "next");
const SEED_SCRIPT = join(WEB_ROOT, "scripts", "qa", "seed-fixtures.ts");
const SERVER_READY_MS = 180_000;

let serverPromise: Promise<AppServer> | null = null;
let fixturesPromise: Promise<ResultLayoutFixtures> | null = null;

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address !== null ? address.port : 0;
      probe.close(() => (port > 0 ? resolve(port) : reject(new Error("빈 포트를 찾지 못했다"))));
    });
  });
}

function stopServer(child: ChildProcess): void {
  if (child.pid === undefined || child.exitCode !== null) return;
  try {
    // next dev 는 자식 프로세스를 더 띄운다. 프로세스 묶음째 끈다.
    process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
}

async function startServer(): Promise<AppServer> {
  const port = await freePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, [NEXT_BIN, "dev", "--port", String(port), "--hostname", "127.0.0.1"], {
    cwd: WEB_ROOT,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on", NEXT_TELEMETRY_DISABLED: "1" },
  });
  // 서버는 프로세스 묶음을 따로 둬서 Ctrl-C 가 닿지 않는다. 부른 쪽이 끝나거나 신호로 죽을 때도 함께 끈다.
  process.once("exit", () => stopServer(child));
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      stopServer(child);
      process.exit(130);
    });
  }
  const output: string[] = [];
  child.stdout?.on("data", (chunk: Buffer) => output.push(chunk.toString()));
  child.stderr?.on("data", (chunk: Buffer) => output.push(chunk.toString()));

  const firstLine = () => output.join("").split("\n").find((line) => line.trim() !== "") ?? "(출력 없음)";
  const deadline = Date.now() + SERVER_READY_MS;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`시험용 앱 서버가 끝났다(종료 ${child.exitCode ?? child.signalCode}): ${firstLine()}`);
    }
    try {
      const response = await fetch(`${baseUrl}/`, { redirect: "manual" });
      if (response.status < 500) return { baseUrl, child };
    } catch {
      // 아직 포트를 열지 않았다.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  stopServer(child);
  throw new Error(`시험용 앱 서버가 ${SERVER_READY_MS}ms 안에 뜨지 않았다: ${firstLine()}`);
}

/** 시험용 앱 서버를 한 번 띄우고 주소를 낸다. 다시 부르면 같은 서버다. 띄우지 못하면 던진다. */
export function resultAppServer(): Promise<AppServer> {
  serverPromise ??= startServer().catch((error: unknown) => {
    serverPromise = null;
    throw error;
  });
  return serverPromise;
}

/** 띄운 시험용 앱 서버를 끄고 픽스처 기억을 비운다. 띄운 적이 없으면 아무것도 하지 않는다. */
export async function stopResultAppServer(): Promise<void> {
  const pending = serverPromise;
  serverPromise = null;
  fixturesPromise = null;
  if (pending !== null) await pending.then(({ child }) => stopServer(child)).catch(() => undefined);
}

function runSeedScript(): Promise<ResultLayoutFixtures> {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [SEED_SCRIPT], { cwd: WEB_ROOT, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      if (error !== null) {
        reject(new Error(`결과 픽스처를 넣지 못했다: ${(stderr || error.message).split("\n")[0]}`));
        return;
      }
      let parsed: Partial<ResultLayoutFixtures>;
      try {
        parsed = JSON.parse(stdout) as Partial<ResultLayoutFixtures>;
      } catch {
        reject(new Error(`픽스처 출력이 JSON 이 아니다: ${stdout.slice(0, 200)}`));
        return;
      }
      if (typeof parsed.p1ResultId !== "string" || typeof parsed.p2ResultId !== "string" || typeof parsed.ownerCookie !== "string") {
        reject(new Error(`픽스처 출력 모양이 다르다: ${stdout.slice(0, 200)}`));
        return;
      }
      resolve({ p1ResultId: parsed.p1ResultId, p2ResultId: parsed.p2ResultId, ownerCookie: parsed.ownerCookie });
    });
  });
}

/** 시험용 앱 서버가 읽는 저장소에 결과 픽스처를 한 번 넣고 아이디를 낸다. 다시 부르면 같은 값을 낸다. */
export function resultLayoutFixtures(): Promise<ResultLayoutFixtures> {
  fixturesPromise ??= runSeedScript().catch((error: unknown) => {
    fixturesPromise = null;
    throw error;
  });
  return fixturesPromise;
}
