// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 테스트 실행 환경 확인(jsdom, plan-qa-05)이다. TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * jsdom 에 `Element.prototype.animate`·`DeviceMotionEvent` 가 없다는 것(그래서 TC 가 `stubAnimate`·센서 표본 도우미를 쓴다),
 * 시험 도움 셋(`stubAnimate`·`motionSample`·`rotationDeg`)과 기준 파일 도움 모듈을 import 할 수 있다는 것을 본다.
 * 시험 도움은 함수 꼴만 보고 TC 머리 단언이 볼 성질은 여기서 견주지 않는다.
 */

import { describe, expect, it, vi } from "vitest";

import { motionSample, rotationDeg, stubAnimate } from "@/test-support/omikuji";

import { dumpOmikujiDisclaimerBaseline, readOmikujiDisclaimerBaseline } from "./disclaimer-baseline";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

describe("env: svg-css-8-280ms jsdom 실행 환경", () => {
  it("env: jsdom 에 Element.prototype.animate 가 없다", () => {
    expect(typeof (Element.prototype as { animate?: unknown }).animate).toBe("undefined");
  });

  it("env: 센서 표본은 window 에 보낼 수 있는 devicemotion 이벤트다", () => {
    // jsdom 30 은 DeviceMotionEvent 생성자를 갖고 있다(테스트 계획 1절은 없다고 보았다). TC 는 생성자 대신 이 도우미를 쓴다.
    const sample = motionSample({ x: 1 });
    expect(sample).toBeInstanceOf(Event);
    expect(sample.type).toBe("devicemotion");
    let heard = 0;
    const onMotion = (): void => {
      heard += 1;
    };
    window.addEventListener("devicemotion", onMotion);
    window.dispatchEvent(sample);
    window.removeEventListener("devicemotion", onMotion);
    expect(heard).toBe(1);
  });

  it("env: 시험 도움 셋과 기준 파일 도움 모듈을 import 한다", () => {
    expect(typeof stubAnimate).toBe("function");
    expect(typeof motionSample).toBe("function");
    expect(typeof rotationDeg).toBe("function");
    expect(typeof dumpOmikujiDisclaimerBaseline).toBe("function");
    expect(typeof readOmikujiDisclaimerBaseline).toBe("function");
  });
});
