// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 접힌 구획 목록의 접근성 연결을 본다. 펼침과 접힘 자체는 인수 시험이 맡는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { FoldedSectionList } from "@/components/result-layout/FoldedSectionList";

afterEach(cleanup);

const SECTIONS = [
  { id: "a", title: "구획 A", body: <p>본문-A</p> },
  { id: "b", title: "구획 B", body: <p>본문-B</p> },
];

it("제목 버튼의 aria-controls 는 그 구획 본문의 id 와 같다", () => {
  render(<FoldedSectionList sections={SECTIONS} />);

  const controlled = SECTIONS.map(({ title }) => {
    const id = screen.getByRole("button", { name: title }).getAttribute("aria-controls");
    return { id, text: id === null ? null : document.getElementById(id)?.textContent };
  });
  expect(controlled.map((item) => item.text)).toEqual(["본문-A", "본문-B"]);
  expect(new Set(controlled.map((item) => item.id)).size).toBe(2);
});

it("제목 버튼을 누르면 초점이 그 버튼에 남는다", () => {
  render(<FoldedSectionList sections={SECTIONS} />);

  const button = screen.getByRole("button", { name: "구획 B" });
  button.focus();
  fireEvent.click(button);

  expect(document.activeElement).toBe(button);
});
