// @vitest-environment node
/**
 * 시험 실행 환경 시험이다(테스트 계획 4절, TASK-0d V4).
 * 착지·보고 스크립트·연기 테스트 TC 가 기대는 바탕이 이 환경에서 서는지만 본다.
 * 제품 동작은 보지 않으므로 스텁 위에서도 모두 통과해야 한다.
 */
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import { describe, expect, it, vi } from "vitest";

// 모노레포 루트에는 server-only 가 없어 원문 형 줄만으로는 풀리지 않는다(docs/conventions.md 5번 섹션).
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

describe("시험 실행 환경", () => {
  it("env: 127.0.0.1 빈 포트의 시험 서버가 전역 fetch 로 보낸 POST 의 본문과 Authorization 을 기록한다", async () => {
    const received: Array<{ method: string | undefined; path: string | undefined; authorization: string | undefined; body: string }> = [];
    const server = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (chunk: Buffer) => chunks.push(chunk));
      req.on("end", () => {
        received.push({
          method: req.method,
          path: req.url,
          authorization: req.headers.authorization,
          body: Buffer.concat(chunks).toString("utf8"),
        });
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ meta: [], data: [], rows: 0 }));
      });
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const address = server.address() as AddressInfo;
      expect(address.address).toBe("127.0.0.1");
      expect(address.port).toBeGreaterThan(0);
      const baseUrl = `http://127.0.0.1:${address.port}/sql`;

      const response = await fetch(baseUrl, {
        method: "POST",
        headers: { authorization: "Bearer env-check-token" },
        body: "SELECT 1 FORMAT JSON",
      });

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ meta: [], data: [], rows: 0 });
      expect(received).toEqual([
        { method: "POST", path: "/sql", authorization: "Bearer env-check-token", body: "SELECT 1 FORMAT JSON" },
      ]);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it("env: server-only 를 빈 모듈로 바꾸면 @/server/landing/landing-fetch 를 import 할 수 있다", async () => {
    const landingFetch = await import("@/server/landing/landing-fetch");

    expect(landingFetch.LANDING_DATASET_BINDING).toBe("LANDING");
    expect(typeof landingFetch.withLanding).toBe("function");
    expect(typeof landingFetch.recordLanding).toBe("function");
  });

  it("env: 저장소 뿌리의 scripts/smoke-lib.mjs 를 import 할 수 있다", async () => {
    const smokeLib = await import("../../../scripts/smoke-lib.mjs");

    expect(smokeLib.LANDING_SKIP_HEADER).toBe("x-crossfate-smoke");
    expect(typeof smokeLib.newSmokeContext).toBe("function");
    expect(typeof smokeLib.smokeBrowserContextOptions).toBe("function");
  });

  it("env: 시험 도움 모듈로 만든 요청이 referer·cookie·user-agent 헤더를 그대로 돌려준다", async () => {
    const { landingRequest } = await import("@/test-support/landing");

    const request = landingRequest({
      url: "https://crossfate.app/type/x",
      headers: { referer: "https://www.google.com/", cookie: "probe=cookie_marker_9", "user-agent": "ProbeAgent/9.1" },
      cf: { verifiedBotCategory: "Search Engine Crawler" },
    });

    expect(request.headers.get("referer")).toBe("https://www.google.com/");
    expect(request.headers.get("cookie")).toBe("probe=cookie_marker_9");
    expect(request.headers.get("user-agent")).toBe("ProbeAgent/9.1");
    expect((request as Request & { cf?: unknown }).cf).toEqual({ verifiedBotCategory: "Search Engine Crawler" });
  });
});
