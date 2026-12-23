// @vitest-environment jsdom
/**
 * 날짜 도구 입구의 누름 처리 시험이다.
 * 보통 누름은 date_tool_entry_click 을 한 번 보낸 뒤 이동하고, 새 탭으로 여는 누름은 세기만 하고 막지 않는다.
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";

import { DateToolEntryList } from "../DateToolEntryList";

let probe: ReturnType<typeof installGtagProbe>;
/** 이동할 때마다 그 주소와 그때까지 보낸 누름 이벤트 수를 적는다. */
let moves: Array<{ url: string; clicksBefore: number }> = [];
const originalLocation = Object.getOwnPropertyDescriptor(globalThis, "location");

const clicks = () => probe.calls.filter((call) => call.name === "date_tool_entry_click");
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

function reinstallProbe(consent: "granted" | "denied"): void {
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
  probe = installGtagProbe({ consent });
}

beforeEach(() => {
  moves = [];
  const real = window.location;
  // jsdom 의 location.assign 은 덮어쓸 수 없어서 읽기는 실제 값에 넘기고 assign 만 기록하는 대역을 둔다
  const stub = new Proxy({} as Location, {
    get(_target, prop) {
      if (prop === "assign") return (url: string) => moves.push({ url: String(url), clicksBefore: clicks().length });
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

function entry(tool: string, place: "home" | "result" = "result"): HTMLElement {
  const { container } = render(<DateToolEntryList locale="ko" place={place} />);
  const link = container.querySelector<HTMLElement>(`[data-date-tool-entry="${tool}"]`);
  if (!link) throw new Error(`${tool} 입구가 없다`);
  return link;
}

describe("날짜 도구 입구 누름", () => {
  it.each([
    ["home", "manse"],
    ["result", "iljin"],
    ["result", "taekil"],
  ] as const)("%s 자리의 %s 를 연달아 눌러도 이벤트를 한 번 보낸 뒤 한 번만 이동한다", async (place, tool) => {
    const link = entry(tool, place);
    expect(fireEvent.click(link), "보통 누름은 기본 동작을 막는다").toBe(false);
    expect(fireEvent.click(link), "두 번째 누름도 기본 동작을 막는다").toBe(false);
    await settle();
    expect(clicks()).toHaveLength(1);
    expect(clicks()[0]?.params).toMatchObject({ place, tool });
    expect(moves).toEqual([{ url: `/${tool}`, clicksBefore: 1 }]);
    expect(probe.calls.filter((call) => call.name === "home_card_click")).toHaveLength(0);
  });

  it("뒤로 가기로 페이지가 되살아나면 다시 누를 수 있다", async () => {
    const link = entry("manse");
    fireEvent.click(link);
    await settle();
    window.dispatchEvent(new Event("pageshow"));
    fireEvent.click(link);
    await settle();
    expect(clicks()).toHaveLength(2);
    expect(moves.map(({ url }) => url)).toEqual(["/manse", "/manse"]);
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["Meta", { metaKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
  ])("%s 를 누른 채 누르면 기본 동작을 두고 이벤트만 보낸다", async (_label, init) => {
    expect(fireEvent.click(entry("iljin"), init), "기본 동작을 막지 않는다").toBe(true);
    await settle();
    expect(clicks().map((call) => call.params?.tool)).toEqual(["iljin"]);
    expect(moves).toEqual([]);
  });

  it.each([
    ["가운데", 1, 1],
    ["오른쪽", 2, 0],
  ])("%s 단추는 기본 동작을 두고 이벤트를 정한 수만큼 보낸다", async (_label, button, expected) => {
    const press = new MouseEvent("auxclick", { bubbles: true, button, cancelable: true });
    expect(fireEvent(entry("taekil"), press), "기본 동작을 막지 않는다").toBe(true);
    await settle();
    expect(clicks()).toHaveLength(expected);
    expect(moves).toEqual([]);
  });

  it("분석을 거부했으면 이벤트 없이 이동한다", async () => {
    reinstallProbe("denied");
    fireEvent.click(entry("manse"));
    await settle();
    expect(clicks()).toHaveLength(0);
    expect(moves.map(({ url }) => url)).toEqual(["/manse"]);
  });
});
