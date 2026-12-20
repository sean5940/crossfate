// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * e2-e3-54-23 위젯 인수 시험이 jsdom 환경에서 기대는 도구가 서는지 확인하는 파일이다.
 * TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. 실제 화면 코드의 동작은 단언하지 않는다.
 * TASK-0a 스텁 위에서도 green 이어야 해서 머리 단언(`assertProbeAlive` 등)과 결제 화면 요소(`element()`)는 여기서 부르지 않는다.
 * 아래를 본다.
 * - @testing-library/react 로 그린 버튼을 누르면 누름 처리기가 돌고 바뀐 글이 그려진다.
 * - 관찰자 대역은 관찰 중인 대상에 fire 하면 콜백을 한 번 부르고 옵션의 threshold 를 기록하며 되돌릴 수 있다.
 * - GA4 대역은 이벤트만 세고 기본 칸 여섯을 사용자 정의 매개변수에서 뺀다.
 * - 반응 요청 대역은 오프라인 주입 때 TypeError 로 reject 하고 처리기를 부르지 않는다. 저장소 오류 주입은 쓰기만 reject 한다.
 * - 결제 흐름 대역은 결제 완료 응답을 한 번 내고 저장소와 시작 요청 수는 비어 있다.
 * - jsdom 문서에서 「바로 다음 요소」 도우미가 선다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactionDeps, ReactionResult } from "@/server/reactions/handle-reaction";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import { trackEvent } from "@/lib/analytics/client";

import {
  React,
  assertProbeAlive,
  createReactionDouble,
  customParams,
  eventCalls,
  failingWrites,
  installGa4Probe,
  installIntersectionObserverStub,
  luckDeepFlowDouble,
  nextElementAfter,
  resetIntersectionObserverStub,
  type Ga4Probe,
  type ReactionDouble,
} from "./support/shared";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

const SAVED: ReactionResult = { status: "saved", itemKey: "k1", value: "yes", reactedAt: "2026-11-05T10:00:00+09:00" };

const probes: Ga4Probe[] = [];
const doubles: ReactionDouble[] = [];

afterEach(cleanup);
afterEach(resetIntersectionObserverStub);
afterEach(() => {
  for (const probe of probes.splice(0)) probe.restore();
  for (const double of doubles.splice(0)) double.uninstall();
  document.body.innerHTML = "";
});

describe("env: jsdom 에서 누름 처리", () => {
  it("env: @testing-library/react 로 그린 버튼을 누르면 누름 처리기가 돌고 바뀐 글이 그려진다", () => {
    function Pay() {
      const [pressed, setPressed] = React.useState(0);
      return (
        <button type="button" data-ux-key="x" onClick={() => setPressed(pressed + 1)}>
          Pay now {pressed}
        </button>
      );
    }
    const { container } = render(<Pay />);
    const button = container.querySelector('[data-ux-key="x"]') as HTMLButtonElement;

    fireEvent.click(button);

    expect(button.textContent).toBe("Pay now 1");
  });
});

describe("env: 관찰자 대역", () => {
  it("env: 관찰 중인 대상에 isIntersecting 참과 비율 0.6 으로 fire 하면 콜백이 한 번 불리고 인자가 그대로이며 기록된 threshold 는 0.5 다", () => {
    const stub = installIntersectionObserverStub();
    const callback = vi.fn();
    const target = document.createElement("div");
    const observer = new IntersectionObserver(callback, { threshold: 0.5 });
    observer.observe(target);

    stub.fire(target, { isIntersecting: true, intersectionRatio: 0.6 });

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith([{ target, isIntersecting: true, intersectionRatio: 0.6 }], stub.instances[0]);
    expect(stub.instances[0]?.threshold).toBe(0.5);
    expect(stub.instances[0]?.options).toEqual({ threshold: 0.5 });
    expect(stub.observed).toEqual([target]);
  });

  it("env: 관찰하지 않는 대상에 fire 하면 콜백이 불리지 않는다", () => {
    const stub = installIntersectionObserverStub();
    const callback = vi.fn();
    const watched = document.createElement("div");
    const stranger = document.createElement("div");
    new IntersectionObserver(callback).observe(watched);

    stub.fire(stranger, { isIntersecting: true, intersectionRatio: 1 });

    expect(callback).not.toHaveBeenCalled();
  });

  it("env: 되돌리면 IntersectionObserver 전역이 다시 없다", () => {
    const stub = installIntersectionObserverStub();
    expect(typeof IntersectionObserver).toBe("function");

    stub.restore();

    expect(typeof IntersectionObserver).toBe("undefined");
  });
});

describe("env: GA4 대역", () => {
  it("env: gtag config 호출이 섞여도 trackEvent 가 보낸 home_view 한 건만 이벤트로 센다", () => {
    const probe = installGa4Probe();
    probes.push(probe);

    window.gtag?.("config", "G-TEST1234");
    trackEvent("home_view", { layout: "dashboard" });

    expect(probe.calls.some((call) => call.command === "config")).toBe(true);
    expect(eventCalls(probe).map((call) => call.name)).toEqual(["home_view"]);
  });

  it("env: 이벤트 매개변수에서 GA4 기본 칸 여섯을 빼면 사용자 정의 매개변수 layout 만 남는다", () => {
    const probe = installGa4Probe();
    probes.push(probe);

    trackEvent("home_view", { layout: "dashboard" });

    const [call] = eventCalls(probe);
    expect(Object.keys(customParams(call as NonNullable<typeof call>))).toEqual(["layout"]);
  });

  it("env: 머리 단언을 checkout_view luck-deep 으로 부르면 대역이 그 한 건을 잡아 통과한다", () => {
    expect(() => assertProbeAlive("checkout_view", { product: "luck-deep" })).not.toThrow();
  });
});

describe("env: 반응 요청 대역", () => {
  const post = () =>
    fetch("/api/result-reactions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ resultId: "r1", itemKey: "k1", op: "save", value: "yes" }),
    });

  function makeDouble(store = createMemoryReactionStore()) {
    const handler = vi.fn(async (_request: Request, _deps: ReactionDeps) => SAVED);
    const double = createReactionDouble({
      store,
      cookie: () => "own_r1=cookie-value",
      handler,
      statusOf: () => 200,
      creators: { isCreator: async () => true },
      readings: { reading: async () => null },
    });
    doubles.push(double);
    return { double, handler, store };
  }

  it("env: 오프라인으로 두고 반응 요청을 보내면 TypeError 로 reject 하고 처리기는 한 번도 불리지 않는다", async () => {
    const { double, handler } = makeDouble();
    double.offline();

    const request = post();

    await expect(request).rejects.toBeInstanceOf(TypeError);
    await expect(request).rejects.toThrow("Failed to fetch");
    expect(handler).not.toHaveBeenCalled();
  });

  it("env: 오프라인이 아니면 같은 요청이 처리기에 닿아 저장 응답을 받는다", async () => {
    const { handler } = makeDouble();

    const response = await post();

    expect(handler).toHaveBeenCalledTimes(1);
    expect(await response.json()).toEqual(SAVED);
  });

  it("env: 처리기가 받은 저장소는 주입한 저장소 그대로다", async () => {
    const injected = failingWrites(createMemoryReactionStore());
    const { handler } = makeDouble(injected as ReturnType<typeof createMemoryReactionStore>);

    await post();

    expect(handler.mock.calls[0]?.[1].store).toBe(injected);
  });

  it("env: 쓰기 오류를 주입한 저장소에 반응을 저장하면 지정한 오류로 reject 한다", async () => {
    const store = failingWrites(createMemoryReactionStore());

    await expect(store.saveReaction("r1", "k1", "yes", new Date())).rejects.toThrow("db down");
    await expect(store.clearReaction("r1", "k1")).rejects.toThrow("db down");
  });

  it("env: 쓰기 오류를 주입한 저장소도 원본에 있던 반응은 읽어 낸다", async () => {
    const original = createMemoryReactionStore();
    await original.saveReaction("r1", "k1", "yes", new Date("2026-11-05T10:00:00+09:00"));

    const store = failingWrites(original);

    expect(await store.listReactions("r1")).toEqual({ k1: "yes" });
  });

  it("env: 대역을 거두면 fetch 만 원래대로 돌아오고 TC 가 따로 건 다른 전역은 남는다", () => {
    const originalFetch = globalThis.fetch;
    const matchMedia = vi.fn();
    vi.stubGlobal("matchMedia", matchMedia);
    const { double } = makeDouble();
    expect(globalThis.fetch).not.toBe(originalFetch);

    double.uninstall();

    expect(globalThis.fetch).toBe(originalFetch);
    expect(globalThis.matchMedia).toBe(matchMedia);
    vi.unstubAllGlobals();
  });
});

describe("env: 결제 흐름 대역", () => {
  it("env: 결제창을 열면 결제 완료 pay-test 를 받고 구매 기록과 결제 시작 요청은 아직 0 이다", async () => {
    const flow = luckDeepFlowDouble("r1");

    const result = await flow.opener.open({} as Parameters<typeof flow.opener.open>[0]);

    expect(result).toEqual({ kind: "paid", paymentId: "pay-test" });
    expect(flow.opener.calls).toHaveLength(1);
    expect(await flow.store.findBySubject("luck-deep", "r1")).toBeNull();
    expect(flow.startCalls.count).toBe(0);
  });
});

describe("env: 바로 다음 요소 도우미", () => {
  it("env: jsdom 문서에서 자손이 있는 요소의 다음 요소는 자손을 건너뛴 다음 형제다", () => {
    document.body.innerHTML = '<section id="a"><p id="a1"><b id="a2"></b></p></section><div id="b"></div>';

    const next = nextElementAfter(document.getElementById("a") as Element);

    expect(next?.id).toBe("b");
  });
});
