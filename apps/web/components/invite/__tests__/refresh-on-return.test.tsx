// @vitest-environment jsdom
import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import { RefreshOnReturn } from "../RefreshOnReturn";

const check = vi.fn<(url: string, init: RequestInit) => Promise<{ ok: boolean }>>();

const show = async (state: "visible" | "hidden") => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
  document.dispatchEvent(new Event("visibilitychange"));
  await vi.advanceTimersByTimeAsync(0);
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", check.mockReset().mockResolvedValue({ ok: true }));
  refresh.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "visibilityState");
});

it("화면이 다시 보일 때 새로 읽고 10초 안에는 다시 읽지 않는다", async () => {
  render(<RefreshOnReturn />);
  expect(refresh).not.toHaveBeenCalled();
  await show("hidden");
  expect(check).not.toHaveBeenCalled();
  await show("visible");
  expect(refresh).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(9_999);
  await show("visible");
  expect(refresh).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1);
  await show("visible");
  expect(refresh).toHaveBeenCalledTimes(2);
});

it("연결은 저장해 둔 답을 쓰지 않고 실제로 있는 정적 파일에 묻는다", async () => {
  render(<RefreshOnReturn />);
  await show("visible");
  const [path, init] = check.mock.calls[0]!;
  expect(init).toEqual({ method: "HEAD", cache: "no-store", signal: expect.any(AbortSignal) });
  expect(existsSync(resolve(__dirname, `../../../public${path}`))).toBe(true);
});

it.each([
  ["끊겼을 때", () => check.mockRejectedValueOnce(new TypeError("Failed to fetch"))],
  ["답이 실패일 때", () => check.mockResolvedValueOnce({ ok: false })],
])("%s 는 새로 읽지 않고 다음에 보일 때 기다리지 않고 다시 해 본다", async (_when, fail) => {
  fail();
  render(<RefreshOnReturn />);
  await show("visible");
  expect(check).toHaveBeenCalledTimes(1);
  expect(refresh).not.toHaveBeenCalled();
  await show("visible");
  expect(refresh).toHaveBeenCalledTimes(1);
});

it("연결을 묻는 사이에 화면을 떠났으면 새로 읽지 않는다", async () => {
  let answer: (response: { ok: boolean }) => void = () => {};
  check.mockReturnValueOnce(new Promise((done) => (answer = done)));
  const { unmount } = render(<RefreshOnReturn />);
  await show("visible");
  unmount();
  answer({ ok: true });
  await vi.advanceTimersByTimeAsync(0);
  expect(refresh).not.toHaveBeenCalled();
});

it("뒤로 가기로 얼려 둔 화면이 돌아올 때만 새로 읽고 떠난 뒤에는 읽지 않는다", async () => {
  const { unmount } = render(<RefreshOnReturn />);
  const pageShow = async (persisted: boolean) => {
    window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
    await vi.advanceTimersByTimeAsync(0);
  };
  await pageShow(false);
  expect(check).not.toHaveBeenCalled();
  await pageShow(true);
  expect(refresh).toHaveBeenCalledTimes(1);
  unmount();
  await vi.advanceTimersByTimeAsync(60_000);
  await pageShow(true);
  expect(refresh).toHaveBeenCalledTimes(1);
});
