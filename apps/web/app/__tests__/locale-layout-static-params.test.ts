// @vitest-environment node
/**
 * `[locale]` 레이아웃의 `generateStaticParams` 가 빌드 때 스위치 조합을 검사하는지 본다.
 * 틀린 조합이면 던져서 빌드가 멈추고, 맞는 조합이면 켜진 언어마다 한 줄씩 돌려준다.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { GlobalLaunchConfigError } from "@/i18n/config";

import { generateStaticParams } from "../[locale]/layout";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

afterEach(() => {
  vi.unstubAllEnvs();
});

function stubSwitches(env: { enabled: string; launch: string; sales: string }) {
  vi.stubEnv("ENABLED_LOCALES", env.enabled);
  vi.stubEnv("GLOBAL_LAUNCH", env.launch);
  vi.stubEnv("GLOBAL_SALES", env.sales);
}

describe("[locale] 레이아웃의 generateStaticParams", () => {
  it("환경 값이 없으면 ko 하나만 돌려준다", () => {
    stubSwitches({ enabled: "", launch: "", sales: "" });

    expect(generateStaticParams()).toEqual([{ locale: "ko" }]);
  });

  it("en 이 꺼진 채 GLOBAL_LAUNCH 를 켜면 GlobalLaunchConfigError 로 던진다", () => {
    stubSwitches({ enabled: "ko", launch: "on", sales: "" });

    expect(() => generateStaticParams()).toThrow(GlobalLaunchConfigError);
  });

  it("GLOBAL_LAUNCH 없이 GLOBAL_SALES 만 켜면 GlobalLaunchConfigError 로 던진다", () => {
    stubSwitches({ enabled: "ko,en", launch: "", sales: "on" });

    expect(() => generateStaticParams()).toThrow(GlobalLaunchConfigError);
  });

  it("ENABLED_LOCALES=ko,en 에 두 스위치를 켜면 ko 와 en 을 돌려준다", () => {
    stubSwitches({ enabled: "ko,en", launch: "on", sales: "on" });

    expect(generateStaticParams()).toEqual([{ locale: "ko" }, { locale: "en" }]);
  });
});
