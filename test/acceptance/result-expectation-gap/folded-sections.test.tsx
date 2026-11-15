// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 접힌 구획 목록을 사람이 누르는 것처럼 조작해 펼침 상태를 본다(TC-004, TC-005).
 * 구획 셋(A·B·C)을 넘기고 제목 버튼을 누른 뒤 본문이 보이는지와 `aria-expanded` 를 읽는다.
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

// ADR-0016 6절 FoldedSectionListProps 의 `sections` 꼴이다. window.gtag 는 두지 않는다.
const SECTIONS = [
  { id: "personality", title: "제목-A", body: <p>본문-A</p> },
  { id: "love", title: "제목-B", body: <p>본문-B</p> },
  { id: "work", title: "제목-C", body: <p>본문-C</p> },
];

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
const press = (title: string) => {
  const toggle = toggleOf(title);
  expect(toggle, `${title} 제목 버튼`).not.toBeNull();
  if (toggle !== null) fireEvent.click(toggle);
};

it("TC-result-expectation-gap-004 구획 하나를 펼쳐도 다른 구획은 접힌 채이고 다시 누르면 접힌다", async () => {
  await expectKeysMatchRegistry();
  const { container } = render(<FoldedSectionList sections={SECTIONS} />);

  // 제목 버튼 셋과 접힌 본문 셋이 있어야 아래 "보이지 않음" 이 빈 화면 때문에 통과하지 않는다
  expect(screen.queryAllByRole("button").length, "제목 버튼 수").toBe(3);
  expect(container.querySelectorAll(`[data-ux-key="${uxKey("02.section_toggle")}"]`).length, "02.section_toggle 수").toBe(3);
  expect([bodyElement("본문-A"), bodyElement("본문-B"), bodyElement("본문-C")].map((element) => element !== null), "본문 요소 존재").toEqual([true, true, true]);
  expect([isShown("본문-A"), isShown("본문-B"), isShown("본문-C")], "처음 본문이 보이는지").toEqual([false, false, false]);

  press("제목-A");
  expect(isShown("본문-A"), "A 를 누른 뒤 A 본문").toBe(true);
  expect(expandedOf("제목-A")).toBe("true");
  expect([isShown("본문-B"), isShown("본문-C")], "A 를 누른 뒤 B·C 본문").toEqual([false, false]);
  expect([expandedOf("제목-B"), expandedOf("제목-C")]).toEqual(["false", "false"]);

  press("제목-B");
  expect([isShown("본문-A"), isShown("본문-B"), isShown("본문-C")], "B 를 누른 뒤").toEqual([true, true, false]);

  press("제목-A");
  expect(isShown("본문-A"), "A 를 다시 누른 뒤 A 본문").toBe(false);
  expect(expandedOf("제목-A")).toBe("false");
  expect(isShown("본문-B"), "A 를 다시 누른 뒤 B 본문").toBe(true);
});

it("TC-result-expectation-gap-005 오프라인에서도 접힌 구획을 펼치면 본문이 보이고 네트워크 요청이 0이다", async () => {
  await expectKeysMatchRegistry();
  render(<FoldedSectionList sections={SECTIONS} />);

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
