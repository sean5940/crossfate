// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결과 화면의 시작 자리를 jsdom 에서 그리고 포커스·스크롤·주소 정리를 보는 인수 시험이다. TC-epic-20261102-005 를 본다.
 *
 * 머리 단언은 각 시험 첫 줄의 `assertHead` 다. 영어가 켜졌는지와 문구 상수가 ADR 상수와 같은지를 본다.
 * `scrollIntoView` 와 `matchMedia` 는 jsdom 에 없어서 시험 안에서 기록하는 대역으로 둔다. `replaceState` 는 감싸서 실제로도 부른다.
 * 스텁 위에서는 `StartSlot` 이 아무것도 그리지 않으므로 제목 요소를 `found` 로 먼저 단언해 assertion 으로 끝낸다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StartSlot } from "@/components/start-intent/StartSlot";
import { isLocaleEnabled } from "@/i18n/config";
import { resolveStartSlot, stripStartIntent, type StartIntent } from "@/lib/start-intent";

import {
  FC_CREATE_BUTTON,
  MATCH_INVITE_BUTTON,
  React,
  START_COPY,
  assertCopyEqualsAdrConstants,
  byKey,
  clearAllCookies,
  epicKey,
  found,
  freshDocument,
  restoreEnv,
  stubEnglishEnv,
} from "./support/shared";

vi.setConfig({ testTimeout: 120_000 });

const START_URL = "/result/r-1?start=group&utm_source=x#top";

interface ScrollCall {
  target: unknown;
  arg: unknown;
}

let scrollCalls: ScrollCall[] = [];
let hadScrollIntoView = false;
let originalMatchMedia: unknown;

function setReducedMotion(reduce: boolean): void {
  (window as unknown as { matchMedia: unknown }).matchMedia = (query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  });
}

beforeEach(() => {
  stubEnglishEnv();
  scrollCalls = [];
  hadScrollIntoView = Object.prototype.hasOwnProperty.call(Element.prototype, "scrollIntoView");
  Element.prototype.scrollIntoView = function (this: Element, arg?: unknown) {
    scrollCalls.push({ target: this, arg });
  };
  originalMatchMedia = (window as unknown as { matchMedia?: unknown }).matchMedia;
});
afterEach(cleanup);
afterEach(() => {
  restoreEnv();
  vi.restoreAllMocks();
  freshDocument();
  clearAllCookies();
  if (!hadScrollIntoView) Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  (window as unknown as { matchMedia?: unknown }).matchMedia = originalMatchMedia;
  window.history.replaceState({}, "", "/");
});

async function assertHead(): Promise<void> {
  expect(isLocaleEnabled("en"), "머리: 영어가 켜져 있다").toBe(true);
  await assertCopyEqualsAdrConstants(["start"]);
}

const SLOTS = [
  { intent: "group", heading: START_COPY.ko.group.slotHeading, buttonKey: FC_CREATE_BUTTON },
  { intent: "match", heading: START_COPY.ko.match.slotHeading, buttonKey: MATCH_INVITE_BUTTON },
] as const;

describe("TC-epic-20261102-005 시작 자리가 처음 그려지면 제목으로 스크롤·포커스하고 주소에서 시작 표시를 지운다", () => {
  for (const slot of SLOTS) {
    it(`TC-epic-20261102-005 ${slot.intent} 시작 자리는 제목에 포커스·스크롤하고 주소에서 start 만 지우며 다시 그려도 늘지 않는다`, async () => {
      await assertHead();

      for (const reduce of [true, false]) {
        const label = `${slot.intent} 동작 줄이기 ${reduce}`;
        window.history.replaceState({}, "", START_URL.replace("start=group", `start=${slot.intent}`));
        setReducedMotion(reduce);
        scrollCalls = [];
        const replace = vi.spyOn(window.history, "replaceState");
        let pressed = 0;

        const tree = (
          <StartSlot intent={slot.intent as StartIntent} heading={slot.heading}>
            <button type="button" data-ux-key={slot.buttonKey} onClick={() => (pressed += 1)}>
              만들기
            </button>
          </StartSlot>
        );
        const { container, rerender, unmount } = render(tree);
        const heading = found(byKey(container, epicKey("03.start_heading")), `${label}: 03.start_heading`);

        expect(document.activeElement, `${label}: 포커스`).toBe(heading);
        expect(scrollCalls.length, `${label}: scrollIntoView 횟수`).toBe(1);
        expect(scrollCalls[0]?.target, `${label}: scrollIntoView 대상`).toBe(heading);
        expect(scrollCalls[0]?.arg, `${label}: scrollIntoView 인자`).toMatchObject({ block: "start", behavior: reduce ? "auto" : "smooth" });
        expect(replace.mock.calls.length, `${label}: replaceState 횟수`).toBe(1);
        expect(window.location.href, `${label}: 지금 주소`).toBe("https://crossfate.app/result/r-1?utm_source=x#top");
        expect(pressed, `${label}: 만들기 버튼은 눌리지 않았다`).toBe(0);

        rerender(tree);
        expect(scrollCalls.length, `${label}: 다시 그린 뒤 scrollIntoView`).toBe(1);
        expect(replace.mock.calls.length, `${label}: 다시 그린 뒤 replaceState`).toBe(1);

        fireEvent.click(found(byKey(container, slot.buttonKey), `${label}: 만들기 버튼`));
        expect(pressed, `${label}: 사람이 누르면 눌린다`).toBe(1);
        unmount();
        replace.mockRestore();
      }
    });
  }

  it("TC-epic-20261102-005 stripStartIntent 는 start 만 지우고 resolveStartSlot 은 의도와 자리가 모두 맞을 때만 의도를 낸다", async () => {
    await assertHead();

    expect(stripStartIntent("/result/r-1?start=match")).toBe("/result/r-1");
    expect(stripStartIntent("/result/r-1?a=1&start=group&b=2#h")).toBe("/result/r-1?a=1&b=2#h");
    expect(stripStartIntent("/result/r-1")).toBe("/result/r-1");

    const table: Array<[StartIntent | null, boolean, boolean, StartIntent | null]> = [
      ["group", true, false, "group"],
      ["group", false, true, null],
      ["group", true, true, "group"],
      ["group", false, false, null],
      ["match", false, true, "match"],
      ["match", true, false, null],
      ["match", true, true, "match"],
      [null, true, true, null],
    ];
    const actual = table.map(([intent, hasGroupSlot, hasMatchInviteSlot]) => resolveStartSlot({ intent, hasGroupSlot, hasMatchInviteSlot }));
    expect(actual).toEqual(table.map((row) => row[3]));
  });
});
