// @vitest-environment node
/**
 * 무료 열기 동안 결제 화면 주소가 어디로 가는지 본다(ADR-0069 2.8).
 * 경로 판정(`checkoutRedirectPath`), rewrite 규칙, 307 을 내는 라우트 핸들러를 차례로 확인한다.
 * 저장소 조회는 대역이다. 핸들러 시험만 조회 모듈을 대역으로 바꾼다.
 */

import { describe, expect, it, vi } from "vitest";

import { SUPPORTED_LOCALES } from "@/i18n/config";

import nextConfig from "../../../next.config";
import {
  CHECKOUT_REDIRECT_ENDPOINT,
  checkoutRedirectInputOf,
  checkoutRedirectPath,
  checkoutRedirectRewrites,
  type CheckoutRedirectLookup,
} from "../checkout-redirect";

const lookupState = vi.hoisted(() => ({ readings: new Set<string>(), matches: new Set<string>() }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/paid-sale/checkout-redirect-lookup", () => ({
  checkoutRedirectLookup: () => ({
    readingExists: async (id: string) => lookupState.readings.has(id),
    matchExists: async (id: string) => lookupState.matches.has(id),
  }),
}));

function lookupOf(readings: string[], matches: string[]): CheckoutRedirectLookup {
  return {
    readingExists: async (id) => readings.includes(id),
    matchExists: async (id) => matches.includes(id),
  };
}

const LOOKUP = lookupOf(["r-1"], ["m-1"]);

describe("결제 화면 주소의 보낼 곳", () => {
  it("있는 결과의 결제 화면은 그 결과 주소로 간다", async () => {
    expect(await checkoutRedirectPath({ kind: "result", id: "r-1", locale: "ko" }, LOOKUP)).toBe("/ko/result/r-1");
  });

  it("있는 궁합의 결제 화면은 그 궁합 주소로 간다", async () => {
    expect(await checkoutRedirectPath({ kind: "match", id: "m-1", locale: "en" }, LOOKUP)).toBe("/en/match/m-1");
  });

  it("없는 결과·없는 궁합·그룹 결제 화면은 그 언어의 첫 화면으로 간다", async () => {
    const paths = await Promise.all([
      checkoutRedirectPath({ kind: "result", id: "none", locale: "ko" }, LOOKUP),
      checkoutRedirectPath({ kind: "match", id: "none", locale: "ko" }, LOOKUP),
      checkoutRedirectPath({ kind: "group", id: "r-1", locale: "ko" }, LOOKUP),
    ]);
    expect(paths).toEqual(["/ko", "/ko", "/ko"]);
  });

  it("결과 아이디로 궁합 결제 화면을 열면 결과 주소로 가지 않는다", async () => {
    expect(await checkoutRedirectPath({ kind: "match", id: "r-1", locale: "ko" }, LOOKUP)).toBe("/ko");
  });

  it("모르는 언어·모르는 종류·빈 아이디는 한국어 첫 화면으로 간다", async () => {
    const paths = await Promise.all([
      checkoutRedirectPath({ kind: "result", id: "r-1", locale: "xx" }, LOOKUP),
      checkoutRedirectPath({ kind: "evil", id: "r-1", locale: "ko" }, LOOKUP),
      checkoutRedirectPath({ kind: "result", id: null, locale: null }, LOOKUP),
    ]);
    expect(paths).toEqual(["/ko/result/r-1", "/ko", "/ko"]);
  });

  it("아이디의 빗금과 물음표는 인코딩되어 다른 경로로 새지 않는다", async () => {
    const lookup = lookupOf(["a/../b?x"], []);
    expect(await checkoutRedirectPath({ kind: "result", id: "a/../b?x", locale: "ko" }, lookup)).toBe(
      "/ko/result/a%2F..%2Fb%3Fx",
    );
  });
});

describe("결제 화면 주소 rewrite 규칙", () => {
  it("언어 접두어가 있는 주소와 없는 주소를 모두 라우트 핸들러로 돌린다", () => {
    const rules = checkoutRedirectRewrites();
    expect(rules.map((rule) => rule.destination)).toEqual([
      `${CHECKOUT_REDIRECT_ENDPOINT}?kind=:kind&id=:id&locale=:locale`,
      `${CHECKOUT_REDIRECT_ENDPOINT}?kind=:kind&id=:id&locale=ko`,
    ]);
    expect(rules[0]?.source).toBe(`/:locale(${SUPPORTED_LOCALES.join("|")})/:kind(result|match|group)/:id/checkout`);
    expect(rules[1]?.source).toBe("/:kind(result|match|group)/:id/checkout");
  });

  it("next.config 의 beforeFiles 가 이 규칙을 그대로 싣는다", async () => {
    const rewrites = await nextConfig.rewrites?.();
    const beforeFiles = rewrites !== undefined && !Array.isArray(rewrites) ? rewrites.beforeFiles : [];
    expect(beforeFiles).toEqual(checkoutRedirectRewrites());
  });
});

describe("결제 화면 돌려보내기 라우트 핸들러", () => {
  it("있는 결과면 307 로 결과 주소를 Location 에 싣고 캐시하지 않는다", async () => {
    lookupState.readings = new Set(["r-1"]);
    const { GET } = await import("@/app/api/paid-sale/checkout-redirect/route");

    const response = await GET(new Request(`https://crossfate.test${CHECKOUT_REDIRECT_ENDPOINT}?kind=result&id=r-1&locale=ko`));

    expect([response.status, response.headers.get("Location"), response.headers.get("cache-control")]).toEqual([
      307,
      "/ko/result/r-1",
      "no-store",
    ]);
  });

  it("그룹 결제 화면이면 307 로 첫 화면을 Location 에 싣는다", async () => {
    const { GET } = await import("@/app/api/paid-sale/checkout-redirect/route");

    const response = await GET(new Request(`https://crossfate.test${CHECKOUT_REDIRECT_ENDPOINT}?kind=group&id=g-1&locale=ko`));

    expect([response.status, response.headers.get("Location")]).toEqual([307, "/ko"]);
  });

  it("rewrite 전 원래 주소로 불려도 경로에서 종류·아이디·언어를 읽어 결과 주소로 보낸다", async () => {
    lookupState.readings = new Set(["r-1"]);
    lookupState.matches = new Set(["m-1"]);
    const { GET } = await import("@/app/api/paid-sale/checkout-redirect/route");

    const responses = await Promise.all([
      GET(new Request("https://crossfate.test/ko/result/r-1/checkout?product=week-deep")),
      GET(new Request("https://crossfate.test/en/match/m-1/checkout")),
      GET(new Request("https://crossfate.test/match/m-1/checkout")),
      GET(new Request("https://crossfate.test/ko/group/g-1/checkout")),
    ]);

    expect(responses.map((response) => response.headers.get("Location"))).toEqual([
      "/ko/result/r-1",
      "/en/match/m-1",
      "/ko/match/m-1",
      "/ko",
    ]);
  });
});

describe("결제 화면 주소에서 판정 입력 읽기", () => {
  it("결제 화면 모양이 아닌 경로와 깨진 인코딩은 종류를 비운다", () => {
    expect([
      checkoutRedirectInputOf(new URL("https://crossfate.test/ko/result/r-1")),
      checkoutRedirectInputOf(new URL("https://crossfate.test/ko/result/%E0%A4%A/checkout")).kind,
    ]).toEqual([{ kind: null, id: null, locale: null }, null]);
  });

  it("인코딩된 아이디는 풀어서 읽는다", () => {
    expect(checkoutRedirectInputOf(new URL("https://crossfate.test/ko/result/a%20b/checkout"))).toEqual({
      kind: "result",
      id: "a b",
      locale: "ko",
    });
  });
});
