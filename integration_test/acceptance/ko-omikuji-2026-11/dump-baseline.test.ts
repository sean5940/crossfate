// @vitest-environment node
/**
 * 기준 파일을 뽑는 일회 진입이다. B worktree 에만 추적하지 않는 파일로 두고 task 브랜치에는 커밋하지 않는다.
 * 출력은 저장소 밖 고정 경로에 쓴다.
 */
import { writeFileSync } from "node:fs";

import { expect, it, vi } from "vitest";

import { dumpHomeBaseline } from "./home-baseline";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

it("dump", async () => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  const ko = await dumpHomeBaseline("ko");
  const en = await dumpHomeBaseline("en");
  const out = { sourceCommit: process.argv.find((a) => /^[0-9a-f]{40}$/.test(a)) ?? "fe428a4070dd52163599189cac42542b6c0446db", locales: { ko, en } };
  writeFileSync("/Users/green5940/Source/.sdlc/crossfate/.worktrees/wt-ko-omikuji-2026-11-TASK-0d.dump.json", `${JSON.stringify(out, null, 2)}\n`);
  expect(ko.cards.length).toBeGreaterThan(0);
});
