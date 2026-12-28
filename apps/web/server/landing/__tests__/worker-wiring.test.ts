// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { VISIT_DATASET_BINDING, VISIT_DATASET_NAME } from "../visit";

const WEB_ROOT = resolve(__dirname, "../../..");

const workerSource = readFileSync(resolve(WEB_ROOT, "worker.ts"), "utf8");

type WranglerConfig = {
  analytics_engine_datasets?: Array<{ binding: string; dataset: string }>;
  env?: { dev?: Record<string, unknown>; preview?: Record<string, unknown> };
};

// wrangler.jsonc 는 줄 머리 주석만 쓴다. 그 줄을 빼고 JSON 으로 읽는다.
const wranglerConfig = JSON.parse(
  readFileSync(resolve(WEB_ROOT, "wrangler.jsonc"), "utf8")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n"),
) as WranglerConfig;

describe("worker.ts 의 착지 기록 연결", () => {
  it("worker.ts 는 withLanding 을 한 곳에서 불러 handler.fetch 를 감싸고 noindexOffProduction 이 그 바깥이다", () => {
    expect(workerSource.match(/withLanding\s*[<(]/g)).toHaveLength(1);
    expect(workerSource.match(/handler\.fetch\(/g)).toHaveLength(1);

    // handler.fetch 는 withLanding 에 넘기는 함수 안에서만 불린다.
    const wrapped = workerSource.slice(workerSource.search(/withLanding\s*[<(]/));
    expect(wrapped.slice(0, wrapped.indexOf(";"))).toContain("handler.fetch(");

    // 막는 나라 안내 응답은 감싸지 않고 Next 로 넘기는 요청만 감싼다.
    expect(workerSource).toContain('decision.kind === "respond" ? decision.response : await fetchWithLanding(decision.request');
    // 색인 막기 헤더는 감싼 응답 위에 붙는다.
    expect(workerSource).toContain("noindexOffProduction(request.url, response)");
    // 막는 나라에서 온 로봇도 세려고 언어·나라 판정이 끝난 응답을 넘긴다.
    expect(workerSource).toContain("recordCrawl(request, response, env.CRAWL ?? null)");
  });
});

describe("wrangler.jsonc 의 LANDING 바인딩", () => {
  it("wrangler.jsonc 의 analytics_engine_datasets 는 한 곳이고 env 묶음 앞에 있으며 LANDING·crossfate_landing 이다", () => {
    const keys = Object.keys(wranglerConfig);
    expect(keys.filter((key) => key === "analytics_engine_datasets")).toHaveLength(1);
    expect(keys.indexOf("analytics_engine_datasets")).toBeLessThan(keys.indexOf("env"));
    expect(wranglerConfig.analytics_engine_datasets).toEqual([
      { binding: "LANDING", dataset: "crossfate_landing" },
      { binding: "CRAWL", dataset: "crossfate_crawl" },
      { binding: VISIT_DATASET_BINDING, dataset: VISIT_DATASET_NAME },
    ]);
  });

  it.each(["dev", "preview"] as const)("env.%s 에는 바인딩이 없다", (name) => {
    expect(wranglerConfig.env?.[name]).toBeDefined();
    expect(wranglerConfig.env?.[name]).not.toHaveProperty("analytics_engine_datasets");
  });
});
