// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { PRIVACY_2027_EFFECTIVE_DATE, WISH_SLIP_TERMS_EFFECTIVE_DATE, legalDocAt, legalDocs } from "@/lib/legal";
import type { PaymentConfig } from "@/lib/payment/config";
import { WISH_LINE_END, WISH_SALE_END, WISH_SALE_START, WISH_TERMS_START, needsEarlyTerms } from "@/lib/wish/product";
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
/** 결제 화면이 새 판에 동의를 받는 세 문서다. */
const AGREED_DOCS = ["terms", "privacy", "refund"];

afterEach(() => vi.unstubAllEnvs());

describe("1,000원 소원지를 파는 때", () => {
  it.each([
    ["2026-12-29T23:59:59", "before"],
    ["2026-12-30T00:00:00", "open"],
    ["2027-02-14T22:59:59", "open"],
    ["2027-02-14T23:00:00", "ended"],
  ] as const)("켜 두면 %s 에는 %s 다", (time, expected) => {
    vi.stubEnv("WISH_SALES", "on");
    expect(wishSale("ko", at(time), LIVE)).toBe(expected);
  });

  it.each([
    ["2026-12-29T23:59:59", "before"],
    ["2026-12-30T00:00:00", "off"],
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

  it("따로 동의를 받는 기간은 세 문서의 새 판이 적용되는 날 0시에 끝난다", () => {
    const applied = "2027-01-08";
    expect(WISH_TERMS_START).toEqual(at(`${applied}T00:00:00`));
    expect([WISH_SLIP_TERMS_EFFECTIVE_DATE, PRIVACY_2027_EFFECTIVE_DATE]).toEqual([applied, applied]);
    expect(legalDocs("ko").map(({ slug, updatedAt }) => [slug, updatedAt])).toEqual(AGREED_DOCS.map((slug) => [slug, applied]));
    expect(needsEarlyTerms(at("2027-01-07T23:59:59"))).toBe(true);
    expect(needsEarlyTerms(WISH_TERMS_START)).toBe(false);
  });

  it("파는 첫 순간부터 새 판이 적용되기 직전까지 세 문서 모두 그 새 판을 미리 보인다", () => {
    const upcoming = (now: Date) => legalDocs("ko").map((doc) => [doc.slug, legalDocAt(doc, now, "ko").upcoming?.updatedAt]);
    const january = AGREED_DOCS.map((slug) => [slug, "2027-01-08"]);
    const last = WISH_TERMS_START.getTime() - 1;
    let days = 0;
    for (let time = WISH_SALE_START.getTime(); time <= last; time += 86_400_000) {
      expect(upcoming(new Date(time)), new Date(time).toISOString()).toEqual(january);
      days += 1;
    }
    expect(days).toBe(9);
    expect(upcoming(new Date(last))).toEqual(january);
    // 하루라도 당기면 약관과 환불 정책의 링크가 12월 30일 판을 가리킨다.
    expect(upcoming(new Date(WISH_SALE_START.getTime() - 1))).not.toEqual(january);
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
