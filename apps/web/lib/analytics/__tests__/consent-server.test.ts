import { describe, expect, it, vi } from "vitest";

import { readConsentFromRequest } from "../consent-server";

const jar = vi.hoisted(() => ({ values: {} as Record<string, string> }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name in jar.values ? { name, value: jar.values[name] } : undefined),
  }),
}));

describe("요청 쿠키에서 읽는 분석 동의", () => {
  it.each<{ when: string; values: Record<string, string>; expected: string | null }>([
    { when: "새 쿠키로 허용", values: { analytics_consent_2: "granted" }, expected: "granted" },
    { when: "예전 쿠키로 허용", values: { analytics_consent: "granted" }, expected: null },
    { when: "예전 쿠키로 거부", values: { analytics_consent: "denied" }, expected: "denied" },
    { when: "예전에 거부하고 새로 허용", values: { analytics_consent: "denied", analytics_consent_2: "granted" }, expected: "granted" },
    { when: "쿠키 없음", values: {}, expected: null },
  ])("$when 이면 $expected 로 읽는다", async ({ values, expected }) => {
    jar.values = values;
    expect(await readConsentFromRequest()).toBe(expected);
  });
});
