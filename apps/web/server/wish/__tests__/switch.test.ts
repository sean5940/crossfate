// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { FREE_OPEN_TERMS_EFFECTIVE_DATE, PRIVACY_2027_EFFECTIVE_DATE, WISH_SLIP_TERMS_EFFECTIVE_DATE, legalDocs } from "@/lib/legal";
import type { PaymentConfig } from "@/lib/payment/config";
import { WISH_LINE_END, WISH_SALE_END, WISH_SALE_START } from "@/lib/wish/product";
import { WISH_END } from "@/lib/bell/wish";

import { isOwnOpenOn, wishSale } from "../switch";

vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: () => ({ env: {} }) }));

const portone = (channelType: "LIVE" | "TEST"): PaymentConfig => ({
  mode: "portone",
  apiSecret: "a",
  webhookSecret: "w",
  storeId: "s",
  channelKey: "c",
  channelType,
});
const LIVE = portone("LIVE");
const TEST = portone("TEST");
const at = (time: string) => new Date(`${time}+09:00`);
const SELLING = at("2027-01-20T12:00:00");

afterEach(() => vi.unstubAllEnvs());

describe("1,000원 소원지를 파는 때", () => {
  it.each([
    ["2027-01-07T23:59:59", "before"],
    ["2027-01-08T00:00:00", "open"],
    ["2027-02-14T22:59:59", "open"],
    ["2027-02-14T23:00:00", "ended"],
  ] as const)("켜 두면 %s 에는 %s 다", (time, expected) => {
    vi.stubEnv("WISH_SALES", "on");
    expect(wishSale("ko", at(time), LIVE)).toBe(expected);
  });

  it.each([
    ["2027-01-07T23:59:59", "before"],
    ["2027-01-08T00:00:00", "off"],
    ["2027-02-14T23:00:00", "ended"],
  ] as const)("비밀값이 없으면 %s 에는 %s 다", (time, expected) => {
    expect(wishSale("ko", at(time), LIVE)).toBe(expected);
  });

  it.each(["en", "ja", "zh-hant", "th"])("%s 화면에서는 켜 두어도 팔지 않는다", (locale) => {
    vi.stubEnv("WISH_SALES", "on");
    expect(wishSale(locale, SELLING, LIVE)).toBe("before");
  });

  it.each<[string, PaymentConfig]>([
    ["개발용", { mode: "dev" }],
    ["값이 빠진", { mode: "misconfigured", missing: ["PORTONE_STORE_ID"] }],
  ])("%s 결제 설정이면 팔지 않는다", (_, config) => {
    vi.stubEnv("WISH_SALES", "on");
    expect(wishSale("ko", SELLING, config)).toBe("off");
  });

  it("test 는 시험 채널에서만 파는 날을 기다리지 않는다", () => {
    vi.stubEnv("WISH_SALES", "test");
    const early = at("2026-12-28T12:00:00");
    expect(wishSale("ko", early, TEST)).toBe("open");
    expect(wishSale("ko", early, LIVE)).toBe("before");
    expect(wishSale("ko", SELLING, LIVE)).toBe("off");
    expect(wishSale("ko", WISH_SALE_END, TEST)).toBe("ended");
  });

  it("세 문서의 새 판이 적용되기 전에 팔지 않는다", () => {
    const started = new Date(WISH_SALE_START.getTime() + 9 * 3_600_000).toISOString().slice(0, 10);
    for (const date of [FREE_OPEN_TERMS_EFFECTIVE_DATE, WISH_SLIP_TERMS_EFFECTIVE_DATE, PRIVACY_2027_EFFECTIVE_DATE]) {
      expect(started >= date).toBe(true);
    }
    for (const doc of legalDocs("ko")) expect(started >= doc.updatedAt, doc.slug).toBe(true);
  });

  it("줄을 걷는 때는 모두의 소원줄과 같다", () => {
    expect(WISH_LINE_END).toEqual(WISH_END);
  });
});

it("고쳐 쓴 글을 펴는 일은 on 일 때만 받는다", () => {
  expect(isOwnOpenOn()).toBe(false);
  for (const [value, on] of [["off", false], ["test", false], ["on", true], [" ON ", true]] as const) {
    vi.stubEnv("WISH_OWN_OPEN", value);
    expect(isOwnOpenOn()).toBe(on);
  }
});
