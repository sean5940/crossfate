// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 접힌 구획 목록의 접근성 연결, 묶음 소제목, 처음 펼침, 펼침 이벤트를 본다.
 * 이벤트는 `trackEvent` 하나만 대역으로 바꿔 호출을 센다. GA4 전송 자체는 인수 시험이 맡는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { FoldedSectionList } from "@/components/result-layout/FoldedSectionList";
import type { FoldedSectionGroupProps, FoldedSectionProps } from "@/components/result-layout/FoldedSectionList";
import { trackEvent } from "@/lib/analytics/client";

vi.mock("@/lib/analytics/client", () => ({ trackEvent: vi.fn() }));

// 병렬 부하에서 기본 5초 한도를 넘겨 CI 에서만 시간 초과로 실패한 적이 있어 파일 머리에서 올린다.
vi.setConfig({ testTimeout: 60_000 });

afterEach(() => {
  cleanup();
  vi.mocked(trackEvent).mockReset();
});

const SECTIONS: FoldedSectionProps[] = [
  { id: "a", title: "구획 A", sectionKey: "personality", initiallyOpen: false, body: <p>본문-A</p> },
  { id: "b", title: "구획 B", sectionKey: "love", initiallyOpen: false, body: <p>본문-B</p> },
];
const GROUPS: FoldedSectionGroupProps[] = [{ id: "self", heading: "나", sections: SECTIONS }];

/** 성격 구획만 처음부터 펼친 세 구획을 두 묶음에 나눈다. */
const OPENED_GROUPS: FoldedSectionGroupProps[] = [
  {
    id: "self",
    heading: "나는 어떤 사람",
    sections: [
      { id: "p", title: "성격", sectionKey: "personality", initiallyOpen: true, body: <p>성격 본문</p> },
      { id: "l", title: "애정", sectionKey: "love", initiallyOpen: false, body: <p>애정 본문</p> },
    ],
  },
  {
    id: "timing",
    heading: "시기",
    sections: [{ id: "c", title: "조심할 것", sectionKey: "caution", initiallyOpen: false, body: <p>조심 본문</p> }],
  },
];

function toggleOf(name: string): HTMLElement {
  return screen.getByRole("button", { name });
}

function bodyOf(name: string): HTMLElement | null {
  return document.getElementById(toggleOf(name).getAttribute("aria-controls") ?? "");
}

it("제목 버튼의 aria-controls 는 그 구획 본문의 id 와 같다", () => {
  render(<FoldedSectionList groups={GROUPS} />);

  const controlled = SECTIONS.map(({ title }) => {
    const id = toggleOf(title).getAttribute("aria-controls");
    return { id, text: id === null ? null : document.getElementById(id)?.textContent };
  });
  expect(controlled.map((item) => item.text)).toEqual(["본문-A", "본문-B"]);
  expect(new Set(controlled.map((item) => item.id)).size).toBe(2);
});

it("제목 버튼을 누르면 초점이 그 버튼에 남는다", () => {
  render(<FoldedSectionList groups={GROUPS} />);

  const button = toggleOf("구획 B");
  button.focus();
  fireEvent.click(button);

  expect(document.activeElement).toBe(button);
});

it("묶음 둘을 넘기면 묶음마다 첫 자식이 소제목 h2 이고 그 묶음의 구획 제목이 소제목 뒤에 온다", () => {
  const { container } = render(<FoldedSectionList groups={OPENED_GROUPS} />);

  const groups = Array.from(container.querySelectorAll('[data-ux-key="ux.epic_20261104.03.section_group"]'));
  expect(groups.map((group) => [group.firstElementChild?.tagName, group.firstElementChild?.textContent])).toEqual([
    ["H2", "나는 어떤 사람"],
    ["H2", "시기"],
  ]);
  expect(groups.map((group) => Array.from(group.querySelectorAll("button")).map((button) => button.textContent))).toEqual([
    ["성격", "애정"],
    ["조심할 것"],
  ]);
});

it("처음 펼치라고 한 구획만 첫 렌더에서 펼쳐져 본문이 보인다", () => {
  render(<FoldedSectionList groups={OPENED_GROUPS} />);

  expect(["성격", "애정", "조심할 것"].map((name) => [toggleOf(name).getAttribute("aria-expanded"), bodyOf(name)?.hidden])).toEqual([
    ["true", false],
    ["false", true],
    ["false", true],
  ]);
});

it("처음 접힌 구획을 펼쳤다 접고 다시 펼치면 펼침 이벤트가 그 구획 키로 한 번만 나간다", () => {
  render(<FoldedSectionList groups={OPENED_GROUPS} />);

  const love = toggleOf("애정");
  fireEvent.click(love);
  fireEvent.click(love);
  fireEvent.click(love);

  expect(vi.mocked(trackEvent).mock.calls).toEqual([["result_section_open", { section: "love" }]]);
});

it("처음 펼쳐 둔 구획을 접었다 다시 펼쳐도 펼침 이벤트가 나가지 않는다", () => {
  render(<FoldedSectionList groups={OPENED_GROUPS} />);

  const personality = toggleOf("성격");
  fireEvent.click(personality);
  fireEvent.click(personality);

  expect(personality.getAttribute("aria-expanded")).toBe("true");
  expect(trackEvent).not.toHaveBeenCalled();
});

it("접힌 구획을 누르면 펼침 이벤트가 나가는 시점에 그 구획 본문이 이미 보인다", () => {
  render(<FoldedSectionList groups={OPENED_GROUPS} />);
  const seen: (boolean | undefined)[] = [];
  vi.mocked(trackEvent).mockImplementation(() => {
    seen.push(bodyOf("조심할 것")?.hidden);
  });

  fireEvent.click(toggleOf("조심할 것"));

  expect(seen).toEqual([false]);
});
