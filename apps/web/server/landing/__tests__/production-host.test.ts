// @vitest-environment node
import { describe, expect, it } from "vitest";

import { isProductionHost, noindexOffProduction } from "@/lib/hostPolicy";

const HOSTS = [
  "crossfate.app",
  "www.crossfate.app",
  "CrossFate.APP",
  "api.crossfate.app",
  "crossfate.app.evil.com",
  "notcrossfate.app",
  "crossfate-preview.example.workers.dev",
  "localhost",
];

describe("운영 호스트 판정", () => {
  it("isProductionHost 는 운영 호스트 둘만 참이고 대소문자를 가리지 않는다", () => {
    expect(isProductionHost("crossfate.app")).toBe(true);
    expect(isProductionHost("www.crossfate.app")).toBe(true);
    expect(isProductionHost("CrossFate.APP")).toBe(true);
    expect(isProductionHost("api.crossfate.app")).toBe(false);
    expect(isProductionHost("crossfate.app.evil.com")).toBe(false);
    expect(isProductionHost("")).toBe(false);
  });

  it("noindexOffProduction 과 같은 집합을 본다", () => {
    for (const host of HOSTS) {
      const marked = noindexOffProduction(`https://${host.toLowerCase()}/`, new Response("x")).headers.has("x-robots-tag");
      expect(marked, host).toBe(!isProductionHost(host));
    }
  });
});
