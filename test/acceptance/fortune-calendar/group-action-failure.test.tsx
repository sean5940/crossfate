// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 그룹 만들기(05)·들어오기(06)·나가기·지우기(07)가 500 응답과 끊김을 만났을 때 화면을 jsdom 에서 확인한다. TC-fortune-calendar-039.
 * 오류 문구와 눌릴 수 있는 버튼이 남는다. 넣은 값은 지워지지 않는다. 다시 누르면 같은 요청 id 로 나간다.
 *
 * Key 는 화면 명세 05·06·07 의 레지스트리와 먼저 맞춰 보고 문구는 UXDR-0007 2절 표(화면 명세 6·7·8절 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.05.create_error, uxkey:ux.fortune_calendar.06.join_error, uxkey:ux.fortune_calendar.07.action_error 등을 KEY_PAIRS 에 글자 그대로 적었다.
 * 나가기·지우기는 확인 창에서 확인을 누른 뒤를 본다. 라우터 훅은 빈 대역으로 바꾼다. 성공 뒤 이동은 이 시험이 보지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { RenderResult } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GroupActions } from "@/components/fortune-calendar/GroupActions";
import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { JoinForm } from "@/components/fortune-calendar/JoinForm";
import { GROUP_AREA_MESSAGES_KO, GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { GROUP_IDS, React, expectKeysEqualRegistry, expectMessagesEqual, stubFetch, stubFetchOffline } from "./support/shared";
import { CANONICAL_GROUP_AREA, CANONICAL_GROUP_PAGE, CANONICAL_JOIN, textOnly } from "./support/group-canonical";
import { follows, keyPairOf, keyedFc, tick } from "./support/widget-helpers";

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

// 레지스트리 Key. 세 화면에서 이 시험이 읽는 버튼과 오류 요소다.
const KEY_PAIRS = [
  keyPairOf("05", "create_button", "uxkey:ux.fortune_calendar.05.create_button"),
  keyPairOf("05", "create_error", "uxkey:ux.fortune_calendar.05.create_error"),
  keyPairOf("06", "birth_input", "uxkey:ux.fortune_calendar.06.birth_input"),
  keyPairOf("06", "join_button", "uxkey:ux.fortune_calendar.06.join_button"),
  keyPairOf("06", "join_error", "uxkey:ux.fortune_calendar.06.join_error"),
  keyPairOf("07", "leave_button", "uxkey:ux.fortune_calendar.07.leave_button"),
  keyPairOf("07", "delete_button", "uxkey:ux.fortune_calendar.07.delete_button"),
  keyPairOf("07", "action_error", "uxkey:ux.fortune_calendar.07.action_error"),
  keyPairOf("07", "confirm_ok", "uxkey:ux.fortune_calendar.07.confirm_ok"),
];

const GROUP = GROUP_IDS.G;
const BIRTH = "1990-05-17";

interface ActionCase {
  name: string;
  screen: "05" | "06" | "07";
  button: string;
  error: string;
  expectedServer: string;
  expectedOffline: string;
  success: unknown;
  show(): RenderResult;
  press(container: HTMLElement, firstTime: boolean): void;
}

function pressWithConfirm(container: HTMLElement, button: string): void {
  fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "07", button), button));
  fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "07", "confirm_ok"), "confirm_ok"));
}

const ACTIONS: readonly ActionCase[] = [
  {
    name: "그룹 만들기",
    screen: "05",
    button: "create_button",
    error: "create_error",
    expectedServer: CANONICAL_GROUP_AREA.errorServer as string,
    expectedOffline: CANONICAL_GROUP_AREA.errorOffline as string,
    success: { status: "created", groupId: GROUP, groupPath: `/ko/group/${GROUP}`, invitePath: `/ko/group/${GROUP}/join` },
    show: () => render(<GroupArea resultId="r-a" locale="ko" links={[]} messages={GROUP_AREA_MESSAGES_KO} />),
    press: (container) => fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "05", "create_button"), "create_button")),
  },
  {
    name: "그룹 들어오기",
    screen: "06",
    button: "join_button",
    error: "join_error",
    expectedServer: CANONICAL_JOIN.errorServer as string,
    expectedOffline: CANONICAL_JOIN.errorOffline as string,
    success: { status: "joined", groupId: GROUP, resultId: "r-new", groupPath: `/ko/group/${GROUP}`, setCookie: "own_r-new=x" },
    show: () => render(<JoinForm groupId={GROUP} locale="ko" messages={JOIN_MESSAGES_KO} />),
    press: (container, firstTime) => {
      if (firstTime) fireEvent.change(found(keyedFc<HTMLInputElement>(container, "06", "birth_input"), "birth_input"), { target: { value: BIRTH } });
      fireEvent.click(found(keyedFc<HTMLButtonElement>(container, "06", "join_button"), "join_button"));
    },
  },
  {
    name: "그룹 나가기",
    screen: "07",
    button: "leave_button",
    error: "action_error",
    expectedServer: CANONICAL_GROUP_PAGE.leaveErrorServer as string,
    expectedOffline: CANONICAL_GROUP_PAGE.leaveErrorOffline as string,
    success: { status: "left", groupDeleted: false },
    show: () => render(<GroupActions groupId={GROUP} isCreatorMember isLastMember={false} viewerHasKeepablePurchase={false} messages={GROUP_PAGE_MESSAGES_KO} />),
    press: (container) => pressWithConfirm(container, "leave_button"),
  },
  {
    name: "그룹 지우기",
    screen: "07",
    button: "delete_button",
    error: "action_error",
    expectedServer: CANONICAL_GROUP_PAGE.deleteErrorServer as string,
    expectedOffline: CANONICAL_GROUP_PAGE.deleteErrorOffline as string,
    success: { status: "deleted" },
    show: () => render(<GroupActions groupId={GROUP} isCreatorMember isLastMember={false} viewerHasKeepablePurchase={false} messages={GROUP_PAGE_MESSAGES_KO} />),
    press: (container) => pressWithConfirm(container, "delete_button"),
  },
];

/** 만들기는 JSON 본문에서 들어오기는 폼 본문에서 요청 id 를 읽는다. 나가기·지우기는 요청 id 가 없다. */
function requestIdOf(init: RequestInit | undefined): string | null {
  if (init?.body instanceof FormData) return String(init.body.get("requestId"));
  if (typeof init?.body === "string") {
    const parsed = JSON.parse(init.body) as { requestId?: unknown };
    return typeof parsed.requestId === "string" ? parsed.requestId : null;
  }
  return null;
}

describe("그룹 동작 실패", () => {
  it("TC-fortune-calendar-039 실패와 오프라인에서 오류 문구와 누를 수 있는 버튼이 남고 넣은 값이 지워지지 않는다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0007 2절 그룹 화면 문구
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(textOnly(GROUP_AREA_MESSAGES_KO), CANONICAL_GROUP_AREA);
    expectMessagesEqual(textOnly(JOIN_MESSAGES_KO), CANONICAL_JOIN);
    expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

    for (const action of ACTIONS) {
      const failures = [
        { name: "500", expected: action.expectedServer, install: () => stubFetch(async () => Response.json({ status: "error", code: "store_failed" }, { status: 500 })) },
        { name: "끊김", expected: action.expectedOffline, install: () => stubFetchOffline() },
      ];
      for (const failure of failures) {
        const label = `${action.name} ${failure.name}`;
        const failing = failure.install();
        const { container } = action.show();
        action.press(container, true);
        await waitFor(() => expect(keyedFc(container, action.screen, action.error)).not.toBeNull());

        const button = found(keyedFc<HTMLButtonElement>(container, action.screen, action.button), `${label} 누른 버튼`);
        const error = found(keyedFc(container, action.screen, action.error), `${label} 오류 요소`);
        expect(error.getAttribute("role"), `${label} 오류 role`).toBe("alert");
        expect(error.textContent, `${label} 오류 문구`).toBe(failure.expected);
        expect(follows(button, error), `${label} 오류 문구는 누른 버튼 뒤`).toBe(true);
        expect(button.disabled, `${label} 버튼을 다시 누를 수 있다`).toBe(false);
        if (action.screen === "06") {
          expect(found(keyedFc<HTMLInputElement>(container, "06", "birth_input"), `${label} birth_input`).value, `${label} 넣은 생년월일`).toBe(BIRTH);
        }
        await tick(50);
        expect(failing, `${label} 자동 재전송 없이 fetch 한 번`).toHaveBeenCalledTimes(1);
        const firstRequestId = requestIdOf(failing.mock.calls[0]?.[1]);

        // 실패 뒤 성공으로 바꾸고 같은 버튼을 다시 누른다
        vi.unstubAllGlobals();
        const succeeding = stubFetch(async () => Response.json(action.success, { status: 200 }));
        action.press(container, false);
        await waitFor(() => expect(succeeding).toHaveBeenCalledTimes(1));
        if (action.screen === "05" || action.screen === "06") {
          expect(firstRequestId, `${label} 첫 요청의 요청 id`).not.toBeNull();
          expect(requestIdOf(succeeding.mock.calls[0]?.[1]), `${label} 다시 누른 요청의 요청 id 는 첫 요청과 같다`).toBe(firstRequestId);
        }
        cleanup();
        vi.unstubAllGlobals();
      }
    }
  });
});
