// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 그룹 나가기와 그룹 지우기는 확인 창에서 확인을 눌러야 요청이 나가고 확인 창이 결과를 사실대로 적는지 jsdom 에서 확인한다.
 * TC-fortune-calendar-073. 멤버 A(만든 사람)·B·C 그룹 G 의 메모리 저장소 위에서 돈다.
 * fetch 대역은 받은 요청을 그 브라우저의 Cookie 헤더와 함께 실제 route handler 의 POST 에 넘기고 요청 수를 센다.
 *
 * Key 는 화면 명세 07 의 레지스트리와 먼저 맞춰 보고 문구는 UXDR-0007 2절 표(화면 명세 8절 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.07.confirm_dialog 부터 uxkey:ux.fortune_calendar.07.confirm_cancel 까지 KEY_PAIRS 에 글자 그대로 적었다.
 * 서버 모듈 대체(시각·단계·사람·구매·그룹 저장소)는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 * 라우터 훅은 빈 대역으로 바꾼다. 성공 뒤 이동은 이 시험이 보지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역·세션 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { GroupActions } from "@/components/fortune-calendar/GroupActions";
import { GROUP_PAGE_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";
import { createMemoryGroupStore } from "@/server/groups/memory-group-store";
import type { MemoryGroupStore } from "@/server/groups/memory-group-store";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import {
  GROUP_CREATED_AT,
  GROUP_IDS,
  GROUP_PEER_NO,
  React,
  expectKeysEqualRegistry,
  expectMessagesEqual,
  groupPersonSource,
  kstAt,
  stubFetch,
} from "./support/shared";
import { CANONICAL_GROUP_PAGE, textOnly } from "./support/group-canonical";
import { follows, keyPairOf, keyedFc, ownedCookie } from "./support/widget-helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, back: () => undefined, forward: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).nextHeadersFortuneModule);

// route handler 는 fetch 대역 안에서 처음 import 되면 단독 실행에서도 400ms 가까이 걸리고,
// 전체 실행 부하에서는 waitFor 기본 1초를 넘겨 "멤버 수 3" 으로 거짓 실패한다. 미리 불러 둔다.
beforeAll(async () => {
  await import("@/app/api/groups/[id]/leave/route");
  await import("@/app/api/groups/[id]/delete/route");
}, 60_000);

afterEach(cleanup);
afterEach(async () => {
  vi.unstubAllGlobals();
  (await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks")).resetFortuneCalendar();
});

const G = GROUP_IDS.G;

/** 멤버 A·B·C 가 든 그룹 G 를 시험마다 새로 만든다. */
function seedStore(): MemoryGroupStore {
  return createMemoryGroupStore({
    groups: [{ id: G, creatorResultId: "r-a", createdAt: GROUP_CREATED_AT, nextMemberNo: 4 }],
    members: (["A", "B", "C"] as const).map((key) => ({ groupId: G, resultId: `r-${key.toLowerCase()}`, memberNo: GROUP_PEER_NO[key], joinedAt: GROUP_CREATED_AT })),
  });
}

let store = seedStore();

beforeEach(async () => {
  store = seedStore();
  const mocks = await import("../../../integration_test/acceptance/fortune-calendar/support/module-mocks");
  mocks.useNow(kstAt("2027-03-01", "10:00:00"));
  mocks.useReleased(["week", "year", "group"]);
  mocks.usePurchases(createMemoryPurchaseStore([]));
  mocks.useGroups(store);
  mocks.usePersons(groupPersonSource());
});

// 레지스트리 Key. 화면 07 의 나가기·지우기 버튼과 확인 창 요소다.
const KEY_PAIRS = [
  keyPairOf("07", "leave_button", "uxkey:ux.fortune_calendar.07.leave_button"),
  keyPairOf("07", "delete_button", "uxkey:ux.fortune_calendar.07.delete_button"),
  keyPairOf("07", "action_progress", "uxkey:ux.fortune_calendar.07.action_progress"),
  keyPairOf("07", "confirm_dialog", "uxkey:ux.fortune_calendar.07.confirm_dialog"),
  keyPairOf("07", "confirm_title", "uxkey:ux.fortune_calendar.07.confirm_title"),
  keyPairOf("07", "confirm_message", "uxkey:ux.fortune_calendar.07.confirm_message"),
  keyPairOf("07", "confirm_creator_notice", "uxkey:ux.fortune_calendar.07.confirm_creator_notice"),
  keyPairOf("07", "confirm_last_notice", "uxkey:ux.fortune_calendar.07.confirm_last_notice"),
  keyPairOf("07", "confirm_kept_notice", "uxkey:ux.fortune_calendar.07.confirm_kept_notice"),
  keyPairOf("07", "confirm_ok", "uxkey:ux.fortune_calendar.07.confirm_ok"),
  keyPairOf("07", "confirm_cancel", "uxkey:ux.fortune_calendar.07.confirm_cancel"),
];

/** 요청을 그 브라우저의 Cookie 헤더와 함께 실제 route handler 에 넘기는 fetch 대역이다. */
function routeFetch(cookie: string | undefined) {
  return stubFetch(async (input, init) => {
    const url = new URL(String(input), "http://localhost");
    const match = /^\/api\/groups\/([^/]+)\/(leave|delete)$/.exec(url.pathname);
    if (match === null) return new Response("not found", { status: 404 });
    const request = new Request(url, { ...init, headers: cookie === undefined ? {} : { cookie } });
    const params = { params: Promise.resolve({ id: match[1] as string }) };
    const route = match[2] === "leave" ? await import("@/app/api/groups/[id]/leave/route") : await import("@/app/api/groups/[id]/delete/route");
    return route.POST(request, params);
  });
}

interface View {
  isCreatorMember: boolean;
  isLastMember: boolean;
  viewerHasKeepablePurchase: boolean;
}

function showActions(view: View) {
  return render(<GroupActions groupId={G} {...view} messages={GROUP_PAGE_MESSAGES_KO} />);
}

function buttonOf(container: HTMLElement, key: string): HTMLButtonElement {
  return found(keyedFc<HTMLButtonElement>(container, "07", key), key);
}

/** 버튼을 눌러 확인 창을 열고 창 요소를 돌려준다. */
function openDialog(container: HTMLElement, button: "leave_button" | "delete_button"): HTMLElement {
  fireEvent.click(buttonOf(container, button));
  return found(keyedFc(container, "07", "confirm_dialog"), "confirm_dialog");
}

function closed(container: HTMLElement): boolean {
  return keyedFc(container, "07", "confirm_dialog") === null;
}

interface DialogFacts {
  title: string;
  message: string;
  creatorNotice: string | null;
  keptNotice: string | null;
}

function expectDialog(container: HTMLElement, dialog: HTMLElement, facts: DialogFacts, who: string): void {
  const title = found(keyedFc(container, "07", "confirm_title"), `${who} confirm_title`);
  const cancel = buttonOf(container, "confirm_cancel");
  const ok = buttonOf(container, "confirm_ok");
  expect(dialog.getAttribute("role"), `${who} 창 role`).toBe("dialog");
  expect(dialog.getAttribute("aria-modal"), `${who} 창 aria-modal`).toBe("true");
  expect(document.activeElement, `${who} 초점`).toBe(title);
  expect(title.textContent, `${who} 창 제목`).toBe(facts.title);
  expect(found(keyedFc(container, "07", "confirm_message"), `${who} confirm_message`).textContent, `${who} 창 문장`).toBe(facts.message);
  expect(follows(cancel, ok), `${who} 취소 버튼이 확인 버튼보다 앞`).toBe(true);
  expect(keyedFc(container, "07", "confirm_creator_notice")?.textContent ?? null, `${who} 만든 사람 문장`).toBe(facts.creatorNotice);
  expect(keyedFc(container, "07", "confirm_kept_notice")?.textContent ?? null, `${who} 남는 상세 문장`).toBe(facts.keptNotice);
  expect(keyedFc(container, "07", "confirm_last_notice"), `${who} 마지막 멤버 문장은 이 창에 없다`).toBeNull();
  expect(keyedFc(container, "07", "action_progress"), `${who} 확인 전 처리 중 표시`).toBeNull();
}

const LEAVE_PLAIN: DialogFacts = {
  title: CANONICAL_GROUP_PAGE.confirmLeaveTitle as string,
  message: CANONICAL_GROUP_PAGE.confirmLeaveMessage as string,
  creatorNotice: null,
  keptNotice: null,
};

describe("나가기와 그룹 지우기 확인 창", () => {
  it("TC-fortune-calendar-073 나가기와 그룹 지우기는 확인을 눌러야 요청이 나가고 확인 창이 결과를 사실대로 적는다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0007 2절 그룹 페이지 문구
    expectKeysEqualRegistry(KEY_PAIRS);
    expectMessagesEqual(textOnly(GROUP_PAGE_MESSAGES_KO), CANONICAL_GROUP_PAGE);

    // B 화면: 취소와 Esc 는 요청 없이 닫히고 확인은 요청 한 번으로 멤버 수를 줄인다
    const bFetch = routeFetch(ownedCookie(["r-b"]));
    const b = showActions({ isCreatorMember: false, isLastMember: false, viewerHasKeepablePurchase: false });
    const bLeave = buttonOf(b.container, "leave_button");
    expectDialog(b.container, openDialog(b.container, "leave_button"), LEAVE_PLAIN, "B 나가기");

    fireEvent.click(buttonOf(b.container, "confirm_cancel"));
    expect(closed(b.container), "B 취소 뒤 창").toBe(true);
    expect(bFetch, "B 취소 뒤 요청 수").toHaveBeenCalledTimes(0);
    expect(await store.countMembers(G), "B 취소 뒤 멤버 수").toBe(3);
    expect(document.activeElement, "B 취소 뒤 초점").toBe(bLeave);

    fireEvent.keyDown(openDialog(b.container, "leave_button"), { key: "Escape", code: "Escape" });
    expect(closed(b.container), "B Esc 뒤 창").toBe(true);
    expect(bFetch, "B Esc 뒤 요청 수").toHaveBeenCalledTimes(0);
    expect(await store.countMembers(G), "B Esc 뒤 멤버 수").toBe(3);
    expect(document.activeElement, "B Esc 뒤 초점").toBe(bLeave);

    openDialog(b.container, "leave_button");
    fireEvent.click(buttonOf(b.container, "confirm_ok"));
    expect(keyedFc(b.container, "07", "action_progress"), "B 확인을 누른 직후 처리 중 표시").not.toBeNull();
    await waitFor(() => expect(bFetch).toHaveBeenCalledTimes(1));
    await waitFor(async () => expect(await store.countMembers(G)).toBe(2));
    cleanup();

    // A 화면의 나가기 창: 만든 사람 문장과 남는 상세 문장이 보인다. 창 문장만 보고 닫는다
    const aFetch = routeFetch(ownedCookie(["r-a"]));
    const a = showActions({ isCreatorMember: true, isLastMember: false, viewerHasKeepablePurchase: true });
    expectDialog(
      a.container,
      openDialog(a.container, "leave_button"),
      { ...LEAVE_PLAIN, creatorNotice: CANONICAL_GROUP_PAGE.confirmCreatorNotice as string, keptNotice: CANONICAL_GROUP_PAGE.confirmKeptLeave as string },
      "A 나가기",
    );
    fireEvent.click(buttonOf(a.container, "confirm_cancel"));
    expect(aFetch, "A 나가기 창을 닫은 뒤 요청 수").toHaveBeenCalledTimes(0);
    cleanup();

    // A 화면의 지우기: 취소는 요청 없이 그룹이 그대로이고 확인은 요청 한 번으로 그룹이 사라진다
    const deleteFetch = routeFetch(ownedCookie(["r-a"]));
    const deleting = showActions({ isCreatorMember: true, isLastMember: false, viewerHasKeepablePurchase: true });
    const deleteFacts: DialogFacts = {
      title: CANONICAL_GROUP_PAGE.confirmDeleteTitle as string,
      message: CANONICAL_GROUP_PAGE.confirmDeleteMessage as string,
      creatorNotice: null,
      keptNotice: CANONICAL_GROUP_PAGE.confirmKeptDelete as string,
    };
    expectDialog(deleting.container, openDialog(deleting.container, "delete_button"), deleteFacts, "A 지우기");
    fireEvent.click(buttonOf(deleting.container, "confirm_cancel"));
    expect(deleteFetch, "지우기 취소 뒤 요청 수").toHaveBeenCalledTimes(0);
    expect(await store.findGroup(G), "지우기 취소 뒤 그룹 행").not.toBeNull();

    openDialog(deleting.container, "delete_button");
    fireEvent.click(buttonOf(deleting.container, "confirm_ok"));
    await waitFor(() => expect(deleteFetch).toHaveBeenCalledTimes(1));
    await waitFor(async () => expect(await store.findGroup(G)).toBeNull());
  });
});
