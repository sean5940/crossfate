// @vitest-environment jsdom

/**
 * 뽑기 판의 산통 연출 연결(ADR-0047 2.3)을 본다. 발급 응답이 와도 연출이 끝난 뒤에 결과로 가는지 시각으로 확인한다.
 * 라우터와 fetch 만 대역으로 바꾼다. jsdom 에는 matchMedia 가 없어 늘 거짓을 답하게 채우고 움직임 줄이기 시험만 참을 답한다.
 * 가짜 시계는 Date 와 performance 를 함께 옮긴다. 시각은 첫 발급 요청이 나간 순간(t0)부터 잰다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { OMIKUJI_DRAW_COPY_KO } from "../copy";
import { HOLD_DURATION_MS } from "../gauge";
import { OmikujiDrawPanel } from "../OmikujiDrawPanel";
import { uxKeyE20261119I2 } from "../ux-key";

const RESULT_PATH = "/omikuji/result/2026-12-01/1";

const issuedResponse = (): Response =>
  ({
    status: 200,
    ok: true,
    json: async () => ({ status: "issued", kstDay: "2026-12-01", drawIndex: 1, remaining: 2, resultPath: RESULT_PATH, replay: false, visit: "first" }),
  }) as unknown as Response;

const serverErrorResponse = (): Response => ({ status: 500, ok: false, json: async () => ({}) }) as unknown as Response;

type Reply = "issued" | "server_error" | "held";

/** 발급 요청마다 `plan` 차례대로 답한다. `held` 는 `release()` 를 부를 때까지 발급 응답을 보내지 않는다. */
function stubFetch(plan: readonly Reply[]) {
  const sentAt: number[] = [];
  let release = () => {};
  vi.stubGlobal(
    "fetch",
    vi.fn(() => {
      const reply = plan[sentAt.length] ?? "issued";
      sentAt.push(Date.now());
      if (reply === "held") {
        return new Promise<Response>((resolve) => {
          release = () => resolve(issuedResponse());
        });
      }
      return Promise.resolve(reply === "issued" ? issuedResponse() : serverErrorResponse());
    }),
  );
  return { sentAt, release: () => release() };
}

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduce && query.includes("reduce"), media: query }));
}

/** 응답 처리처럼 이미 쌓인 마이크로태스크가 끝나도록 기다린다. 시계는 옮기지 않는다. */
async function settle() {
  await act(async () => {
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
  });
}

/** 가짜 시계를 절대 시각 `at` 까지 옮긴다. */
async function advanceTo(at: number) {
  await act(async () => {
    vi.advanceTimersByTime(at - Date.now());
  });
}

/** 판을 그리고 꾹 눌러서 뽑기를 끝까지 눌러 첫 발급 요청을 보낸다. 요청이 나간 시각을 낸다. */
async function drawByHold(fetchStub: ReturnType<typeof stubFetch>) {
  const { container } = render(<OmikujiDrawPanel remaining={3} lastResultPath={null} copy={OMIKUJI_DRAW_COPY_KO} storage={null} />);
  await settle();
  const holdButton = container.querySelector(`[data-ux-key="${uxKeyE20261119I2("01", "hold_draw")}"]`);
  if (holdButton === null) throw new Error("꾹 눌러서 뽑기 버튼이 없다");
  fireEvent.pointerDown(holdButton);
  act(() => {
    vi.advanceTimersByTime(HOLD_DURATION_MS);
  });
  expect(fetchStub.sentAt).toHaveLength(1);
  const t0 = fetchStub.sentAt[0] as number;
  await settle();
  return { container, t0 };
}

function bucketOf(container: HTMLElement) {
  const bucket = container.querySelector(`[data-ux-key="${uxKeyE20261119I2("01", "bucket")}"]`);
  return {
    stage: bucket?.getAttribute("data-stage") ?? null,
    motion: bucket?.getAttribute("data-motion") ?? null,
    sticks: container.querySelectorAll(`[data-ux-key="${uxKeyE20261119I2("01", "pulled_stick")}"]`).length,
  };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  stubReducedMotion(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("뽑기 판의 산통 연출", () => {
  it("꾹 눌러 뽑고 응답이 바로 오면 요청 뒤 1120ms 가 되는 순간 통이 서고 막대 하나가 올라온다", async () => {
    const { container, t0 } = await drawByHold(stubFetch(["issued"]));

    await advanceTo(t0 + 1119);
    expect(bucketOf(container)).toEqual({ stage: "shake", motion: "full", sticks: 0 });

    await advanceTo(t0 + 1120);
    expect(bucketOf(container)).toEqual({ stage: "pull", motion: "full", sticks: 1 });
  });

  it("꾹 눌러 뽑고 응답이 바로 오면 요청 뒤 2380ms 가 되는 순간 결과 주소로 한 번만 간다", async () => {
    const { t0 } = await drawByHold(stubFetch(["issued"]));

    await advanceTo(t0 + 1120);
    await advanceTo(t0 + 2379);
    expect(router.replace).toHaveBeenCalledTimes(0);

    await advanceTo(t0 + 2380);
    await advanceTo(t0 + 5000);
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
  });

  it("응답이 요청 뒤 1500ms 에 오면 흔들림이 1680ms 까지 이어진 뒤 막대가 올라온다", async () => {
    const fetchStub = stubFetch(["held"]);
    const { container, t0 } = await drawByHold(fetchStub);

    await advanceTo(t0 + 1500);
    fetchStub.release();
    await settle();
    await advanceTo(t0 + 1679);
    expect(bucketOf(container).stage).toBe("shake");

    await advanceTo(t0 + 1680);
    expect(bucketOf(container)).toEqual({ stage: "pull", motion: "full", sticks: 1 });
  });

  it("움직임 줄이기를 켜고 뽑으면 흔들림 없이 응답 때부터 막대만 700ms 보인 뒤 결과 주소로 간다", async () => {
    stubReducedMotion(true);
    const fetchStub = stubFetch(["held"]);
    const { container, t0 } = await drawByHold(fetchStub);
    const before = bucketOf(container);

    await advanceTo(t0 + 300);
    fetchStub.release();
    await settle();
    const atResponse = bucketOf(container);
    await advanceTo(t0 + 999);
    const replacedBeforeHold = router.replace.mock.calls.length;
    await advanceTo(t0 + 1000);

    expect(before).toEqual({ stage: "shake", motion: "reduced", sticks: 0 });
    expect(atResponse).toEqual({ stage: "pull", motion: "reduced", sticks: 1 });
    expect(replacedBeforeHold).toBe(0);
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
  });

  it("응답이 서버 오류면 통이 막대 없이 서고 시간이 지나도 결과로 가지 않는다", async () => {
    const { container, t0 } = await drawByHold(stubFetch(["server_error"]));

    expect(bucketOf(container)).toEqual({ stage: "idle", motion: "full", sticks: 0 });
    await advanceTo(t0 + 5000);
    expect(bucketOf(container).stage).toBe("idle");
    expect(router.replace).toHaveBeenCalledTimes(0);
  });

  it("서버 오류 뒤 다시 시도를 누르면 흔들림 없이 막대가 올라와 1260ms 뒤 결과 주소로 간다", async () => {
    const fetchStub = stubFetch(["server_error", "held"]);
    const { container } = await drawByHold(fetchStub);
    const retry = container.querySelector(`[data-ux-key="${uxKeyE20261119I2("01", "retry_button")}"]`);
    if (retry === null) throw new Error("다시 시도 버튼이 없다");

    fireEvent.click(retry);
    await settle();
    const afterPress = bucketOf(container).stage;
    fetchStub.release();
    await settle();
    const pullStart = Date.now();
    const atResponse = bucketOf(container);
    await advanceTo(pullStart + 1259);
    const replacedBeforeEnd = router.replace.mock.calls.length;
    await advanceTo(pullStart + 1260);

    expect(fetchStub.sentAt).toHaveLength(2);
    expect(afterPress).toBe("idle");
    expect(atResponse).toEqual({ stage: "pull", motion: "full", sticks: 1 });
    expect(replacedBeforeEnd).toBe(0);
    expect(router.replace.mock.calls).toEqual([[RESULT_PATH]]);
  });
});
