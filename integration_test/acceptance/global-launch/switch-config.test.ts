// @vitest-environment node
/**
 * 스위치 조합 인수 테스트다. TC-global-launch-053 을 본다.
 *
 * 이 파일은 화면을 그리지 않아 셈 도우미 머리 단언을 두지 않는다.
 * 스위치 판정 함수의 진짜 판정을 보려고 `@/i18n/config` 를 대체하지 않는다.
 * 환경값은 객체로 넘기고 `process.env` 를 바꾸지 않는다.
 * 판정 함수가 던지면 값 대신 `던짐 <이름>` 글로 바꿔 견준다. 던지면 예외가 아니라 assertion 으로 실패한다.
 */

import { describe, expect, it, vi } from "vitest";

import {
  GlobalLaunchConfigError,
  assertGlobalLaunchConfig,
  isGlobalLaunchEnabled,
  isGlobalSalesOpen,
  isLocaleEnabled,
} from "@/i18n/config";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const L = { ENABLED_LOCALES: "ko,en" };

/** 판정 값이다. 던지면 `던짐 <이름>` 이다. */
function valueOrThrown(call: () => boolean): boolean | string {
  try {
    return call();
  } catch (error) {
    return `던짐 ${error instanceof Error ? error.name : String(error)}`;
  }
}

describe("TC-global-launch-053 스위치 조합과 빌드 검사", () => {
  it("TC-global-launch-053 켜진 언어 값이 없으면 en 은 꺼짐이고 ko,en 이면 켜짐이며 ko 는 늘 켜짐이다", () => {
    const values = [
      valueOrThrown(() => isLocaleEnabled("en", {})),
      valueOrThrown(() => isLocaleEnabled("en", L)),
      valueOrThrown(() => isLocaleEnabled("ko", {})),
    ];

    expect(values, "isLocaleEnabled 의 en·{} / en·ko,en / ko·{}").toEqual([false, true, true]);
  });

  it("TC-global-launch-053 영어판 스위치는 켜진 언어에 en 이 있고 GLOBAL_LAUNCH 가 on 일 때만 켜짐이다", () => {
    const values = [
      valueOrThrown(() => isGlobalLaunchEnabled({ ...L, GLOBAL_LAUNCH: "on" })),
      valueOrThrown(() => isGlobalLaunchEnabled({ ENABLED_LOCALES: "ko", GLOBAL_LAUNCH: "on" })),
      valueOrThrown(() => isGlobalLaunchEnabled(L)),
    ];

    expect(values, "isGlobalLaunchEnabled 의 ko,en·on / ko·on / ko,en").toEqual([true, false, false]);
  });

  it("TC-global-launch-053 판매 스위치는 영어판 스위치와 GLOBAL_SALES 가 모두 on 일 때만 열리고 영어판 스위치만 켠 지금 운영 값에서는 닫힘이다", () => {
    const values = [
      valueOrThrown(() => isGlobalSalesOpen({ ...L, GLOBAL_LAUNCH: "on", GLOBAL_SALES: "on" })),
      valueOrThrown(() => isGlobalSalesOpen({ ...L, GLOBAL_SALES: "on" })),
      valueOrThrown(() => isGlobalSalesOpen({ ...L, GLOBAL_LAUNCH: "on" })),
      valueOrThrown(() => isGlobalSalesOpen({ ...L, GLOBAL_LAUNCH: "on", GLOBAL_SALES: "off" })),
    ];

    expect(values, "isGlobalSalesOpen 의 launch·sales on / sales 만 on / launch 만 on / sales off").toEqual([true, false, false, false]);
  });

  it("TC-global-launch-053 빌드 검사는 맞는 조합 셋을 통과시키고 켜진 언어에 en 이 없는 영어판 스위치와 영어판 스위치 없는 판매 스위치에서 던진다", () => {
    expect(() => assertGlobalLaunchConfig({}), "{}").not.toThrow();
    expect(() => assertGlobalLaunchConfig({ ...L, GLOBAL_LAUNCH: "on" }), "ko,en·launch on").not.toThrow();
    expect(() => assertGlobalLaunchConfig({ ...L, GLOBAL_LAUNCH: "on", GLOBAL_SALES: "on" }), "ko,en·launch on·sales on").not.toThrow();
    expect(() => assertGlobalLaunchConfig({ ENABLED_LOCALES: "ko", GLOBAL_LAUNCH: "on" }), "ko·launch on").toThrow(GlobalLaunchConfigError);
    expect(() => assertGlobalLaunchConfig({ ...L, GLOBAL_SALES: "on" }), "ko,en·sales on").toThrow(GlobalLaunchConfigError);
  });
});
