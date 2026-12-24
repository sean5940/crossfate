// @vitest-environment jsdom

/**
 * 동료 목록(`GroupPeerList`)·초대 링크(`GroupInviteLink`)·그룹 없음 안내(`NoGroupNotice`)를 jsdom 에서 그려 본다. (V3 중 이 컴포넌트들의 몫)
 * 요소 이름은 context/TASK-5.md 8.2절·7.2절 표의 이름이다. 구현이 내는 값에서 만들지 않았다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 을 직접 부른다.
 */

import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import type { GroupPeerCard } from "@/server/groups/group-view";

import { GROUP_PAGE_MESSAGES_KO } from "../group-messages";
import { GroupInviteLink } from "../GroupInviteLink";
import { GroupPeerList } from "../GroupPeerList";
import { NoGroupNotice } from "../NoGroupNotice";

afterEach(cleanup);

const INVITE_PATH = "/ko/group/k3v9q2x7/join";

const PEERS: readonly GroupPeerCard[] = [
  { memberNo: 1, seasonName: null, overallScore: 78, year: 2026, yearLine: "서로 일정을 먼저 알려 주면 일이 부드럽게 굴러가요." },
  { memberNo: 3, seasonName: null, overallScore: 64, year: 2026, yearLine: "결정은 빠르게, 마무리는 함께 확인하면 좋아요." },
];

function keyNames(container: HTMLElement, screen: string): string[] {
  const prefix = `ux.fortune_calendar.${screen}.`;
  // 공유 유입 에픽의 Key(ux.epic_20261115_2.)는 07 목록에 없어 빼고 견준다.
  return Array.from(container.querySelectorAll("[data-ux-key]"))
    .filter((el) => !(el.getAttribute("data-ux-key") ?? "").startsWith("ux.epic_20261115_2."))
    .map((el) => (el.getAttribute("data-ux-key") ?? "").replace(prefix, ""));
}

function byKey(container: HTMLElement, screen: string, name: string): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(`[data-ux-key="ux.fortune_calendar.${screen}.${name}"]`));
}

describe("동료 목록", () => {
  it("동료가 둘이면 머리말 아래에 카드가 동료 수만큼 나오고 카드마다 표시·종합 점수·그해 한 줄이 이 순서로 나온다", () => {
    const { container } = render(createElement(GroupPeerList, { peers: PEERS, invitePath: INVITE_PATH, messages: GROUP_PAGE_MESSAGES_KO }));
    expect(keyNames(container, "07")).toEqual([
      "member_list_heading",
      "member_list",
      "member_card", "member_label", "overall_score", "year_line",
      "member_card", "member_label", "overall_score", "year_line",
    ]);
    expect(byKey(container, "07", "member_label").map((el) => el.textContent)).toEqual(["동료 1", "동료 3"]);
    expect(byKey(container, "07", "overall_score").map((el) => el.textContent)).toEqual(["종합 78점", "종합 64점"]);
    expect(byKey(container, "07", "year_line")[0]?.textContent).toBe("2026년: 서로 일정을 먼저 알려 주면 일이 부드럽게 굴러가요.");
  });

  it("별명을 받은 동료만 동료 표시 바로 아래에 별명이 나온다", () => {
    const peers = PEERS.map((peer, index) => (index === 0 ? { ...peer, seasonName: "봄에 온 잔치꾼" } : peer));
    const { container } = render(createElement(GroupPeerList, { peers, invitePath: INVITE_PATH, messages: GROUP_PAGE_MESSAGES_KO }));
    const names = Array.from(container.querySelectorAll("[data-birth-cell=season]"));
    expect(names.map((el) => [el.previousElementSibling?.textContent, el.textContent])).toEqual([["동료 1", "봄에 온 잔치꾼"]]);
  });

  it("동료가 없으면 목록 없이 혼자인 그룹 안내와 그 바로 아래 초대 링크 하나만 나온다", () => {
    const { container } = render(createElement(GroupPeerList, { peers: [], invitePath: INVITE_PATH, messages: GROUP_PAGE_MESSAGES_KO }));
    expect(keyNames(container, "07")).toEqual(["member_list_heading", "solo_notice", "invite_link_label", "invite_link"]);
    expect(byKey(container, "07", "solo_notice")[0]?.textContent).toBe(GROUP_PAGE_MESSAGES_KO.solo);
    expect(byKey(container, "07", "member_list")).toHaveLength(0);
  });
});

describe("초대 링크", () => {
  it("경로를 받으면 이름 바로 뒤에 같은 경로를 글과 href 로 가진 링크 하나가 나온다", () => {
    const { container } = render(createElement(GroupInviteLink, { invitePath: INVITE_PATH, label: GROUP_PAGE_MESSAGES_KO.inviteLinkLabel }));
    expect(keyNames(container, "07")).toEqual(["invite_link_label", "invite_link"]);
    const link = byKey(container, "07", "invite_link")[0];
    expect(link?.textContent).toBe(INVITE_PATH);
    expect(link?.getAttribute("href")).toBe(INVITE_PATH);
    expect(byKey(container, "07", "invite_link_label")[0]?.textContent).toBe("초대 링크");
  });
});

describe("그룹 없음 안내", () => {
  it.each(["06", "07"] as const)("화면 %s 에 그리면 그 화면의 Key 로 같은 문구가 나온다", (screen) => {
    const { container } = render(createElement(NoGroupNotice, { screen, text: GROUP_PAGE_MESSAGES_KO.noGroup }));
    expect(keyNames(container, screen)).toEqual(["no_group_notice"]);
    expect(byKey(container, screen, "no_group_notice")[0]?.textContent).toBe("이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.");
  });
});
