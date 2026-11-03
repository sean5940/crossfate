// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * jsdom 환경에서 결과 읽기 위젯 인수 시험이 쓸 도구가 서는지 확인하는 파일이다.
 * 아래를 본다.
 * - 반응 다리는 hold 동안 응답을 미루고 release 뒤 푼다.
 * - 반응 다리는 처리기에 http://localhost 주소와 그 문맥 Cookie 헤더와 본문을 넘긴다.
 * - offline 이면 처리기를 부르지 않고 TypeError 로 reject 한다. 이때 navigator.onLine 은 false 다.
 * - online 으로 돌리면 요청이 다시 처리기에 닿는다.
 * - 항목 키마다 닿은 수와 처리한 수를 따로 센다.
 * - 기록하는 Clock 은 부를 때마다 실제 시각을 쌓는다.
 * - jsdom 에서 node:crypto 를 쓰는 창작자 Cookie 헤더 도우미가 선다.
 * - jsdom 에서 renderToHtml 로 만든 HTML 을 html-reading 으로 읽는다.
 * 처리기와 상태 코드 함수는 대역을 넘겨 서버 모듈을 불러오지 않는다. 구현 task 가 채워도 이 파일이 깨지면 안 되기 때문이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactionDeps, ReactionResult } from "@/server/reactions/handle-reaction";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import {
  React,
  createReactionBridge,
  createRecordingClock,
  creatorCookieHeaderFor,
  findByKey,
  parseHtml,
  renderToHtml,
} from "./support/shared";

const SAVED: ReactionResult = { status: "saved", itemKey: "k1", value: "yes", reactedAt: "2026-11-02T10:00:00+09:00" };
const COOKIE = "own_r-main=cookie-value";

const bridges: Array<ReturnType<typeof createReactionBridge>> = [];

function makeBridge() {
  const handler = vi.fn(async (_request: Request, _deps: ReactionDeps) => SAVED);
  const store = createMemoryReactionStore();
  const bridge = createReactionBridge({
    store,
    cookie: () => COOKIE,
    handler,
    statusOf: () => 200,
    creators: { isCreator: async () => true },
    readings: { reading: async () => null },
  });
  bridge.install();
  bridges.push(bridge);
  return { bridge, handler, store };
}

const post = (itemKey: string) =>
  fetch("/api/result-reactions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ resultId: "r-main", itemKey, op: "save", value: "yes" }),
  });

const flush = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

afterEach(cleanup);
afterEach(() => {
  for (const bridge of bridges.splice(0)) bridge.uninstall();
});

describe("env: 반응 다리", () => {
  it("env: hold 동안 응답이 미뤄지고 release 뒤 풀린다", async () => {
    const { bridge, handler } = makeBridge();
    bridge.hold();
    let settled = false;
    const pending = post("k1").then((response) => {
      settled = true;
      return response;
    });
    await flush();
    const heldState = { settled, handled: handler.mock.calls.length };

    bridge.release();
    const response = await pending;

    expect(heldState).toEqual({ settled: false, handled: 1 });
    expect(settled).toBe(true);
    expect(await response.json()).toEqual(SAVED);
  });

  it("env: 다리가 Request 를 http://localhost 주소와 그 문맥 Cookie 헤더와 본문으로 만들어 처리기에 넘긴다", async () => {
    const { handler, store } = makeBridge();

    await post("k1");

    const [request, deps] = handler.mock.calls[0] ?? [];
    expect(request?.url).toBe("http://localhost/api/result-reactions");
    expect(request?.method).toBe("POST");
    expect(request?.headers.get("cookie")).toBe(COOKIE);
    expect(await request?.json()).toEqual({ resultId: "r-main", itemKey: "k1", op: "save", value: "yes" });
    expect(deps?.store).toBe(store);
  });

  it("env: offline 이면 처리기 호출이 0 이고 TypeError 로 reject 하며 navigator.onLine 이 false 다", async () => {
    const { bridge, handler } = makeBridge();
    bridge.offline();

    const request = post("k1");

    await expect(request).rejects.toThrow(new TypeError("Failed to fetch"));
    expect(handler).not.toHaveBeenCalled();
    expect(navigator.onLine).toBe(false);
  });

  it("env: online 으로 돌리면 navigator.onLine 이 true 이고 요청이 다시 처리기에 닿는다", async () => {
    const { bridge, handler } = makeBridge();
    bridge.offline();
    bridge.online();

    await post("k1");

    expect(navigator.onLine).toBe(true);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("env: 항목 키마다 닿은 수와 처리한 수를 따로 센다", async () => {
    const { bridge } = makeBridge();
    await post("k1");
    await post("k1");
    await post("k2");
    bridge.offline();
    await post("k1").catch(() => undefined);

    expect(bridge.received).toEqual({ k1: 3, k2: 1 });
    expect(bridge.handled).toEqual({ k1: 2, k2: 1 });
  });

  it("env: 기록하는 Clock 은 부를 때마다 실제 시각을 내고 호출을 쌓는다", () => {
    const { clock, calls } = createRecordingClock();
    const before = Date.now();

    const first = clock.now();
    const second = clock.now();

    expect(calls).toEqual([first, second]);
    expect(first.getTime()).toBeGreaterThanOrEqual(before);
    expect(second.getTime()).toBeLessThanOrEqual(Date.now());
  });
});

describe("env: jsdom 의 지원 모듈", () => {
  it("env: jsdom 에서 창작자 Cookie 헤더를 만들 수 있다", () => {
    expect(creatorCookieHeaderFor(["r-x"]).startsWith("own_r-x=")).toBe(true);
  });

  it("env: jsdom 에서 renderToHtml 로 만든 HTML 을 html-reading 으로 읽는다", () => {
    const { document, close } = parseHtml(renderToHtml(<div data-ux-key="x">본문</div>));

    const text = findByKey(document, "x")?.textContent;
    close();

    expect(text).toBe("본문");
  });
});
