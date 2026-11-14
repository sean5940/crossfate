// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 지우기 칸의 Key 가 결과 화면 호출에서만 붙는지 본다.
 * 서버 액션 모듈은 jsdom 에서 불러올 수 없어서 빈 함수로 대체한다.
 * 결과 화면 안의 자리와 순서는 인수 시험 TC-epic-20261104-001 이 본다.
 */

import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/app/actions", () => ({ deleteMyReading: async () => ({}) }));

import { DeleteReading } from "@/components/DeleteReading";

const DELETE_KEY = "ux.epic_20261104.03.delete_result";

const t = {
  summary: "이 결과 지우기",
  body: "본문",
  confirm: "확인",
  submit: "결과 지우기",
  pending: "지우는 중",
};

afterEach(() => {
  cleanup();
});

it("결과 화면처럼 Key 를 넘기면 글이 「이 결과 지우기」 인 summary 에만 Key 가 붙는다", () => {
  const { container } = render(
    <DeleteReading readingId="r-1" locale="ko" t={t} summaryUxKey={DELETE_KEY} />,
  );
  const keyed = container.querySelectorAll(`[data-ux-key="${DELETE_KEY}"]`);
  expect(keyed).toHaveLength(1);
  expect(keyed[0]?.tagName).toBe("SUMMARY");
  expect(keyed[0]?.textContent).toBe("이 결과 지우기");
});

it("궁합 화면처럼 Key 를 넘기지 않으면 어느 요소에도 data-ux-key 가 없다", () => {
  const { container } = render(<DeleteReading readingId="r-1" locale="ko" t={t} />);
  expect(container.querySelector("[data-ux-key]")).toBeNull();
  expect(container.querySelector("summary")?.textContent).toBe("이 결과 지우기");
});
