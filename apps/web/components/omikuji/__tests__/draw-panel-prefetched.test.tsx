// @vitest-environment jsdom

/** 메뉴가 미리 받아 둔 산통 화면을 열 때의 남은 횟수와 날짜를 본다. 라우터와 fetch 만 대역으로 바꾼다. */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { HOLD_DURATION_MS } from "../gauge";
import { OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { uxKeyE20261119I2, type EpicKeyElement } from "../ux-key";

const TODAY = "2026-12-31";
const RESULT_PATH = `/santong/result/${TODAY}/1`;
const LAST_PATH = `/santong/result/${TODAY}/3`;

const byKey = (element: EpicKeyElement<"01">) => document.querySelector(`[data-ux-key="${uxKeyE20261119I2("01", element)}"]`);

/** 뽑기 전에 받아 둔 화면을 연다. */
const open = (kstDay: string | undefined) =>
  render(<OmikujiDrawPanel key={kstDay} kstDay={kstDay} remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} storage={null} />);

async function settle() {
  await act(async () => {
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
  });
}

async function draw(status: number, body: object) {
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ status, ok: status === 200, json: async () => body } as unknown as Response)));
  await settle();
  fireEvent.pointerDown(byKey("hold_draw")!);
  act(() => void vi.advanceTimersByTime(HOLD_DURATION_MS));
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.setSystemTime(new Date(`${TODAY}T21:00:00+09:00`));
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("미리 받아 둔 산통 화면", () => {
  it("한 번 뽑고 메뉴로 돌아오면 줄어든 횟수를 보인다", async () => {
    const first = open(TODAY);
    expect(byKey("remaining")!.textContent).toBe("오늘 남은 뽑기 3번");
    await draw(200, { status: "issued", kstDay: TODAY, drawIndex: 1, remaining: 2, resultPath: RESULT_PATH, replay: false, visit: "first" });
    first.unmount();

    open(TODAY);
    expect(byKey("remaining")!.textContent).toBe("오늘 남은 뽑기 2번");
  });

  it("다 뽑고 돌아오면 소진 화면과 마지막 결과 링크를 보인다", async () => {
    const first = open(TODAY);
    await draw(409, { status: "exhausted", kstDay: TODAY, remaining: 0, lastResultPath: LAST_PATH });
    first.unmount();

    open(TODAY);
    expect(byKey("remaining")!.textContent).toBe("오늘 남은 뽑기 0번");
    expect(byKey("last_result_link")!.getAttribute("href")).toBe(LAST_PATH);
  });

  it("기기 날짜가 하루 늦어도 뽑고 돌아오면 줄어든 횟수를 보인다", async () => {
    const serverDay = "2027-01-01";
    const first = open(serverDay);
    expect(byKey("remaining")!.textContent).toBe("오늘 남은 뽑기 3번");
    await draw(200, { status: "issued", kstDay: serverDay, drawIndex: 1, remaining: 2, resultPath: `/santong/result/${serverDay}/1`, replay: false, visit: "first" });
    first.unmount();

    open(serverDay);
    expect(byKey("remaining")!.textContent).toBe("오늘 남은 뽑기 2번");
  });

  it("어제 받은 화면이면 오늘 것을 한 번 다시 받고 새 화면이 오면 멈춘다", () => {
    const { rerender } = open("2026-12-30");
    expect(router.refresh).toHaveBeenCalledTimes(1);

    rerender(<OmikujiDrawPanel key={TODAY} kstDay={TODAY} remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} storage={null} />);
    expect(router.refresh).toHaveBeenCalledTimes(1);
  });

  it.each([TODAY, undefined])("받은 날이 %s 이면 다시 받지 않는다", (kstDay) => {
    open(kstDay);
    expect(router.refresh).not.toHaveBeenCalled();
  });
});
