// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";

import { DateToolEntryList } from "../DateToolEntryList";
import { DateToolEntryTracker } from "../DateToolEntryTracker";

type Observed = {
  callback: IntersectionObserverCallback;
  threshold: IntersectionObserverInit["threshold"];
  targets: Element[];
  disconnected: boolean;
};

/** 관찰을 시작한 요소와 콜백을 모아 두고 시험이 얼마나 보였는지 직접 알린다. */
const observers: Observed[] = [];
class FakeIntersectionObserver {
  private readonly entry: Observed;
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.entry = { callback, threshold: options?.threshold, targets: [], disconnected: false };
    observers.push(this.entry);
  }
  observe(target: Element) {
    this.entry.targets.push(target);
  }
  disconnect() {
    this.entry.disconnected = true;
  }
}

/** 관찰을 끊은 뒤에 늦게 온 알림도 흉내 내려고 끊긴 관찰자에게도 알린다. */
function show(ratio: number): void {
  for (const { callback, targets } of observers) {
    const entries = targets.map(
      (target) => ({ target, isIntersecting: true, intersectionRatio: ratio }) as unknown as IntersectionObserverEntry,
    );
    callback(entries, {} as IntersectionObserver);
  }
}

let probe: ReturnType<typeof installGtagProbe> | undefined;
const views = () => (probe?.calls ?? []).filter((call) => call.name === "date_tool_entry_view");

function renderEntries(place: "home" | "result", consent: "granted" | "denied" = "granted") {
  probe = installGtagProbe({ consent });
  return render(
    <>
      <p>입구가 아닌 요소</p>
      <DateToolEntryList locale="ko" place={place} />
      <DateToolEntryTracker place={place} />
    </>,
  );
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
});

afterEach(() => {
  cleanup();
  probe?.restore();
  probe = undefined;
  resetAnalyticsForTest();
  resetConsentForTest();
  vi.unstubAllGlobals();
  observers.length = 0;
});

describe("DateToolEntryTracker", () => {
  it.each(["home", "result"] as const)("%s 자리에서 입구 셋이 여러 번 보여도 노출을 한 번만 보낸다", (place) => {
    renderEntries(place);
    expect(observers.flatMap(({ targets }) => targets.map((el) => el.getAttribute("data-date-tool-entry")))).toEqual([
      "manse",
      "iljin",
      "taekil",
    ]);
    expect(views(), "보이기 전에는 보내지 않는다").toHaveLength(0);
    show(1);
    show(1);
    expect(views()).toHaveLength(1);
    expect(views()[0]?.params).toMatchObject({ place });
    expect(observers.every(({ disconnected }) => disconnected)).toBe(true);
  });

  it("반이 안 되게 보이면 보내지 않고 반이 보이면 보낸다", () => {
    renderEntries("home");
    expect(observers.map(({ threshold }) => threshold), "브라우저가 반이 보이는 순간에 알려야 한다").toEqual([0.5]);
    show(0.49);
    expect(views()).toHaveLength(0);
    show(0.5);
    expect(views()).toHaveLength(1);
  });

  it("분석을 거부했으면 보여도 보내지 않는다", () => {
    renderEntries("home", "denied");
    expect(observers).toHaveLength(1);
    show(1);
    expect(views()).toHaveLength(0);
  });

  it("화면에서 빠지면 관찰을 끊는다", () => {
    renderEntries("result").unmount();
    expect(observers.map(({ disconnected }) => disconnected)).toEqual([true]);
  });

  it("IntersectionObserver 가 없는 브라우저에서도 던지지 않는다", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    expect(() => renderEntries("home")).not.toThrow();
    expect(views()).toHaveLength(0);
  });
});
