// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결제·초대·궁합 화면의 불러오는 중 표시가 어느 요소에 Key 를 달고 어떤 문구를 고르는지 본다.
 * 로캘은 `useParams()` 에서 읽으므로 `next/navigation` 을 대체한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ScreenLoadingIndicator } from "@/components/common/ScreenLoadingIndicator";

const nav = vi.hoisted(() => ({ params: null as { locale?: unknown } | null }));
vi.mock("next/navigation", () => ({ useParams: () => nav.params }));

// 워커 여럿이 게이트를 함께 돌리는 부하에서 첫 렌더가 사전 모듈을 읽느라 기본 5초를 넘길 수 있다.
vi.setConfig({ testTimeout: 60_000 });

afterEach(cleanup);

it.each([
  ["checkout", "ux.epic_20261104.04.loading_indicator", "결제 화면을 준비하고 있어요"],
  ["invite", "ux.epic_20261104.06.loading_indicator", "초대를 불러오고 있어요"],
  ["match", "ux.epic_20261104.07.loading_indicator", "궁합을 불러오고 있어요"],
] as const)("%s 화면을 한국어 주소로 열면 그 화면 Key 를 단 status 요소에 그 화면 문구가 나온다", (name, uxKey, text) => {
  nav.params = { locale: "ko" };
  render(<ScreenLoadingIndicator screen={name} />);

  const status = screen.getByRole("status");
  expect(status.getAttribute("data-ux-key")).toBe(uxKey);
  expect(status.textContent).toBe(text);
});

it("주소의 로캘이 en 이면 영어 문구가 나온다", () => {
  nav.params = { locale: "en" };
  render(<ScreenLoadingIndicator screen="invite" />);

  expect(screen.getByRole("status").textContent).toBe("Loading the invitation");
});

it("주소의 로캘이 사전에 없는 값이면 영어 문구가 나온다", () => {
  nav.params = { locale: "constructor" };
  render(<ScreenLoadingIndicator screen="match" />);

  expect(screen.getByRole("status").textContent).toBe("Loading your match");
});

it("useParams 가 null 이면 던지지 않고 한국어 문구가 나온다", () => {
  nav.params = null;
  render(<ScreenLoadingIndicator screen="checkout" />);

  expect(screen.getByRole("status").textContent).toBe("결제 화면을 준비하고 있어요");
});
