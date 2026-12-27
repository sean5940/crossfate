// @vitest-environment jsdom
/** 첫 화면이 미리 받는 링크를 고정한다. 링크 하나를 더할 때마다 첫 화면을 열 때 서버 요청이 둘 는다(ADR-0148). */
import { act, cleanup, render } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import Home from "@/app/[locale]/page";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.mock("next/link", async () => {
  const { createElement } = await import("react");
  return {
    default: ({ prefetch, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { prefetch?: boolean }) =>
      createElement("a", { "data-prefetch": String(prefetch), ...rest }),
    useLinkStatus: () => ({ pending: false }),
  };
});
vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-27T03:00:00Z"));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

it("첫 화면의 본문에서는 카드 셋과 종과 신년 운세만 미리 받는다", async () => {
  const { container } = render(await Home({ params: Promise.resolve({ locale: "ko" }) }));
  const ahead = () =>
    [...container.querySelectorAll<HTMLAnchorElement>("a[data-prefetch=true]")].filter((link) => link.closest("nav") === null).map((link) => link.getAttribute("href"));
  expect(ahead(), "다 그리기 전").toEqual([]);
  act(() => void vi.advanceTimersByTime(4000));
  expect(ahead().sort()).toEqual(["/bell", "/birth", "/birth?start=group", "/birth?start=match", "/newyear"]);
});
