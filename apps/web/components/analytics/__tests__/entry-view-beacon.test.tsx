/**
 * @vitest-environment jsdom
 *
 * 유입 비콘이 동의 전에는 저장소를 건드리지 않고 세션에 한 번만 보내는지 본다 (ADR-0076 2.5).
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AnalyticsConsent } from "@/lib/analytics/consent";

const probe = vi.hoisted(() => ({
  consent: null as AnalyticsConsent,
  listeners: new Set<() => void>(),
  track: vi.fn(),
}));

vi.mock("@/lib/analytics/client", () => ({ trackEvent: probe.track }));
vi.mock("@/lib/analytics/consent-client", () => ({
  getConsent: () => probe.consent,
  subscribeConsent: (listener: () => void) => {
    probe.listeners.add(listener);
    return () => probe.listeners.delete(listener);
  },
}));

function answer(consent: AnalyticsConsent) {
  probe.consent = consent;
  for (const listener of [...probe.listeners]) listener();
}

function newStorage() {
  const kept = new Map<string, string>();
  return {
    getItem: vi.fn((key: string) => kept.get(key) ?? null),
    setItem: vi.fn((key: string, value: string) => void kept.set(key, value)),
  };
}

const read = () => ({ href: "https://crossfate.app/en/omikuji?share=omikuji", referrer: "" });
const SHARED = { entry: "share", lang: "en", page_type: "omikuji" };

/** 문서를 새로 연 것처럼 모듈 변수까지 비운 비콘을 가져온다. */
async function newDocument() {
  vi.resetModules();
  return (await import("../EntryViewBeacon")).EntryViewBeacon;
}

beforeEach(() => {
  probe.consent = null;
  probe.listeners.clear();
  probe.track.mockClear();
});
afterEach(cleanup);

describe("EntryViewBeacon", () => {
  it("동의를 기다리다 동의한 뒤 첫 화면 값으로 한 번 보낸다", async () => {
    const Beacon = await newDocument();
    const storage = newStorage();
    const page = render(<Beacon storage={storage} read={read} />);
    // 언어를 바꾸면 레이아웃이 다시 마운트된다. 그래도 처음 읽은 값을 지킨다.
    page.unmount();
    render(<Beacon storage={storage} read={() => ({ href: "https://crossfate.app/ko", referrer: "" })} />);
    expect(probe.track).not.toHaveBeenCalled();
    expect(storage.getItem).not.toHaveBeenCalled();
    expect(storage.setItem).not.toHaveBeenCalled();
    answer("granted");
    answer("granted");
    expect(probe.track.mock.calls).toEqual([["entry_view", SHARED]]);
  });

  it("거절하면 저장소를 읽지 않고 같은 문서에서 다시 동의해도 보내지 않는다", async () => {
    const Beacon = await newDocument();
    const storage = newStorage();
    render(<Beacon storage={storage} read={read} />);
    answer("denied");
    answer("granted");
    expect(probe.track).not.toHaveBeenCalled();
    expect(storage.getItem).not.toHaveBeenCalled();
  });

  it("같은 세션의 다음 문서에서는 보내지 않는다", async () => {
    probe.consent = "granted";
    const storage = newStorage();
    for (let visit = 0; visit < 2; visit += 1) {
      const Beacon = await newDocument();
      render(<Beacon storage={storage} read={read} />);
    }
    expect(probe.track).toHaveBeenCalledTimes(1);
  });

  it("저장소가 없거나 던져도 그 문서에서 한 번은 보낸다", async () => {
    probe.consent = "granted";
    const broken = {
      getItem: () => {
        throw new Error("막힘");
      },
      setItem: () => {
        throw new Error("막힘");
      },
    };
    for (const storage of [null, broken]) {
      probe.track.mockClear();
      const Beacon = await newDocument();
      render(<Beacon storage={storage} read={read} />).unmount();
      render(<Beacon storage={storage} read={read} />);
      expect(probe.track).toHaveBeenCalledTimes(1);
    }
  });
});
