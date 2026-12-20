// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 그룹 만들기(05)·들어오기(06)·나가기·지우기(07)가 응답을 기다리는 동안 처리 중 표시를 보이고 요청을 한 번만 보내는지 jsdom 에서 확인한다.
 * TC-fortune-calendar-040. 응답은 시험이 풀어 줄 때까지 오지 않는다. 응답 전에 같은 자리를 세 번 더 누른다.
 *
 * Key 는 화면 명세 05·06·07 의 레지스트리와 먼저 맞춰 보고 문구는 UXDR-0007 2절 표(화면 명세 6·7·8절 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.05.create_progress, uxkey:ux.fortune_calendar.06.join_progress, uxkey:ux.fortune_calendar.07.action_progress 등을 KEY_PAIRS 에 글자 그대로 적었다.
 * 라우터 훅은 빈 대역으로 바꾼다. 성공 뒤 이동은 이 시험이 보지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import type { RenderResult } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GroupActions } from "@/components/fortune-calendar/GroupActions";
import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { JoinForm } from "@/components/fortune-calendar/JoinForm";
import { GROUP_AREA_MESSAGES_KO, GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { groupActionReducer } from "@/components/fortune-calendar/group-action-state";
import type { GroupActionKind } from "@/components/fortune-calendar/group-action-state";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { GROUP_IDS, React, expectKeysEqualRegistry, expectMessagesEqual, stubFetchPending } from "./support/shared";
import { CANONICAL_GROUP_AREA, CANONICAL_GROUP_PAGE, CANONICAL_JOIN, textOnly } from "./support/group-canonical";
import { keyPairOf, keyedFc, tick } from "./support/widget-helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, back: () => undefined, forward: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
}));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

// 레지스트리 Key. 세 화면에서 이 시험이 읽는 버튼과 처리 중 표시다.
const KEY_PAIRS = [
  keyPairOf("05", "create_button", "uxkey:ux.fortune_calendar.05.create_button"),
  keyPairOf("05", "create_progress", "uxkey:ux.fortune_calendar.05.create_progress"),
  keyPairOf("06", "birth_input", "uxkey:ux.fortune_calendar.06.birth_input"),
  keyPairOf("06", "join_button", "uxkey:ux.fortune_calendar.06.join_button"),
  keyPairOf("06", "join_progress", "uxkey:ux.fortune_calendar.06.join_progress"),
  keyPairOf("07", "leave_button", "uxkey:ux.fortune_calendar.07.leave_button"),
  keyPairOf("07", "delete_button", "uxkey:ux.fortune_calendar.07.delete_button"),
  keyPairOf("07", "action_progress", "uxkey:ux.fortune_calendar.07.action_progress"),
  keyPairOf("07", "confirm_ok", "uxkey:ux.fortune_calendar.07.confirm_ok"),
];

const GROUP = GROUP_IDS.G;

interface BusyCase {
  name: string;
  action: GroupActionKind;
  screen: "05" | "06" | "07";
  button: string;
  progress: string;
  progressText: string;
  show(): RenderResult;
  press(container: HTMLElement): void;
}

function confirmed(container: HTMLElement, button: string): void {
  fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "07", button), button));
  fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "07", "confirm_ok"), "confirm_ok"));
}

const showActions = () => render(<GroupActions groupId={GROUP} isCreatorMember isLastMember={false} viewerHasKeepablePurchase={false} messages={GROUP_PAGE_MESSAGES_KO} />);

const CASES: readonly BusyCase[] = [
  {
    name: "그룹 만들기",
    action: "create",
    screen: "05",
    button: "create_button",
    progress: "create_progress",
    progressText: CANONICAL_GROUP_AREA.creating as string,
    show: () => render(<GroupArea resultId="r-a" locale="ko" links={[]} messages={GROUP_AREA_MESSAGES_KO} />),
    press: (container) => fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "05", "create_button"), "create_button")),
  },
  {
    name: "그룹 들어오기",
    action: "join",
    screen: "06",
    button: "join_button",
    progress: "join_progress",
    progressText: CANONICAL_JOIN.joining as string,
    show: () => render(<JoinForm groupId={GROUP} locale="ko" messages={JOIN_MESSAGES_KO} />),
    press: (container) => {
      fireEvent.change(found(keyedFc<HTMLInputElement>(container, "06", "birth_input"), "birth_input"), { target: { value: "1990-05-17" } });
      fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "06", "join_button"), "join_button"));
    },
  },
  {
    name: "그룹 나가기",
    action: "leave",
    screen: "07",
    button: "leave_button",
    progress: "action_progress",
    progressText: CANONICAL_GROUP_PAGE.leaving as string,
    show: showActions,
    press: (container) => confirmed(container, "leave_button"),
  },
  {
    name: "그룹 지우기",
    action: "delete",
    screen: "07",
    button: "delete_button",
    progress: "action_progress",
    progressText: CANONICAL_GROUP_PAGE.deleting as string,
    show: showActions,
    press: (container) => confirmed(container, "delete_button"),
  },
];

describe("그룹 동작 처리 중", () => {
  it("TC-fortune-calendar-040 처리 중 표시가 보이고 같은 화면에서 요청이 한 번만 나간다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0007 2절 그룹 화면 문구
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(textOnly(GROUP_AREA_MESSAGES_KO), CANONICAL_GROUP_AREA);
    expectMessagesEqual(textOnly(JOIN_MESSAGES_KO), CANONICAL_JOIN);
    expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

    for (const busy of CASES) {
      const { name, screen, button: buttonKey } = busy;
      const pending = stubFetchPending();
      const { container } = busy.show();
      busy.press(container);

      // 응답 전에 같은 자리를 세 번 더 누른다
      const button = found(keyedFc<HTMLButtonElement>(container, screen, buttonKey), `${name} 누른 버튼`);
      for (let extra = 0; extra < 3; extra += 1) {
        fireEvent.click(button);
        const confirm = keyedFc<HTMLButtonElement>(container, "07", "confirm_ok");
        if (confirm !== null) fireEvent.click(confirm);
      }

      const progress = found(keyedFc(container, screen, busy.progress), `${name} 처리 중 표시`);
      expect(button.contains(progress), `${name} 처리 중 표시는 누른 버튼 안`).toBe(true);
      expect(progress.getAttribute("role"), `${name} 처리 중 표시 role`).toBe("status");
      expect(progress.textContent, `${name} 처리 중 문구`).toBe(busy.progressText);
      expect(button.disabled, `${name} 기다리는 동안 버튼`).toBe(true);
      expect(button.getAttribute("aria-busy"), `${name} aria-busy`).toBe("true");
      if (screen === "06") {
        expect(found(keyedFc<HTMLInputElement>(container, "06", "birth_input"), `${name} birth_input`).readOnly, `${name} 입력 칸`).toBe(true);
      }
      if (screen === "07") {
        expect(found(keyedFc<HTMLButtonElement>(container, "07", "leave_button"), `${name} leave_button`).disabled, `${name} 나가기 버튼`).toBe(true);
        expect(found(keyedFc<HTMLButtonElement>(container, "07", "delete_button"), `${name} delete_button`).disabled, `${name} 지우기 버튼`).toBe(true);
      }
      expect(pending.fn, `${name} 응답 전 fetch 호출 수`).toHaveBeenCalledTimes(1);
      expect(groupActionReducer({ phase: "loading", action: busy.action }, { type: "press", action: busy.action }), `${name} loading 에서 press 를 받은 상태`).toEqual({
        phase: "loading",
        action: busy.action,
      });

      pending.release(Response.json({ status: "error", code: "store_failed" }, { status: 500 }));
      await tick(50);
      expect(pending.fn, `${name} 응답을 푼 뒤 fetch 호출 수`).toHaveBeenCalledTimes(1);
      cleanup();
      vi.unstubAllGlobals();
    }
  });
});
