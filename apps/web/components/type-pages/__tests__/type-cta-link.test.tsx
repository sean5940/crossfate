// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { TypeCtaLink } from "@/components/type-pages/TypeCtaLink";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";

const TYPE_KEY = "발산-순환-속전-확장-만기";
const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

let probe: ReturnType<typeof installGtagProbe>;
let assigned: string[] = [];
const originalLocation = Object.getOwnPropertyDescriptor(globalThis, "location");

beforeEach(() => {
  assigned = [];
  const real = window.location;
  // jsdom 의 location.assign 은 덮어쓸 수 없어서 읽기는 실제 값에 넘기고 assign 만 기록하는 대역을 둔다
  const stub = new Proxy({} as Location, {
    get(_target, prop) {
      if (prop === "assign") return (url: string) => assigned.push(`${String(url)} 뒤 이벤트 ${clickEvents().length}건`);
      const value = Reflect.get(real, prop, real) as unknown;
      return typeof value === "function" ? value.bind(real) : value;
    },
  });
  Object.defineProperty(globalThis, "location", { configurable: true, writable: true, value: stub });
  probe = installGtagProbe({ consent: "granted" });
});

afterEach(() => {
  cleanup();
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
  if (originalLocation) Object.defineProperty(globalThis, "location", originalLocation);
});

function clickEvents() {
  return probe.calls.filter((call) => call.command === "event" && call.name === "type_cta_click");
}

/** GA4 기본 칸을 뺀 이벤트 매개변수다. */
function userParams(params: Record<string, unknown> | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(params ?? {}).filter(([key]) => !GA4_DEFAULT_KEYS.includes(key)));
}

function renderLink() {
  const view = render(
    <TypeCtaLink typeKey={TYPE_KEY} position="systems" href="/birth" variant="outline">
      내 유형 확인하기
    </TypeCtaLink>,
  );
  return view.getByRole("link");
}

describe("유형 페이지 버튼 클릭", () => {
  it("일반 클릭하면 유형 키와 버튼 위치를 담은 클릭 이벤트 1건을 보낸 뒤 생년월일 입력으로 이동한다", async () => {
    fireEvent.click(renderLink());
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(clickEvents()).toHaveLength(1);
    expect(userParams(clickEvents()[0]?.params)).toEqual({ type_key: TYPE_KEY, cta_position: "systems" });
    expect(assigned).toEqual(["/birth 뒤 이벤트 1건"]);
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["Meta", { metaKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
  ])("%s 를 누른 채 클릭하면 클릭 이벤트만 보내고 이동은 브라우저에 맡긴다", async (_label, init) => {
    const notPrevented = fireEvent.click(renderLink(), init);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(notPrevented).toBe(true);
    expect(clickEvents()).toHaveLength(1);
    expect(assigned).toEqual([]);
  });

  it("가운데 단추로 누르면 클릭 이벤트만 보내고 이동은 브라우저에 맡긴다", async () => {
    const notPrevented = fireEvent(renderLink(), new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 }));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(notPrevented).toBe(true);
    expect(clickEvents()).toHaveLength(1);
    expect(assigned).toEqual([]);
  });

  it("GA4 호출이 던져도 일반 클릭하면 생년월일 입력으로 이동한다", async () => {
    const link = renderLink();
    (window as unknown as { gtag: () => void }).gtag = () => {
      throw new Error("GA4 가 막혔다");
    };
    expect(() => fireEvent.click(link)).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(assigned).toEqual(["/birth 뒤 이벤트 0건"]);
  });
});
