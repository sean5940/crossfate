// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import routes from "../routes.json";
import { PRIVATE_SEGMENTS, PROBE_PATTERN, routeMatches, routeProblems } from "../routes";

const WEB = resolve(__dirname, "../..");
const assets = readdirSync(resolve(WEB, "public"), { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `${entry.parentPath.slice(resolve(WEB, "public").length)}/${entry.name}`)
  .concat("/_next/static/chunks/a.js");
const patterns = routes.steps.flatMap((step) => step.patterns);
const caught = (path: string) => patterns.filter((pattern) => routeMatches(pattern, path));

describe("앞단에 붙일 길", () => {
  it("정적 파일과 개인 길에 닿지 않는다", () => {
    expect(assets.length).toBeGreaterThan(500);
    expect(routeProblems(patterns, assets)).toEqual([]);
  });

  it.each(PRIVATE_SEGMENTS)("/%s 아래는 어느 언어로도 걸리지 않는다", (segment) => {
    for (const prefix of ["", "/ko", "/en", "/ja", "/zh-hant", "/th"]) {
      for (const path of [`${prefix}/${segment}`, `${prefix}/${segment}/abc`, `${prefix}/${segment}/abc?utm_source=x`]) {
        expect(caught(path), path).toEqual([]);
      }
    }
  });

  it("잘못 적은 길을 까닭과 함께 잡는다", () => {
    const problem = (pattern: string) => routeProblems([pattern], ["/types/a.jpg", "/korean-name/a.webp", "/newyear/a.webp", "/ads.txt"]);
    for (const pattern of ["/type*", "/ko*", "/newyear*", "/*", "/a*"]) expect(problem(pattern).join(), pattern).toContain("정적 파일");
    for (const pattern of ["/match*", "/en/result*", "/m*", "/en*", "/api/snap-key", "/bell"]) {
      expect(problem(pattern).join(), pattern).toContain("개인 길");
    }
    expect(problem("/guides/*").join()).toContain("/*");
    expect(problem("crossfate.app/guides").join()).toContain("꼴");
    expect(routeProblems(["/guides*", "/guides*"], []).join()).toContain("두 번");
  });

  it("산통의 결과와 공유 주소도 걸린다. 앞단은 그 주소를 넘기기만 한다", () => {
    expect(caught("/santong/result/2027-01-12/3")).toEqual(["/santong*"]);
    expect(caught("/santong/s/abc123")).toEqual(["/santong*"]);
  });

  it("손님이 없는 길을 먼저 붙인다", () => {
    expect(routes.steps[0]).toEqual({ step: "probe", patterns: [PROBE_PATTERN] });
    expect(routes.host).toBe("crossfate.app");
  });
});

describe("앞단 설정", () => {
  const text = readFileSync(resolve(WEB, "front/wrangler.jsonc"), "utf8");
  const config = JSON.parse(text.split("\n").filter((line) => !/^\s*\/\//.test(line)).join("\n"));

  it("운영 앞단은 자기 주소도 Route 도 비밀값도 저장소도 갖지 않는다", () => {
    expect(config).toMatchObject({ name: "crossfate-front", workers_dev: false, preview_urls: false });
    expect(config.services).toEqual([{ binding: "BACK", service: "crossfate" }]);
    for (const block of [config, config.env.preview]) {
      for (const key of ["routes", "route", "d1_databases", "vars", "triggers", "secrets_store_secrets"]) expect(block).not.toHaveProperty(key);
    }
  });

  it("미리보기 앞단은 미리보기 뒤만 부르고 운영 기록에 쓰지 않는다", () => {
    expect(config.env.preview).toEqual({
      name: "crossfate-front-preview",
      workers_dev: true,
      services: [{ binding: "BACK", service: "crossfate-preview" }],
      analytics_engine_datasets: [],
    });
  });

  it("뒤와 같은 데이터셋에 적는다", () => {
    const back = readFileSync(resolve(WEB, "wrangler.jsonc"), "utf8");
    for (const { binding, dataset } of config.analytics_engine_datasets) {
      expect(back).toContain(`{ "binding": "${binding}", "dataset": "${dataset}" }`);
    }
  });
});
