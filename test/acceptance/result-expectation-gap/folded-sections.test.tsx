// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 접힌 구획 목록을 사람이 누르는 것처럼 조작해 펼침 상태를 본다(TC-004, TC-005).
 * 묶음 둘에 구획 셋(P·A·B)을 넘긴다. P 는 처음부터 펼친 성격 설명 구획이고 A·B 는 접힌 구획이다.
 * 제목 버튼을 누른 뒤 본문이 보이는지와 `aria-expanded` 를 읽는다.
 * "보이지 않음" 은 본문 요소나 조상에 `hidden` 속성이 있다는 뜻이다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { FoldedSectionList } from "@/components/result-layout/FoldedSectionList";

import { expectKeysMatchRegistry } from "../../../integration_test/acceptance/result-expectation-gap/head-checks";

import { React, isHidden, uxKey } from "./support/shared";

// next/navigation 의 라우터 호출 수를 센다. 접힘 조작이 라우터를 부르면 안 된다.
const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => nav,
}));
vi.setConfig({ testTimeout: 30_000 });

// ADR-0016 6절 FoldedSectionListProps 의 `groups` 꼴이다. window.gtag 는 두지 않는다.
// P 가 처음부터 본문이 보이는 성격 설명 구획이고 A·B 가 접힌 구획이다.
function groupsWith(personalityOpen: boolean) {
  return [
    {
      id: "self" as const,
      heading: "묶음-가",
      sections: [
        { id: "personality", sectionKey: "personality" as const, title: "제목-P", body: <p>본문-P</p>, initiallyOpen: personalityOpen },
        { id: "love", sectionKey: "love" as const, title: "제목-A", body: <p>본문-A</p>, initiallyOpen: false },
      ],
    },
    {
      id: "more" as const,
      heading: "묶음-나",
      sections: [{ id: "work", sectionKey: "work" as const, title: "제목-B", body: <p>본문-B</p>, initiallyOpen: false }],
    },
  ];
}

beforeEach(() => {
  for (const spy of Object.values(nav)) spy.mockClear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "onLine");
  Reflect.deleteProperty(navigator, "sendBeacon");
});

const toggleOf = (title: string) => screen.queryByRole("button", { name: title });
const bodyElement = (text: string) => screen.queryByText(text);
const isShown = (text: string) => {
  const element = bodyElement(text);
  return element !== null && !isHidden(element);
};
const expandedOf = (title: string) => toggleOf(title)?.getAttribute("aria-expanded");
const shownPAB = () => [isShown("본문-P"), isShown("본문-A"), isShown("본문-B")];
const expandedPAB = () => [expandedOf("제목-P"), expandedOf("제목-A"), expandedOf("제목-B")];
const press = (title: string) => {
  const toggle = toggleOf(title);
  expect(toggle, `${title} 제목 버튼`).not.toBeNull();
  if (toggle !== null) fireEvent.click(toggle);
};
/** 사람이 누르듯 제목 버튼에 초점을 두고 누른다. 누른 뒤 초점이 그 버튼에 남아 있어야 한다(TC-004). */
const pressFocused = (title: string) => {
  toggleOf(title)?.focus();
  press(title);
  expect(document.activeElement === toggleOf(title), `${title} 를 누른 뒤 초점이 누른 버튼에 있음`).toBe(true);
};

it("TC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 그대로이고 처음부터 펼친 구획도 제목을 누르면 접힌다", async () => {
  await expectKeysMatchRegistry();
  const first = render(<FoldedSectionList groups={groupsWith(true)} />);

  // 제목 버튼 셋과 본문 셋이 있어야 아래 "보이지 않음" 이 빈 화면 때문에 통과하지 않는다
  expect(screen.queryAllByRole("button").length, "제목 버튼 수").toBe(3);
  expect(first.container.querySelectorAll(`[data-ux-key="${uxKey("02.section_toggle")}"]`).length, "02.section_toggle 수").toBe(3);
  const sectionBodies = Array.from(first.container.querySelectorAll(`[data-ux-key="${uxKey("02.section_body")}"]`));
  expect(sectionBodies.length, "02.section_body 수").toBe(3);
  expect([bodyElement("본문-P"), bodyElement("본문-A"), bodyElement("본문-B")].map((element) => element !== null), "본문 요소 존재").toEqual([true, true, true]);
  /** 다섯 번 누르는 동안 세 본문 요소가 DOM 에 그대로 있고 묶음 소제목 글이 늘 보인다. */
  const expectStable = (step: string) => {
    expect(sectionBodies.map((body) => first.container.contains(body)), `${step} 02.section_body 요소가 DOM 에 남음`).toEqual([true, true, true]);
    expect([isShown("묶음-가"), isShown("묶음-나")], `${step} 묶음 소제목 보임`).toEqual([true, true]);
  };

  // 렌더 직후: P 만 보이고 A·B 는 숨어 있다(서버 렌더와 같은 처음 모양)
  expect(shownPAB(), "첫 마운트 렌더 직후 P·A·B 본문").toEqual([true, false, false]);
  expect(expandedPAB(), "첫 마운트 렌더 직후 aria-expanded").toEqual(["true", "false", "false"]);
  expectStable("렌더 직후");

  pressFocused("제목-A");
  expect(shownPAB(), "A 를 누른 뒤 P·A·B 본문").toEqual([true, true, false]);
  expect(expandedPAB(), "A 를 누른 뒤 aria-expanded").toEqual(["true", "true", "false"]);
  expectStable("A 첫 누름 뒤");

  pressFocused("제목-A");
  expect(shownPAB(), "A 를 한 번 더 누른 뒤 P·A·B 본문").toEqual([true, false, false]);
  expect(expandedPAB(), "A 를 한 번 더 누른 뒤 aria-expanded").toEqual(["true", "false", "false"]);
  expectStable("A 둘째 누름 뒤");

  pressFocused("제목-A");
  expect(shownPAB(), "A 를 다시 펼친 뒤 P·A·B 본문").toEqual([true, true, false]);
  expectStable("A 셋째 누름 뒤");

  pressFocused("제목-P");
  expect(shownPAB(), "P 를 누른 뒤 P·A·B 본문").toEqual([false, true, false]);
  expect(expandedPAB(), "P 를 누른 뒤 aria-expanded").toEqual(["false", "true", "false"]);
  expectStable("P 첫 누름 뒤");

  pressFocused("제목-P");
  expect(shownPAB(), "P 를 한 번 더 누른 뒤 P·A·B 본문").toEqual([true, true, false]);
  expect(expandedPAB(), "P 를 한 번 더 누른 뒤 aria-expanded").toEqual(["true", "true", "false"]);
  expectStable("P 둘째 누름 뒤");

  // 둘째 마운트: P 의 initiallyOpen 만 false 로 바꾼 모두 접힌 갈래
  cleanup();
  render(<FoldedSectionList groups={groupsWith(false)} />);
  expect(screen.queryAllByRole("button").length, "둘째 마운트 제목 버튼 수").toBe(3);
  expect(shownPAB(), "둘째 마운트 렌더 직후 P·A·B 본문").toEqual([false, false, false]);
  expect(expandedPAB(), "둘째 마운트 렌더 직후 aria-expanded").toEqual(["false", "false", "false"]);
  pressFocused("제목-B");
  expect(shownPAB(), "둘째 마운트에서 B 를 누른 뒤 P·A·B 본문").toEqual([false, false, true]);
  expect(expandedPAB(), "둘째 마운트에서 B 를 누른 뒤 aria-expanded").toEqual(["false", "false", "true"]);
});

it("TC-result-expectation-gap-005 오프라인에서도 접힌 구획을 펼치면 본문이 보이고 네트워크 요청이 0이다", async () => {
  await expectKeysMatchRegistry();
  // TC-004 의 첫 마운트 묶음(P 는 처음부터 펼침, A·B 는 접힘)
  render(<FoldedSectionList groups={groupsWith(true)} />);

  const network = { fetch: 0, xhr: 0, beacon: 0 };
  Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false });
  vi.stubGlobal("fetch", async () => {
    network.fetch += 1;
    throw new TypeError("Failed to fetch");
  });
  vi.spyOn(XMLHttpRequest.prototype, "open").mockImplementation(() => {
    network.xhr += 1;
    throw new Error("offline");
  });
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    value: () => {
      network.beacon += 1;
      throw new Error("offline");
    },
  });

  // B 본문이 접힌 채 존재해야 "펼치면 보인다" 가 의미를 가진다. 네트워크 0 은 아무것도 안 해도 통과하므로 보임 단언이 앞선다
  expect(bodyElement("본문-B") !== null, "B 본문 요소 존재").toBe(true);
  press("제목-B");

  expect(isShown("본문-B"), "B 를 누른 뒤 B 본문").toBe(true);
  expect(expandedOf("제목-B")).toBe("true");
  expect(network.fetch + network.xhr + network.beacon, "fetch·XMLHttpRequest·sendBeacon 호출 합").toBe(0);
  expect(nav.push.mock.calls.length + nav.replace.mock.calls.length + nav.refresh.mock.calls.length + nav.prefetch.mock.calls.length, "라우터 호출 수").toBe(0);
});
