// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

import { RefreshOnReturn } from "../RefreshOnReturn";

const show = (state: "visible" | "hidden") => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
  document.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
  vi.useFakeTimers();
  refresh.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  Reflect.deleteProperty(document, "visibilityState");
});

it("화면이 다시 보일 때 새로 읽고 10초 안에는 다시 읽지 않는다", () => {
  render(<RefreshOnReturn />);
  expect(refresh).not.toHaveBeenCalled();
  show("hidden");
  expect(refresh).not.toHaveBeenCalled();
  show("visible");
  expect(refresh).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(9_999);
  show("visible");
  expect(refresh).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(1);
  show("visible");
  expect(refresh).toHaveBeenCalledTimes(2);
});

it("뒤로 가기로 얼려 둔 화면이 돌아올 때만 새로 읽고 떠난 뒤에는 읽지 않는다", () => {
  const { unmount } = render(<RefreshOnReturn />);
  const pageShow = (persisted: boolean) => window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
  pageShow(false);
  expect(refresh).not.toHaveBeenCalled();
  pageShow(true);
  expect(refresh).toHaveBeenCalledTimes(1);
  unmount();
  vi.advanceTimersByTime(60_000);
  pageShow(true);
  expect(refresh).toHaveBeenCalledTimes(1);
});
