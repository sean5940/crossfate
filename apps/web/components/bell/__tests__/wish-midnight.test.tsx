// @vitest-environment jsdom
/** 소원지를 건 탭을 켜 둔 채 날이 바뀌는 때를 본다. 종과 줄을 한 화면에 그리고 그림과 소리만 뺀다. */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { BellPlay } from "@/components/bell/BellPlay";
import { WishLine } from "@/components/bell/WishLine";
import { bellCopy, bellLines, bellWishCopy } from "@/content/bell";
import { sendBellSignal } from "@/lib/bell/bell-signal";
import { wishLayout } from "@/lib/bell/wish";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));
vi.mock("@/components/bell/bell-engine", () => ({ createBellEngine: () => new Proxy({}, { get: () => () => {} }) }));
vi.mock("@/components/bell/wish-engine", () => ({
  createWishEngine: () => new Proxy({}, { get: (_, key) => (key === "resize" ? wishLayout : () => {}) }),
}));
vi.mock("@/lib/bell/painter", () => ({ createBellPainter: async () => null }));
vi.mock("@/lib/bell/sound", () => ({
  createBellSound: () => new Proxy({}, { get: () => () => {} }),
  readBellSound: () => false,
  writeBellSound: () => {},
}));

const PAGE = "https://crossfate.app/bell";
const copy = bellWishCopy("ko");
const EVE = new Date(2026, 11, 31, 23, 58, 30);
const NEW_YEAR = new Date(2027, 0, 1, 0, 0, 5);
const visibility = (state: DocumentVisibilityState) => vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
const has = (key: string) => document.querySelector(`[data-ux-key="${key}"]`) !== null;
/** 줄의 걸기 단추, 종 쪽의 걸기 단추, 「내일 또 걸 수 있어요」 */
const offered = () => [has("ux.bell.02.open"), has("ux.bell.01.wish"), document.body.textContent?.includes(copy.hang.again)];

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(EVE);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("fetch", async () => Response.json({ total: 5, recent: "abcde", counts: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0], eve: null }));
  localStorage.setItem("bell:wish:2027", JSON.stringify({ wish: 2, ordinal: 2, day: "2026-12-31" }));
  const { open, joinSent, sent } = copy.hang;
  render(
    <>
      <BellPlay
        copy={bellCopy("ko").play}
        shareCopy={bellCopy("ko").share}
        lines={bellLines("ko")}
        goal={33}
        passed={33}
        limit={3}
        pageUrl={PAGE}
        kakaoKey={null}
        fortuneHref={null}
        lunarNewYears={[]}
        wishDoor={{ open, join: joinSent, sentLabel: sent, sent: null }}
      />
      <WishLine copy={copy} shareCopy={bellCopy("ko").share} locale="ko" pageUrl={PAGE} kakaoKey={null} sent={null} />
    </>,
  );
  await act(() => vi.advanceTimersByTimeAsync(10));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("켜 둔 탭은 다시 묻는 때에 날짜를 다시 세어 새해에 또 걸 수 있게 한다", async () => {
  expect(offered()).toEqual([false, false, true]);
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(offered()).toEqual([false, false, true]);
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(offered()).toEqual([true, true, false]);
});

it("0시에 종이 저절로 울리면 기다리지 않고 바로 다시 센다", async () => {
  vi.setSystemTime(NEW_YEAR);
  expect(offered()).toEqual([false, false, true]);
  await act(async () => sendBellSignal({ kind: "ring", power: 1, newYear: true }));
  expect(offered()).toEqual([true, true, false]);
});

it("가려 두었던 탭은 다시 열 때 날짜를 센다", async () => {
  visibility("hidden");
  await act(async () => document.dispatchEvent(new Event("visibilitychange")));
  vi.setSystemTime(NEW_YEAR);
  visibility("visible");
  await act(async () => document.dispatchEvent(new Event("visibilitychange")));
  expect(offered()).toEqual([true, true, false]);
});

it("새해에 건 뒤에는 다시 내일을 기다린다", async () => {
  vi.setSystemTime(NEW_YEAR);
  await act(async () => sendBellSignal({ kind: "ring", power: 1, newYear: true }));
  Element.prototype.scrollIntoView = () => {};
  await act(async () => document.querySelector<HTMLElement>('[data-ux-key="ux.bell.02.open"]')?.click());
  expect(document.body.textContent).toContain(copy.hang.privacy);
  await act(async () => document.querySelector<HTMLElement>('[data-ux-key="ux.bell.02.pick"]')?.click());
  expect(offered()).toEqual([false, false, true]);
});

it("고르는 칸을 거치지 않고 거는 단추 곁에도 남는 것 안내가 있다", async () => {
  vi.setSystemTime(NEW_YEAR);
  await act(async () => sendBellSignal({ kind: "ring", power: 1, newYear: true }));
  expect(document.body.textContent).not.toContain(copy.hang.privacy);
  await act(async () => document.querySelector<HTMLElement>("#wish-line")?.closest("section")?.querySelector<HTMLElement>("ol button")?.click());
  expect(has("ux.bell.02.join")).toBe(true);
  expect(document.body.textContent).toContain(copy.hang.privacy);
});
