// @vitest-environment jsdom
/**
 * 첫 화면 뽑기 입구 링크의 누름 처리 시험이다 (ADR-0055 2.2).
 * 보통 누름은 omikuji_entry_click 을 한 번 보낸 뒤 이동한다. 넘기는 중의 두 번째 누름은 무시한다.
 * 수정 키·가운데 단추 누름은 가로채지 않는다.
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { HomeOmikujiEntryLink } from "../HomeOmikujiEntryLink";

let probe: ReturnType<typeof installGtagProbe>;
let assigned: string[] = [];
const originalLocation = Object.getOwnPropertyDescriptor(globalThis, "location");

beforeEach(() => {
  assigned = [];
  const real = window.location;
  // jsdom 의 location.assign 은 덮어쓸 수 없어서 읽기는 실제 값에 넘기고 assign 만 기록하는 대역을 둔다
  const stub = new Proxy({} as Location, {
    get(_target, prop) {
      if (prop === "assign") return (url: string) => assigned.push(String(url));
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

function renderLink() {
  const view = render(<HomeOmikujiEntryLink href="/omikuji">흔들어 오늘의 운세 뽑기</HomeOmikujiEntryLink>);
  return view.getByRole("link");
}

describe("HomeOmikujiEntryLink", () => {
  it("보통 누름은 omikuji_entry_click 을 placement=home 으로 한 번 보내고 /omikuji 로 이동한다", async () => {
    const link = renderLink();
    expect(fireEvent.click(link), "보통 누름은 기본 동작을 막는다").toBe(false);
    expect(fireEvent.click(link), "두 번째 누름도 기본 동작을 막는다").toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 5));
    const clicks = probe.calls.filter((call) => call.name === "omikuji_entry_click");
    expect(clicks).toHaveLength(1);
    expect(clicks[0]?.params?.placement).toBe("home");
    expect(probe.calls.filter((call) => call.name === "home_card_click")).toHaveLength(0);
    expect(assigned).toEqual(["/omikuji"]);
  });

  it("뒤로 가기로 페이지가 되살아나면(pageshow) 다시 누를 수 있다", async () => {
    const link = renderLink();
    fireEvent.click(link);
    await new Promise((resolve) => setTimeout(resolve, 5));
    window.dispatchEvent(new Event("pageshow"));
    fireEvent.click(link);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(probe.calls.filter((call) => call.name === "omikuji_entry_click")).toHaveLength(2);
    expect(assigned).toEqual(["/omikuji", "/omikuji"]);
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["Meta", { metaKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
    ["가운데 단추", { button: 1 }],
  ])("%s 를 누른 채 누르면 이벤트도 이동도 가로채지 않는다", (_label, init) => {
    expect(fireEvent.click(renderLink(), init), "기본 동작을 막지 않는다").toBe(true);
    expect(probe.calls).toHaveLength(0);
    expect(assigned).toHaveLength(0);
  });
});
