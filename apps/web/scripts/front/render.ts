/** 배포할 묶음을 이 기기의 workerd 여러 대에 띄우고 화면을 그려 달라고 묻는다. 운영에는 닿지 않는다. */
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

import type { Ask, Rendered } from "./snapshot.ts";

const WEB_DIR = fileURLToPath(new URL("../../", import.meta.url));
const READY_TIMEOUT_MS = 120_000;

export interface Renderer {
  /** 물음마다의 답이다. */
  render(asks: readonly Ask[]): Promise<Rendered[]>;
  stop(): void;
}

/** `vars` 는 화면을 가르는 스위치다. 비밀값은 넣지 않는다. 틀리면 뒤와 견줄 때 드러난다. */
export async function startRenderer(options: { port: number; dir: string; vars: Record<string, string> }): Promise<Renderer> {
  mkdirSync(options.dir, { recursive: true });
  const config = `${options.dir}/wrangler.json`;
  writeFileSync(
    config,
    JSON.stringify({
      name: "crossfate-snapshot-local",
      main: `${WEB_DIR}scripts/front/shell/worker.mjs`,
      compatibility_date: "2025-03-01",
      compatibility_flags: ["nodejs_compat", "global_fetch_strictly_public"],
      assets: { directory: `${WEB_DIR}.open-next/assets`, binding: "ASSETS", run_worker_first: true },
      vars: { ...options.vars, OWNER_SECRET: "snapshot-only" },
    }),
  );
  const args = ["dev", "--config", config, "--ip", "127.0.0.1", "--port", String(options.port), "--inspector-port", "0", "--live-reload=false", "--show-interactive-dev-session=false", "--persist-to", `${options.dir}/state`];
  const child = spawn(`${WEB_DIR}node_modules/.bin/wrangler`, args, {
    cwd: options.dir,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, CI: "true", WRANGLER_SEND_METRICS: "false" },
  });
  await ready(child, options.port);

  const url = `http://127.0.0.1:${options.port}/`;
  return {
    async render(asks) {
      const response = await fetch(url, { method: "POST", body: JSON.stringify(asks) });
      if (!response.ok) throw new Error(`저장본을 뜨는 서버가 ${response.status} 을 냈다: ${asks[0]?.path}`);
      // 같은 글은 한 번만 오고 답마다 글의 번호가 적혀 온다.
      const { bodies, answers } = (await response.json()) as { bodies: string[]; answers: (Omit<Rendered, "body"> & { body: number })[] };
      return answers.map((answer) => ({ ...answer, body: bodies[answer.body]! }));
    },
    stop: () => void child.kill("SIGTERM"),
  };
}

function ready(child: ChildProcess, port: number): Promise<void> {
  return new Promise((resolve, reject) => {
    let log = "";
    const fail = (why: string) => {
      child.kill("SIGTERM");
      reject(new Error(`저장본을 뜰 서버(포트 ${port})가 뜨지 않았다: ${why}\n${log.slice(-1500)}`));
    };
    const timer = setTimeout(() => fail("시간 초과"), READY_TIMEOUT_MS);
    const read = (chunk: Buffer) => {
      log += chunk.toString();
      if (/Ready on /.test(log)) {
        clearTimeout(timer);
        resolve();
      }
    };
    child.stdout?.on("data", read);
    child.stderr?.on("data", read);
    child.once("exit", (code) => {
      clearTimeout(timer);
      fail(`종료 코드 ${code}`);
    });
  });
}

/** `from` 부터 비어 있는 포트를 고른다. 다른 작업이 쓰는 포트는 건너뛴다. */
export async function freePorts(from: number, count: number): Promise<number[]> {
  const found: number[] = [];
  for (let port = from; found.length < count && port < from + 200; port += 1) if (await isFree(port)) found.push(port);
  if (found.length < count) throw new Error(`포트 ${from} 부터 빈 자리가 모자라다`);
  return found;
}

function isFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer();
    server.once("error", () => resolve(false));
    server.listen(port, "127.0.0.1", () => server.close(() => resolve(true)));
  });
}
