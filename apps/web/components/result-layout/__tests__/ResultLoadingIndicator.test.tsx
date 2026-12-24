// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 불러오는 중 표시가 문구를 어디서 가져오는지 본다.
 * 로캘은 `useParams()` 에서 읽으므로 `next/navigation` 을 대체한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { ResultLoadingIndicator } from "@/components/result-layout/ResultLoadingIndicator";

const nav = vi.hoisted(() => ({ params: null as { locale?: unknown } | null }));
vi.mock("next/navigation", () => ({ useParams: () => nav.params }));

afterEach(cleanup);

const statusText = () => screen.getByRole("status").textContent;

it("messages 를 직접 넘기면 주소의 로캘과 상관없이 그 문구가 나온다", () => {
  nav.params = { locale: "en" };
  render(<ResultLoadingIndicator messages={{ fortuneSummaryTitle: "", personalityTitle: "", loading: "넘긴 문구", birthTimeNotice: "" }} />);

  expect(statusText()).toBe("넘긴 문구");
});

it("주소의 로캘이 en 이면 영어 문구가 나온다", () => {
  nav.params = { locale: "en" };
  render(<ResultLoadingIndicator />);

  expect(statusText()).toBe("Loading your result");
});

it("useParams 가 null 이면 던지지 않고 한국어 문구가 나온다", () => {
  nav.params = null;
  render(<ResultLoadingIndicator />);

  expect(statusText()).toBe("결과를 불러오고 있어요");
});

it("주소의 로캘이 사전에 없는 값이면 영어 문구가 나온다", () => {
  nav.params = { locale: "constructor" };
  render(<ResultLoadingIndicator />);

  expect(statusText()).toBe("Loading your result");
});

it("자리표시 첫 칸은 줄을 그리지 않은 빈 칸 하나이고 구획 줄은 셋이다", () => {
  nav.params = { locale: "ko" };
  render(<ResultLoadingIndicator />);

  const placeholders = screen.getByRole("status").nextElementSibling;
  expect(placeholders?.getAttribute("aria-hidden")).toBe("true");
  const blocks = Array.from(placeholders?.children ?? []);
  expect(blocks).toHaveLength(3);
  expect(blocks[0]?.children).toHaveLength(0);
  expect(blocks[2]?.children).toHaveLength(3);
});

it("결과 불러오는 중 Key 는 진행 문구가 든 status 요소에 붙는다", () => {
  nav.params = { locale: "ko" };
  render(<ResultLoadingIndicator />);

  expect(screen.getByRole("status").getAttribute("data-ux-key")).toBe("ux.result_expectation_gap.01.loading_indicator");
});
