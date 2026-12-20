// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 혼자 남은 멤버의 나가기 확인 창이 그룹이 지워진다는 문장을 보이고 확인을 눌러야 요청이 나가는지 jsdom 에서 확인한다.
 * TC-fortune-calendar-087. (가)는 A 혼자인 그룹의 A 화면이고 (나)는 만든 사람이 나가 C 혼자 남은 그룹의 C 화면이다.
 * fetch 대역은 받은 요청을 세고 200 `{ status: 'left', groupDeleted: true }` 를 낸다.
 *
 * Key 는 화면 명세 07 의 레지스트리와 먼저 맞춰 보고 문구는 UXDR-0007 2절 표(화면 명세 8절 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.07.confirm_last_notice 가 이 시험의 중심 요소다.
 * 라우터 훅은 빈 대역으로 바꾼다. 성공 뒤 이동은 이 시험이 보지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GroupActions } from "@/components/fortune-calendar/GroupActions";
import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { GROUP_IDS, React, expectKeysEqualRegistry, expectMessagesEqual, stubFetch } from "./support/shared";
import { CANONICAL_GROUP_PAGE, textOnly } from "./support/group-canonical";
import { follows, keyPairOf, keyedFc } from "./support/widget-helpers";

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

// 레지스트리 Key. 화면 07 의 나가기·지우기 버튼과 확인 창 요소다.
const KEY_PAIRS = [
  keyPairOf("07", "leave_button", "uxkey:ux.fortune_calendar.07.leave_button"),
  keyPairOf("07", "delete_button", "uxkey:ux.fortune_calendar.07.delete_button"),
  keyPairOf("07", "confirm_dialog", "uxkey:ux.fortune_calendar.07.confirm_dialog"),
  keyPairOf("07", "confirm_title", "uxkey:ux.fortune_calendar.07.confirm_title"),
  keyPairOf("07", "confirm_message", "uxkey:ux.fortune_calendar.07.confirm_message"),
  keyPairOf("07", "confirm_creator_notice", "uxkey:ux.fortune_calendar.07.confirm_creator_notice"),
  keyPairOf("07", "confirm_last_notice", "uxkey:ux.fortune_calendar.07.confirm_last_notice"),
  keyPairOf("07", "confirm_kept_notice", "uxkey:ux.fortune_calendar.07.confirm_kept_notice"),
  keyPairOf("07", "confirm_ok", "uxkey:ux.fortune_calendar.07.confirm_ok"),
  keyPairOf("07", "confirm_cancel", "uxkey:ux.fortune_calendar.07.confirm_cancel"),
];

const G = GROUP_IDS.G;
const LAST_NOTICE = "지금 그룹에 나 혼자라 내가 나가면 그룹이 지워지고, 이 초대 링크로 더는 누구도 들어올 수 없어요.";

function showLast(view: { isCreatorMember: boolean; viewerHasKeepablePurchase: boolean }) {
  return render(<GroupActions groupId={G} isLastMember {...view} messages={GROUP_PAGE_MESSAGES_KO} />);
}

function buttonOf(container: HTMLElement, key: string): HTMLButtonElement {
  return found(keyedFc<HTMLButtonElement>(container, "07", key), key);
}

/** 나가기 확인 창을 열고 창 요소가 문서 순서와 문장을 지키는지 본다. */
function expectLastLeaveDialog(container: HTMLElement, who: string, keptNotice: string | null): void {
  fireEvent.click(buttonOf(container, "leave_button"));
  const dialog = found(keyedFc(container, "07", "confirm_dialog"), `${who} confirm_dialog`);
  const title = found(keyedFc(container, "07", "confirm_title"), `${who} confirm_title`);
  const last = found(keyedFc(container, "07", "confirm_last_notice"), `${who} confirm_last_notice`);
  expect(dialog.getAttribute("role"), `${who} 창 role`).toBe("dialog");
  expect(dialog.getAttribute("aria-modal"), `${who} 창 aria-modal`).toBe("true");
  expect(title.textContent, `${who} 창 제목`).toBe(CANONICAL_GROUP_PAGE.confirmLeaveTitle);
  expect(follows(title, last), `${who} 마지막 멤버 문장은 제목 다음`).toBe(true);
  expect(last.textContent, `${who} 마지막 멤버 문장`).toBe(LAST_NOTICE);
  expect(keyedFc(container, "07", "confirm_message"), `${who} 일반 나가기 문장은 없다`).toBeNull();
  expect(keyedFc(container, "07", "confirm_creator_notice"), `${who} 만든 사람 문장은 없다`).toBeNull();
  expect(keyedFc(container, "07", "confirm_kept_notice")?.textContent ?? null, `${who} 남는 상세 문장`).toBe(keptNotice);
  expect(follows(buttonOf(container, "confirm_cancel"), buttonOf(container, "confirm_ok")), `${who} 취소 버튼이 확인 버튼보다 앞`).toBe(true);
}

describe("마지막 멤버의 나가기 확인 창", () => {
  it("TC-fortune-calendar-087 혼자 남은 멤버의 나가기 확인 창은 그룹이 지워진다는 문장을 보이고 확인을 눌러야 요청이 나간다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0007 2절 그룹 페이지 문구. 마지막 멤버 문장은 화면 명세 8절 표가 정본이다
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);
    expect(GROUP_PAGE_MESSAGES_KO.confirmLastNotice, "마지막 멤버 문장").toBe(LAST_NOTICE);

    // (가) A 혼자인 그룹의 A 화면: 취소는 요청이 없고 초점이 나가기 버튼으로 돌아온다
    const left = stubFetch(async () => Response.json({ status: "left", groupDeleted: true }, { status: 200 }));
    const alone = showLast({ isCreatorMember: true, viewerHasKeepablePurchase: false });
    expectLastLeaveDialog(alone.container, "(가)", null);
    fireEvent.click(buttonOf(alone.container, "confirm_cancel"));
    expect(left, "(가) 취소 뒤 요청 수").toHaveBeenCalledTimes(0);
    expect(document.activeElement, "(가) 취소 뒤 초점").toBe(buttonOf(alone.container, "leave_button"));

    // (가) 확인을 누르면 leave 요청이 POST 로 한 번 나간다
    fireEvent.click(buttonOf(alone.container, "leave_button"));
    fireEvent.click(buttonOf(alone.container, "confirm_ok"));
    await waitFor(() => expect(left).toHaveBeenCalledTimes(1));
    const [input, init] = found(left.mock.calls[0], "(가) 첫 fetch 호출");
    expect(String(input), "(가) 요청 주소").toContain(`/api/groups/${G}/leave`);
    expect(init?.method, "(가) 요청 방식").toBe("POST");
    cleanup();

    // (가) 지우기 창에는 일반 지우기 문장이 있고 마지막 멤버 문장은 없다. 취소하면 요청이 없다
    const deleting = showLast({ isCreatorMember: true, viewerHasKeepablePurchase: false });
    fireEvent.click(buttonOf(deleting.container, "delete_button"));
    expect(found(keyedFc(deleting.container, "07", "confirm_message"), "지우기 창 confirm_message").textContent, "(가) 지우기 창 문장").toBe(CANONICAL_GROUP_PAGE.confirmDeleteMessage);
    expect(keyedFc(deleting.container, "07", "confirm_last_notice"), "(가) 지우기 창의 마지막 멤버 문장").toBeNull();
    fireEvent.click(buttonOf(deleting.container, "confirm_cancel"));
    expect(left, "(가) 지우기 취소 뒤 누적 요청 수").toHaveBeenCalledTimes(1);
    cleanup();

    // (나) 만든 사람이 나가 C 혼자 남은 그룹의 C 화면: 남는 상세 문장이 더 있고 지우기 버튼은 없다
    const peer = showLast({ isCreatorMember: false, viewerHasKeepablePurchase: true });
    expectLastLeaveDialog(peer.container, "(나)", CANONICAL_GROUP_PAGE.confirmKeptLeave as string);
    fireEvent.click(buttonOf(peer.container, "confirm_ok"));
    await waitFor(() => expect(left).toHaveBeenCalledTimes(2));
    expect(keyedFc(peer.container, "07", "delete_button"), "(나) 지우기 버튼").toBeNull();
  });
});
