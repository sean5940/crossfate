// smoke.mjs 는 import 하는 순간 브라우저를 띄워 시험에서 부를 수 없다.
// 표지 함수를 정해진 자리에서 부르는지는 소스 글자의 순서와 개수로 지킨다.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const smokeSource = readFileSync(join(ROOT, "scripts/smoke.mjs"), "utf8");

const count = (pattern) => smokeSource.match(pattern)?.length ?? 0;
const at = (needle) => {
  const index = smokeSource.indexOf(needle);
  expect(index, `smoke.mjs 에 ${needle} 가 있다`).toBeGreaterThanOrEqual(0);
  return index;
};

describe("smoke.mjs 대상 막기 위치", () => {
  it("대상 막기는 인자 오류 처리 뒤이고 영어판 모드 분기와 기존 모드 브라우저 띄우기 앞이다", () => {
    const argError = at("if (globalArgs.error)");
    const guard = at("guardSmokeTarget(");
    expect(guard).toBeGreaterThan(argError);
    expect(guard).toBeLessThan(at("process.exit(await runGlobalMode(globalArgs))"));
    expect(guard).toBeLessThan(at("const browser = await launch();"));
  });

  it("시작 줄을 내는 가드 호출은 대상 막기와 영어판 모드 분기 뒤다", () => {
    const guarded = at("runGuardedSmoke({");
    expect(guarded).toBeGreaterThan(at("guardSmokeTarget("));
    expect(guarded).toBeGreaterThan(at("process.exit(await runGlobalMode(globalArgs))"));
  });

  it("막힌 줄을 표준 오류에 쓰고 그 종료 코드로 끝낸다", () => {
    const guard = at("guardSmokeTarget(");
    const block = smokeSource.slice(guard, guard + 300);
    expect(block).toMatch(/console\.error\(targetGuard\.line\)/);
    expect(block).toMatch(/process\.exit\(targetGuard\.exitCode\)/);
  });
});

describe("smoke.mjs 표지 헤더", () => {
  it("브라우저 문맥은 표지 문맥을 만드는 함수 한 곳에서 newSmokeContext 로만 만들고 browser.newPage 는 부르지 않는다", () => {
    expect(count(/\.newContext\(/g)).toBe(0);
    expect(count(/\bbrowser\.newPage\(/g)).toBe(0);
    expect(count(/\bnewSmokeContext\(/g)).toBe(1);
    const helper = smokeSource.match(/async function newMarkedContext[\s\S]*?\n}\n/)?.[0] ?? "";
    expect(helper).toContain("newSmokeContext(");
    expect(helper).toContain("smokeMarkerHeaders(markerToken, smokeRunId)");
  });

  it("토큰이 있을 때만 문맥에 route 를 걸어 외부 origin 요청의 표지 헤더를 뺀다", () => {
    const helper = smokeSource.match(/async function newMarkedContext[\s\S]*?\n}\n/)?.[0] ?? "";
    expect(helper.indexOf("if (markerToken)")).toBeGreaterThanOrEqual(0);
    expect(helper.indexOf("context.route(")).toBeGreaterThan(helper.indexOf("if (markerToken)"));
    expect(helper).toContain("stripSmokeHeadersForOrigin(");
  });

  it("영어판 모드 요청 헤더에 표지 헤더 둘을 더한다", () => {
    expect(smokeSource).toContain("headers: { ...smokeMarkerHeaders(markerToken, smokeRunId), ...headers }");
  });
});

describe("smoke.mjs 결과 아이디 모으기와 끝 확인", () => {
  it("결과 화면으로 가는 이동마다 그 주소에서 아이디를 모으고 궁합 화면은 링크에서 모은다", () => {
    // 영어판 모드의 결과 준비(createGlobalFixtures)는 끝 확인을 하지 않아 기존 흐름 부분만 센다.
    const flow = smokeSource.slice(at("const browser = await launch();"));
    const resultNavigations =
      (flow.match(/waitForURL\("\*\*\/result\/\*\*"/g)?.length ?? 0) +
      (flow.match(/waitForURL\(\(u\) => u\.href\.includes\("\/result\/"\)/g)?.length ?? 0);
    expect(resultNavigations).toBe(5);
    expect(flow.match(/noteResult\(page\.url\(\)\);/g)?.length ?? 0).toBe(resultNavigations);
    expect(flow.match(/await noteMatchResults\(page\);/g)?.length ?? 0).toBe(1);
  });

  it("결과 아이디는 가드가 넘긴 기록기에만 넣는다", () => {
    expect(count(/smokeRecorder\.addResultId\(/g)).toBe(2);
    expect(smokeSource).not.toMatch(/\bresultIds\.add\(/);
    const flow = smokeSource.match(/async function legacyFlow\(recorder\) \{[\s\S]*?\n}\n/)?.[0] ?? "";
    expect(flow).toContain("smokeRecorder = recorder;");
  });

  it("궁합 화면에서 결과 아이디를 둘 모으지 못하면 실패로 기록한다", () => {
    const helper = smokeSource.match(/async function noteMatchResults[\s\S]*?\n}\n/)?.[0] ?? "";
    expect(helper).toMatch(/check\("궁합 화면에서 두 사람의 결과 아이디를 모은다", collected >= 2/);
  });

  it("기존 모드 흐름은 가드 한 번으로 감싸고 그 반환 종료 코드로 끝낸다", () => {
    expect(count(/runGuardedSmoke\(/g)).toBe(1);
    expect(count(/finishSmokeRun\(/g)).toBe(0);
    const guarded = at("runGuardedSmoke({");
    const call = smokeSource.slice(guarded, smokeSource.indexOf("});", guarded));
    expect(call).toContain("body: legacyFlow");
    expect(call).toContain("logError: console.error");
    expect(smokeSource.slice(guarded)).toContain("process.exit(guarded.exitCode)");
    expect(smokeSource).not.toContain("process.exit(summary.exitCode)");
  });

  it("body 함수는 브라우저를 finally 에서 닫고 합계의 종료 코드를 돌려주며 프로세스를 끝내지 않는다", () => {
    const flow = smokeSource.match(/async function legacyFlow\(recorder\) \{[\s\S]*?\n}\n/)?.[0] ?? "";
    const steps = smokeSource.match(/async function legacySteps\([\s\S]*?\n}\n}\n/)?.[0] ?? "";
    expect(flow, "legacyFlow 본문").not.toBe("");
    expect(steps, "legacySteps 본문").not.toBe("");
    expect(flow.indexOf("await browser.close();")).toBeGreaterThan(flow.indexOf("} finally {"));
    expect(flow.indexOf("const summary = summarizeResults(results);")).toBeGreaterThan(flow.indexOf("await browser.close();"));
    expect(flow).toContain("return summary.exitCode;");
    expect(flow).toContain("await legacySteps(");
    expect(flow).not.toMatch(/process\.exit/);
    expect(steps).not.toMatch(/process\.exit/);
  });

  it("process.exit 는 브라우저를 띄우기 전 세 자리와 가드 반환으로 끝내는 한 자리뿐이다", () => {
    const exits = [...smokeSource.matchAll(/process\.exit(?:Code)?\b[^\n]*/g)].map((m) => m[0]);
    expect(exits).toEqual([
      "process.exit(2);",
      "process.exit(targetGuard.exitCode);",
      "process.exit(await runGlobalMode(globalArgs));",
      "process.exit(guarded.exitCode);",
    ]);
  });
});

// apps/web 과 scripts 의 시험이 아닌 소스에서 이 이름이 든 줄은 상수 정의 한 줄과 환경 읽기 한 줄뿐이다.
// 값 문자열은 어디에도 적지 않는다. 주석에 이름을 풀어 써도 이 시험이 막는다.
describe("표지 토큰 환경 변수 이름", () => {
  it("시험이 아닌 소스에서 그 이름이 든 줄은 상수 정의와 환경 읽기 두 줄뿐이다", () => {
    const tracked = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "apps/web", "scripts"], {
      cwd: ROOT,
      encoding: "utf8",
    })
      .split("\n")
      .filter((file) => file !== "" && !file.includes("/__tests__/") && !/\.test\.[a-z]+$/.test(file));
    const needle = ["SMOKE", "MARKER", "TOKEN"].join("_");
    const lines = [];
    for (const file of tracked) {
      const buffer = readFileSync(join(ROOT, file));
      if (buffer.includes(0)) continue;
      buffer
        .toString("utf8")
        .split("\n")
        .forEach((text, index) => {
          if (text.includes(needle)) lines.push(`${file}:${index + 1} ${text.trim()}`);
        });
    }
    expect(lines).toHaveLength(2);
    expect(lines.some((line) => line.startsWith("apps/web/server/smoke-marker/marker.ts:") && line.includes("export const SMOKE_MARKER_SECRET_ENV"))).toBe(true);
    expect(lines.some((line) => line.startsWith("scripts/smoke.mjs:") && line.includes(`process.env.${needle}`))).toBe(true);
    // 저장소 파일을 모두 읽어 병렬 부하에서 기본 5초 한도를 넘긴 적이 있다(CI 자체 호스팅 러너·로컬 모두).
  }, 60_000);
});
