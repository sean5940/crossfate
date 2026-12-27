// @vitest-environment jsdom
/** 누름을 세는 링크가 이벤트를 한 번만 먼저 보내고 문서를 새로 열지 않은 채 옮기는지 본다. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { recordLinkMoves } from "@/test-support/link-moves";

const status = vi.hoisted(() => ({ pending: false }));

vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ prefetch, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) =>
      createElement("a", { "data-prefetch": String(prefetch), ...rest }),
    useLinkStatus: () => ({ pending: status.pending }),
  };
});

const { EventLink } = await import("../EventLink");

let probe: ReturnType<typeof installGtagProbe>;
let moves: { href: string; sent: number }[] = [];
let stopMoves: () => void;
const sent = () => probe.calls.filter((call) => call.name === "home_card_click");

function show(props: { newTab?: boolean; ahead?: boolean } = {}, Tested = EventLink) {
  const element = () => (
    <Tested event="home_card_click" params={{ card: "group" }} href="/birth?start=group" data-ux-key="ux.card" {...props}>
      모임
    </Tested>
  );
  const view = render(element());
  return { link: view.getByRole("link"), again: () => view.rerender(element()) };
}

beforeEach(() => {
  moves = [];
  probe = installGtagProbe({ consent: "granted" });
  stopMoves = recordLinkMoves((href) => moves.push({ href, sent: sent().length }));
});

afterEach(() => {
  cleanup();
  stopMoves();
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
  vi.useRealTimers();
  status.pending = false;
});

describe("EventLink", () => {
  it("보통 누름은 이벤트를 보낸 뒤 기다리지 않고 링크를 따라간다", () => {
    const { link } = show();
    fireEvent.click(link);
    expect(sent().map((call) => call.params?.card)).toEqual(["group"]);
    expect(moves).toEqual([{ href: "/birth?start=group", sent: 1 }]);
    expect(link.dataset.uxKey).toBe("ux.card");
  });

  it("이어 누른 두 번은 한 번으로 보고 0.5초가 지나면 다시 센다", () => {
    vi.useFakeTimers();
    const { link } = show();
    fireEvent.click(link);
    vi.advanceTimersByTime(499);
    expect(fireEvent.click(link), "링크를 따라가지 않는다").toBe(false);
    expect(sent()).toHaveLength(1);
    expect(moves).toHaveLength(1);
    vi.advanceTimersByTime(1);
    fireEvent.click(link);
    expect(sent()).toHaveLength(2);
    expect(moves).toHaveLength(2);
  });

  it("새 화면을 기다리는 동안에만 기다림 표지를 단다", () => {
    const { link, again } = show();
    expect(link.querySelector("[data-link-wait]")).toBeNull();
    status.pending = true;
    again();
    expect(link.querySelector("[data-link-wait]")).not.toBeNull();
    status.pending = false;
    again();
    expect(link.querySelector("[data-link-wait]")).toBeNull();
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["Meta", { metaKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
  ])("%s 를 누른 채 누르면 브라우저에 맡기고 newTab 일 때만 센다", (_label, init) => {
    expect(fireEvent.click(show().link, init), "기본 동작을 막지 않는다").toBe(true);
    expect(sent()).toHaveLength(1);
    cleanup();
    expect(fireEvent.click(show({ newTab: false }).link, init), "기본 동작을 막지 않는다").toBe(true);
    expect(sent()).toHaveLength(1);
    expect(moves).toEqual([]);
  });

  it.each([
    ["가운데", 1, true, 1],
    ["가운데", 1, false, 0],
    ["오른쪽", 2, true, 0],
  ])("%s 단추(%s)는 newTab 이 %s 이면 %s 번 센다", (_label, button, newTab, expected) => {
    const press = new MouseEvent("auxclick", { bubbles: true, button, cancelable: true });
    expect(fireEvent(show({ newTab }).link, press), "기본 동작을 막지 않는다").toBe(true);
    expect(sent()).toHaveLength(expected);
    expect(moves).toEqual([]);
  });

  it("분석을 거부했으면 이벤트 없이 옮긴다", () => {
    probe.restore();
    resetAnalyticsForTest();
    resetConsentForTest();
    probe = installGtagProbe({ consent: "denied" });
    fireEvent.click(show().link);
    expect(sent()).toEqual([]);
    expect(moves).toHaveLength(1);
  });

  it("ahead 로 둔 링크만 화면을 다 그린 뒤 미리 받는다", async () => {
    vi.useFakeTimers();
    // 다 그린 때를 문서마다 한 번만 알려서 모듈을 새로 읽는다.
    vi.resetModules();
    const { EventLink: Fresh } = await import("../EventLink");
    const ahead = show({ ahead: true }, Fresh);
    expect(ahead.link.dataset.prefetch).toBe("false");
    act(() => void vi.advanceTimersByTime(4000));
    expect(ahead.link.dataset.prefetch).toBe("true");
    cleanup();
    expect(show({}, Fresh).link.dataset.prefetch).toBe("false");
  });
});
