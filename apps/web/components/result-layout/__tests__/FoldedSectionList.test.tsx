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
import type { FoldedSectionGroupProps, FoldedSectionProps } from "@/components/result-layout/FoldedSectionList";

afterEach(cleanup);

const SECTIONS: FoldedSectionProps[] = [
  { id: "a", title: "구획 A", sectionKey: "personality", initiallyOpen: false, body: <p>본문-A</p> },
  { id: "b", title: "구획 B", sectionKey: "love", initiallyOpen: false, body: <p>본문-B</p> },
];
// 목록은 ADR-0029 2.9 대로 묶음(groups)만 받는다. 두 구획을 한 묶음에 담아 지금과 같은 목록을 만든다.
const GROUPS: FoldedSectionGroupProps[] = [{ id: "self", heading: "", sections: SECTIONS }];

it("제목 버튼의 aria-controls 는 그 구획 본문의 id 와 같다", () => {
  render(<FoldedSectionList groups={GROUPS} />);

  const controlled = SECTIONS.map(({ title }) => {
    const id = screen.getByRole("button", { name: title }).getAttribute("aria-controls");
    return { id, text: id === null ? null : document.getElementById(id)?.textContent };
  });
  expect(controlled.map((item) => item.text)).toEqual(["본문-A", "본문-B"]);
  expect(new Set(controlled.map((item) => item.id)).size).toBe(2);
});

it("제목 버튼을 누르면 초점이 그 버튼에 남는다", () => {
  render(<FoldedSectionList groups={GROUPS} />);

  const button = screen.getByRole("button", { name: "구획 B" });
  button.focus();
  fireEvent.click(button);

  expect(document.activeElement).toBe(button);
});
