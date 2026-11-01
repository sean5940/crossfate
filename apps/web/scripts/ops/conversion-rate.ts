// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0018 6절).
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export const main = async (): Promise<OpsResult> => ({
  exitCode: 1,
  lines: ["아직 구현되지 않았다 (TASK-0a 스텁)"],
});

runAsEntry(import.meta.url, main);
