// @vitest-environment jsdom

/**
 * 뽑기 판이 소진 응답을 받았을 때의 포커스와 발급 뒤 결과로 가는 순간의 남은 횟수 줄을 본다 (ADR-0052 2.3·2.4).
 * 라우터와 fetch 만 대역으로 바꾼다. jsdom 에는 matchMedia 가 없어 늘 거짓을 답하게 채운다.
 * 결과로 가는 순간의 화면은 `router.replace` 대역이 불리는 그 안에서 DOM 을 읽어 적는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { HOLD_DURATION_MS } from "../gauge";
import { OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { uxKeyE20261119I2, type EpicKeyElement } from "../ux-key";

const LAST_PATH = "/omikuji/result/2026-12-01/3";
const RESULT_PATH = "/omikuji/result/2026-12-01/1";

const exhaustedResponse = (): Response =>
  ({
    status: 409,
    ok: false,
    json: async () => ({ status: "exhausted", kstDay: "2026-12-01", remaining: 0, lastResultPath: LAST_PATH }),
  }) as unknown as Response;

const issuedResponse = (): Response =>
  ({
    status: 200,
    ok: true,
    json: async () => ({ status: "issued", kstDay: "2026-12-01", drawIndex: 1, remaining: 2, resultPath: RESULT_PATH, replay: false, visit: "first" }),
  }) as unknown as Response;

function byKey(element: EpicKeyElement<"01">): Element[] {
  return [...document.querySelectorAll(`[data-ux-key="${uxKeyE20261119I2("01", element)}"]`)];
}

function remainingText(): string | null {
  return byKey("remaining")[0]?.textContent ?? null;
}

/** 응답 처리처럼 이미 쌓인 마이크로태스크가 끝나도록 기다린다. 시계는 옮기지 않는다. */
async function settle() {
  await act(async () => {
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
  });
}

/** 연출이 끝나고도 남을 만큼 시계를 옮긴다. 한 번의 act 안에서는 다음 단계 타이머가 걸리지 않아 1초씩 나눠 옮긴다. */
async function runPastAnimation() {
  for (let i = 0; i < 10; i += 1) {
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
  }
}

/** 남은 3번인 판을 그리고 꾹 눌러서 뽑기를 끝까지 눌러 발급 요청 하나를 보낸 뒤 응답 처리까지 기다린다. */
async function drawByHold(reply: () => Response) {
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(reply())));
  render(<OmikujiDrawPanel remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} storage={null} />);
  await settle();
  const holdButton = byKey("hold_draw")[0];
  if (holdButton === undefined) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
  fireEvent.pointerDown(holdButton);
  act(() => {
    vi.advanceTimersByTime(HOLD_DURATION_MS);
  });
  await settle();
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: false, media: query }));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("뽑기 판의 소진 응답과 결과 이동 순간", () => {
  it("뽑기가 소진 응답을 받으면 남은 0번 소진 화면으로 바뀌고 포커스가 마지막 결과 링크로 간다", async () => {
    await drawByHold(exhaustedResponse);
    await runPastAnimation();

    const last = byKey("last_result_link");
    expect(remainingText()).toBe("오늘 남은 뽑기 0번");
    expect(byKey("sold_out_message").map((element) => element.getAttribute("role"))).toEqual(["status"]);
    expect(last.map((element) => [element.tagName, element.getAttribute("href")])).toEqual([["A", LAST_PATH]]);
    expect(document.activeElement).toBe(last[0]);
    expect(router.replace).toHaveBeenCalledTimes(0);
    expect((["sound_toggle", "gauge", "shake_start", "hold_draw"] as const).map((element) => byKey(element).length)).toEqual([0, 0, 0, 0]);
  });

  it("처음부터 남은 0번으로 연 판은 마지막 결과 링크로 포커스를 옮기지 않는다", async () => {
    render(<OmikujiDrawPanel remaining={0} lastResultPath={LAST_PATH} copy={OMIKUJI_DRAW_COPY_KO} storage={null} />);
    await settle();

    const last = byKey("last_result_link");
    expect(last).toHaveLength(1);
    expect(document.activeElement).not.toBe(last[0]);
  });

  it("발급 응답을 받으면 연출 중에는 남은 3번이 보이고 결과로 가는 순간에는 남은 2번이 이미 그려져 있다", async () => {
    const atReplace: (string | null)[] = [];
    router.replace.mockImplementation(() => {
      atReplace.push(remainingText());
    });
    await drawByHold(issuedResponse);
    const duringAnimation = remainingText();

    await runPastAnimation();

    expect(duringAnimation).toBe("오늘 남은 뽑기 3번");
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
    expect(atReplace).toEqual(["오늘 남은 뽑기 2번"]);
  });
});
