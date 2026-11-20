/**
 * 실제 프로세스를 띄우는 `CommandRunner` 다 (ADR-0043 2.1). stdin 은 닫아 사람 입력을 기다리지 않는다.
 * 시험은 이 파일을 쓰지 않고 고정 출력을 돌려주는 대역을 넣는다.
 */

import { spawn } from "node:child_process";

import type { CommandRunner } from "./cloudflare-target.ts";

export function createProcessRunner(): CommandRunner {
  return {
    run(command, args, options) {
      return new Promise((resolve) => {
        const child = spawn(command, [...args], {
          cwd: options.cwd,
          env: options.env as NodeJS.ProcessEnv,
          stdio: ["ignore", "pipe", "pipe"],
        });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (chunk: Buffer) => {
          stdout += chunk.toString("utf8");
        });
        child.stderr.on("data", (chunk: Buffer) => {
          stderr += chunk.toString("utf8");
        });
        child.on("error", (error) => resolve({ code: 127, stdout, stderr: `${stderr}${error.message}` }));
        child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }));
      });
    },
  };
}
