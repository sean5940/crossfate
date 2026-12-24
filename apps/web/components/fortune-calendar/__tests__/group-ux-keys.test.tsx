// @vitest-environment jsdom

/**
 * 그룹 화면 컴포넌트가 상태마다 내는 `data-ux-key` 가 전부 화면 명세 05·06·07·09 의 Key 표 안에 있는지 jsdom 에서 렌더해 확인한다. (V3)
 * 대상은 GroupArea·JoinForm·NoGroupNotice·GroupActions(확인 창 포함)·GroupPeerList·GroupInviteLink·GroupDeepArea·GroupTipsArea·KeptDeepPanel 이다.
 * 표는 context/TASK-5.md 6.2절·7.2절·8.2절·10.2절의 요소 이름을 이 파일에 옮겨 둔 것이다. 구현이 내는 값에서 만들지 않았다.
 * 모든 시나리오가 끝난 뒤, 가득 참·그룹 없음·만든 뒤·확인 창처럼 따로 만들어야 나오는 상태에 실제로 닿았는지도 본다.
 * 라우터는 `next/navigation` 대역으로 바꾸고 요청은 전역 fetch 대역이 받는다. 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { RenderResult } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GROUP_PEER_SEASON_NAMES_OPEN } from "@/lib/group-season-name-switch";

import { GroupActions } from "../GroupActions";
import { GroupArea } from "../GroupArea";
import { GroupDeepArea } from "../GroupDeepArea";
import { GroupInviteLink } from "../GroupInviteLink";
import { GroupPeerList } from "../GroupPeerList";
import { GroupTipsArea } from "../GroupTipsArea";
import { JoinForm } from "../JoinForm";
import { KeptDeepPanel } from "../KeptDeepPanel";
import { NoGroupNotice } from "../NoGroupNotice";
import {
  GROUP_AREA_MESSAGES_KO,
  GROUP_PAGE_MESSAGES_KO,
  JOIN_MESSAGES_KO,
  JOIN_VISIBILITY_NOTICE_KO,
  joinVisibilityNoticeKo,
  KEPT_PANEL_MESSAGES_KO,
} from "../group-messages";
import { periodDeepMessagesKo } from "../messages";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }) }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

const TABLES: Record<string, ReadonlySet<string>> = {
  "05": new Set([
    "group_area", "group_title", "group_links", "group_links_heading", "group_link_item", "group_link_role", "group_intro",
    "create_button", "create_progress", "create_error", "created_notice", "group_link_label", "group_link", "invite_link_label", "invite_link",
  ]),
  "06": new Set([
    // visibility_notice 는 처리방침 개정(2026-11-06)과 함께 더한 공개 범위 안내다. 화면 명세 06 표에는 아직 없다.
    "join_area", "join_title", "group_exists_notice", "visibility_notice", "device_notice", "join_form", "birth_input", "join_button", "join_progress",
    "join_error", "full_notice", "no_group_notice",
  ]),
  "07": new Set([
    "group_page", "group_title", "self_label", "member_list_heading", "member_list", "member_card", "member_label", "overall_score", "year_line",
    "solo_notice", "invite_link_label", "invite_link", "deep_area", "deep_title", "paid_notice", "deep_intro", "contents", "contents_item",
    "buy_button", "toc_heading", "toc", "toc_item", "pre_open_notice", "open_notice", "open_button", "open_progress", "open_error",
    "deep_member", "deep_member_label", "axis_score", "axis_reading", "all_left_notice", "tips_area", "tips_title", "tips_intro",
    "tip_member", "tip_member_label", "work_tips", "past_years", "past_years_heading", "past_year_item", "leave_button", "delete_button",
    "action_progress", "action_error", "confirm_dialog", "confirm_title", "confirm_message", "confirm_creator_notice", "confirm_last_notice",
    "confirm_kept_notice", "confirm_ok", "confirm_cancel", "no_group_notice",
  ]),
  "09": new Set([
    "kept_area", "kept_title", "kept_group", "kept_notice", "paid_notice", "toc_heading", "toc", "toc_item", "pre_open_notice", "open_notice",
    "open_button", "open_progress", "open_error", "deep_member", "deep_member_label", "axis_score", "axis_reading", "work_tips", "all_left_notice",
  ]),
};

const PREFIX = "ux.fortune_calendar.";
const EPIC_KEY_PREFIX = "ux.epic_20261115_2.";
const seen = new Set<string>();

/** 렌더 결과의 `data-ux-key` 를 전부 표와 맞춰 본다. 표 밖의 Key 가 있으면 그 목록으로 실패한다. */
function expectKeysInTables(view: RenderResult) {
  // 공유 유입 에픽의 Key 는 05·07 표에 없어 여기서 뺀다. 그 값은 share-ux-key.test.ts 와 인수 시험이 본다.
  const keys = Array.from(view.container.querySelectorAll("[data-ux-key]"))
    .map((el) => el.getAttribute("data-ux-key") ?? "")
    .filter((key) => !key.startsWith(EPIC_KEY_PREFIX));
  const outside = keys.filter((key) => {
    const [screen, name] = key.startsWith(PREFIX) ? key.slice(PREFIX.length).split(".") : [];
    return screen === undefined || name === undefined || TABLES[screen]?.has(name) !== true;
  });
  expect(outside).toEqual([]);
  expect(keys.length).toBeGreaterThan(0);
  for (const key of keys) seen.add(key.slice(PREFIX.length));
}

function keyed(view: RenderResult, screen: string, name: string): HTMLElement | null {
  return view.container.querySelector<HTMLElement>(`[data-ux-key="${PREFIX}${screen}.${name}"]`);
}

function click(view: RenderResult, screen: string, name: string) {
  fireEvent.click(keyed(view, screen, name) as HTMLElement);
}

const never = () => new Promise<Response>(() => undefined);
const AXES = [{ id: "pace" as const, label: "속도", score: 72, reading: "속도 풀이 문장" }];
const TOC = ["축별 점수", "축별 풀이", "같이 일하는 요령"];
const DEEP_MESSAGES = periodDeepMessagesKo("group-deep", "2027", true);

describe("05 그룹 자리", () => {
  const LINKS = [
    { groupId: "g-1", groupPath: "/ko/group/g-1", createdAt: new Date("2027-02-03T03:00:00+09:00"), role: "creator" as const },
    { groupId: "g-2", groupPath: "/ko/group/g-2", createdAt: new Date("2027-03-04T03:00:00+09:00"), role: "invited" as const },
  ];
  const renderArea = (links: typeof LINKS) =>
    render(createElement(GroupArea, { resultId: "r-1", locale: "ko", links, messages: GROUP_AREA_MESSAGES_KO }));

  it("그룹이 있는 첫 화면과 처리 중 화면의 Key 가 모두 표 안에 있다", () => {
    vi.stubGlobal("fetch", vi.fn(never));
    const view = renderArea(LINKS);
    expectKeysInTables(view);
    click(view, "05", "create_button");
    expect(keyed(view, "05", "create_progress")).not.toBeNull();
    expectKeysInTables(view);
  });

  it("서버가 500 으로 답한 화면의 Key 가 모두 표 안에 있다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "error" }, { status: 500 })));
    const view = renderArea([]);
    click(view, "05", "create_button");
    await waitFor(() => expect(keyed(view, "05", "create_error")).not.toBeNull());
    expectKeysInTables(view);
  });

  it("만든 뒤 화면의 Key 가 모두 표 안에 있다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "created", groupPath: "/ko/group/g-9", invitePath: "/ko/group/g-9/join" })));
    const view = renderArea([]);
    click(view, "05", "create_button");
    await waitFor(() => expect(keyed(view, "05", "created_notice")).not.toBeNull());
    expectKeysInTables(view);
  });
});

describe("06 들어오기", () => {
  function submit(view: RenderResult) {
    const input = keyed(view, "06", "birth_input") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "19900517" } });
    fireEvent.submit(keyed(view, "06", "join_form") as HTMLFormElement);
  }
  const renderForm = () => render(createElement(JoinForm, { groupId: "g-1", locale: "ko", messages: JOIN_MESSAGES_KO }));

  it("초대 안내 바로 뒤에 동료가 나와의 궁합을 어디까지 보는지 알리는 문장이 보인다", () => {
    vi.stubGlobal("fetch", vi.fn(never));
    const view = renderForm();
    expect(keyed(view, "06", "visibility_notice")?.textContent).toBe(JOIN_VISIBILITY_NOTICE_KO);
    const keys = [...view.container.querySelectorAll("[data-ux-key]")].map((el) => el.getAttribute("data-ux-key"));
    const at = (element: string) => keys.indexOf(`${PREFIX}06.${element}`);
    expect(at("group_exists_notice") + 1).toBe(at("visibility_notice"));
  });

  it("동료 별명을 켰을 때만 안내가 별명도 알린다", () => {
    expect(joinVisibilityNoticeKo(false)).toBe(
      "들어오면 동료들도 나와의 종합 점수와 올해 궁합 한 줄을 봐요. 자세한 풀이를 산 동료는 나와의 일하는 방식 점수와 풀이, 같이 일하는 요령까지 봐요.",
    );
    expect(joinVisibilityNoticeKo(true)).toContain("들어오면 동료들도 태어난 계절과 띠로 지은 내 별명과 나와의 종합 점수와");
    expect(JOIN_VISIBILITY_NOTICE_KO).toBe(joinVisibilityNoticeKo(GROUP_PEER_SEASON_NAMES_OPEN));
  });

  it("처음 화면과 처리 중 화면의 Key 가 모두 표 안에 있다", () => {
    vi.stubGlobal("fetch", vi.fn(never));
    const view = renderForm();
    expectKeysInTables(view);
    submit(view);
    expect(keyed(view, "06", "join_progress")).not.toBeNull();
    expectKeysInTables(view);
  });

  it("서버가 500 으로 답한 화면의 Key 가 모두 표 안에 있다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "error" }, { status: 500 })));
    const view = renderForm();
    submit(view);
    await waitFor(() => expect(keyed(view, "06", "join_error")).not.toBeNull());
    expectKeysInTables(view);
  });

  it("그룹이 가득 찼다는 응답을 받은 화면의 Key 가 모두 표 안에 있다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "full" }, { status: 409 })));
    const view = renderForm();
    submit(view);
    await waitFor(() => expect(keyed(view, "06", "full_notice")).not.toBeNull());
    expectKeysInTables(view);
  });

  it("그룹이 없다는 응답을 받은 화면의 Key 가 모두 표 안에 있다", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "no_group" }, { status: 404 })));
    const view = renderForm();
    submit(view);
    await waitFor(() => expect(keyed(view, "06", "no_group_notice")).not.toBeNull());
    expectKeysInTables(view);
  });
});

describe("07 그룹 페이지의 조각", () => {
  it("그룹 없음 안내는 06 과 07 모두 자기 화면의 표 안 Key 를 낸다", () => {
    expectKeysInTables(render(createElement(NoGroupNotice, { screen: "06", text: JOIN_MESSAGES_KO.noGroup })));
    cleanup();
    expectKeysInTables(render(createElement(NoGroupNotice, { screen: "07", text: GROUP_PAGE_MESSAGES_KO.noGroup })));
  });

  it("동료 목록은 동료가 있을 때와 혼자일 때 모두 표 안 Key 만 낸다", () => {
    const peers = [{ memberNo: 1, seasonName: null, overallScore: 78, year: 2026, yearLine: "한 줄" }];
    expectKeysInTables(render(createElement(GroupPeerList, { peers, invitePath: "/ko/group/g-1/join", messages: GROUP_PAGE_MESSAGES_KO })));
    cleanup();
    expectKeysInTables(render(createElement(GroupPeerList, { peers: [], invitePath: "/ko/group/g-1/join", messages: GROUP_PAGE_MESSAGES_KO })));
    cleanup();
    expectKeysInTables(render(createElement(GroupInviteLink, { invitePath: "/ko/group/g-1/join", label: "초대 링크" })));
  });

  it("상세 자리는 사지 않음·열기 전·축 부분 열림·모두 떠남 모두 표 안 Key 만 낸다", () => {
    const views = [
      { kind: "not_bought", year: 2027, contents: TOC },
      { kind: "pre_open", year: 2027, toc: TOC },
      { kind: "axes_open", axes: [{ memberNo: 1, axes: AXES }], current: { kind: "not_bought", year: 2028 } },
      { kind: "axes_open", axes: [{ memberNo: 1, axes: AXES }], current: { kind: "opened", year: 2027, tips: [{ memberNo: 1, workTip: "요령" }] } },
      { kind: "axes_open", axes: [{ memberNo: 1, axes: AXES }], current: { kind: "pre_open", year: 2027, toc: ["같이 일하는 요령"] } },
      { kind: "all_left" },
    ] as const;
    for (const view of views) {
      expectKeysInTables(
        render(
          createElement(GroupDeepArea, {
            groupId: "g-1", viewerResultId: "r-1", view, messages: GROUP_PAGE_MESSAGES_KO, deepMessages: DEEP_MESSAGES, buyHref: "/ko/group/g-1/buy", showPaidNotice: true,
          }),
        ),
      );
      cleanup();
    }
  });

  it("고른 지난해 요령 자리는 네 상태 모두 표 안 Key 만 낸다", () => {
    const views = [
      { kind: "not_bought", year: 2026 },
      { kind: "pre_open", year: 2026, toc: ["같이 일하는 요령"] },
      { kind: "opened", year: 2026, tips: [{ memberNo: 2, workTip: "요령" }] },
      { kind: "all_left" },
    ] as const;
    for (const view of views) {
      expectKeysInTables(
        render(
          createElement(GroupTipsArea, {
            groupId: "g-1", viewerResultId: "r-1", year: 2026, view, axesOpen: true, messages: GROUP_PAGE_MESSAGES_KO, deepMessages: DEEP_MESSAGES, showPaidNotice: true, buyHref: "/buy",
          }),
        ),
      );
      cleanup();
    }
  });
});

describe("07 나가기·지우기와 확인 창", () => {
  const renderActions = (flags: { isCreatorMember: boolean; isLastMember: boolean; viewerHasKeepablePurchase: boolean }) =>
    render(createElement(GroupActions, { groupId: "g-1", ...flags, messages: GROUP_PAGE_MESSAGES_KO }));

  it("만든 사람이 남는 상세가 있는 그룹에서 나가기를 누른 확인 창의 Key 가 모두 표 안에 있다", () => {
    const view = renderActions({ isCreatorMember: true, isLastMember: false, viewerHasKeepablePurchase: true });
    expectKeysInTables(view);
    click(view, "07", "leave_button");
    expect(keyed(view, "07", "confirm_creator_notice")).not.toBeNull();
    expect(keyed(view, "07", "confirm_kept_notice")).not.toBeNull();
    expectKeysInTables(view);
  });

  it("혼자 남은 멤버가 나가기를 누른 마지막 멤버 확인 창의 Key 가 모두 표 안에 있다", () => {
    const view = renderActions({ isCreatorMember: false, isLastMember: true, viewerHasKeepablePurchase: false });
    click(view, "07", "leave_button");
    expect(keyed(view, "07", "confirm_last_notice")).not.toBeNull();
    expectKeysInTables(view);
  });

  it("지우기 확인 창에서 확인한 뒤 처리 중 화면과 서버 오류 화면의 Key 가 모두 표 안에 있다", async () => {
    vi.stubGlobal("fetch", vi.fn(never));
    const pending = renderActions({ isCreatorMember: true, isLastMember: false, viewerHasKeepablePurchase: false });
    click(pending, "07", "delete_button");
    expectKeysInTables(pending);
    click(pending, "07", "confirm_ok");
    expect(keyed(pending, "07", "action_progress")).not.toBeNull();
    expectKeysInTables(pending);
    cleanup();

    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ status: "error" }, { status: 500 })));
    const failed = renderActions({ isCreatorMember: true, isLastMember: false, viewerHasKeepablePurchase: false });
    click(failed, "07", "leave_button");
    click(failed, "07", "confirm_ok");
    await waitFor(() => expect(keyed(failed, "07", "action_error")).not.toBeNull());
    expectKeysInTables(failed);
  });
});

describe("09 남은 판", () => {
  it("열기 전·연 판·모두 떠남과 결제 복귀 요청 모두 표 안 Key 만 낸다", () => {
    const base = { purchaseId: "p-1", groupId: "g-1", groupCreatedAt: new Date("2027-02-03T03:00:00+09:00"), year: 2027 };
    const panels = [
      { ...base, reason: "deleted", state: { kind: "pre_open", toc: TOC } },
      { ...base, reason: "left", state: { kind: "opened", members: [{ memberNo: 1, axes: AXES, workTip: "요령" }] } },
      { ...base, reason: "left", state: { kind: "all_left" } },
    ] as const;
    for (const panel of panels) {
      expectKeysInTables(
        render(createElement(KeptDeepPanel, { resultId: "r-1", panel, messages: KEPT_PANEL_MESSAGES_KO, deepMessages: DEEP_MESSAGES, showPaidNotice: true })),
      );
      cleanup();
    }
  });
});

describe("messages 를 넘기지 않은 렌더", () => {
  it("그룹 자리를 messages 없이 그리면 제목·소개·버튼·링크 라벨·역할이 한국어 상수의 문구다", () => {
    const createdAt = new Date("2027-02-03T03:00:00+09:00");
    const view = render(
      createElement(GroupArea, {
        resultId: "r-1", locale: "ko", links: [{ groupId: "g-1", groupPath: "/ko/group/g-1", createdAt, role: "creator" }],
      }),
    );
    expect(keyed(view, "05", "group_title")?.textContent).toBe(GROUP_AREA_MESSAGES_KO.title);
    expect(keyed(view, "05", "group_intro")?.textContent).toBe(GROUP_AREA_MESSAGES_KO.intro);
    expect(keyed(view, "05", "create_button")?.textContent).toBe(GROUP_AREA_MESSAGES_KO.createButton);
    expect(keyed(view, "05", "group_link_item")?.textContent).toBe(GROUP_AREA_MESSAGES_KO.linkLabel(createdAt));
    expect(keyed(view, "05", "group_link_role")?.textContent).toBe(GROUP_AREA_MESSAGES_KO.roleCreator);
  });

  it("남은 판을 messages 없이 그리면 제목·그룹 줄·까닭 문장·모두 떠남 문구가 한국어 상수의 문구다", () => {
    const groupCreatedAt = new Date("2027-02-03T03:00:00+09:00");
    const panel = { purchaseId: "p-1", groupId: "g-1", groupCreatedAt, year: 2027, reason: "left", state: { kind: "all_left" } } as const;
    const view = render(createElement(KeptDeepPanel, { resultId: "r-1", panel, deepMessages: DEEP_MESSAGES }));
    expect(keyed(view, "09", "kept_title")?.textContent).toBe(KEPT_PANEL_MESSAGES_KO.title(2027));
    expect(keyed(view, "09", "kept_group")?.textContent).toBe(KEPT_PANEL_MESSAGES_KO.groupLine(groupCreatedAt, "left"));
    expect(keyed(view, "09", "kept_notice")?.textContent).toBe(KEPT_PANEL_MESSAGES_KO.reasonNotice("left"));
    expect(keyed(view, "09", "all_left_notice")?.textContent).toBe(KEPT_PANEL_MESSAGES_KO.allLeft);
  });
});

describe("상태 도달 확인", () => {
  it("가득 참·그룹 없음·만든 뒤·확인 창·마지막 멤버·남은 판처럼 따로 만들어야 나오는 상태에 실제로 닿았다", () => {
    const reached = [
      "05.created_notice", "05.group_link_role", "05.create_error", "06.full_notice", "06.no_group_notice", "06.join_error", "07.no_group_notice",
      "07.confirm_dialog", "07.confirm_creator_notice", "07.confirm_last_notice", "07.confirm_kept_notice", "07.action_progress", "07.action_error",
      "07.solo_notice", "07.deep_member", "07.tips_intro", "07.work_tips", "07.all_left_notice", "09.kept_group", "09.deep_member", "09.all_left_notice",
    ];
    expect(reached.filter((key) => !seen.has(key))).toEqual([]);
  });
});
