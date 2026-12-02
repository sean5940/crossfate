// @vitest-environment node
/**
 * three-js-bucket node 갈래 실행 환경 확인이다(이름 앞머리 `env:`). TC 가 아니다.
 * 시험 도움 `web-server.ts` 의 `threeMarkersIn` 과 ADR-0052 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을 import 할 수 있는지 본다.
 */

import { describe, expect, it } from "vitest";

import { OMIKUJI_ACCEPTANCE_BASELINE, runAcceptanceDirs } from "@/test-support/acceptance-run";

import { THREE_MARKERS, initialScriptUrls, threeMarkersIn } from "./web-server";

describe("env: three-js-bucket node 갈래", () => {
  it("env: web-server.ts 의 three 표지 도움을 import 할 수 있다", () => {
    expect(THREE_MARKERS.length).toBeGreaterThan(0);
    expect(threeMarkersIn("x THREE.WebGLRenderer y")).toEqual(["THREE.WebGLRenderer"]);
    expect(threeMarkersIn("const a = 1")).toEqual([]);
    expect(initialScriptUrls('<script src="/_next/a.js"></script>', "http://127.0.0.1:1")).toEqual(["http://127.0.0.1:1/_next/a.js"]);
  });

  it("env: ADR-0052 앞 증분 인수 시험 실행 도움을 import 할 수 있다", () => {
    expect(typeof runAcceptanceDirs).toBe("function");
    expect(OMIKUJI_ACCEPTANCE_BASELINE["test/acceptance/epic-20261119-i2"]).toBeGreaterThanOrEqual(1);
  });
});
