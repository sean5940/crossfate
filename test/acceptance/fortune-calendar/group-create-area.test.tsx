// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 결과 페이지 그룹 자리(화면 05)에서 그룹 만들기가 성공하면 같은 자리에 그룹 주소와 초대 링크가 서는지 jsdom 에서 확인한다.
 * TC-fortune-calendar-028. `fetch` 는 그룹 만들기 시험(integration 쪽) (가) 경우의 성공 응답을 낸다.
 *
 * Key 는 화면 명세 05 의 레지스트리와, 문구는 UXDR-0007 2절 표(화면 명세 6절 문구)와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.05.group_area 부터 uxkey:ux.fortune_calendar.05.invite_link 까지 KEY_PAIRS 에 글자 그대로 적었다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach 로 cleanup 과 전역 되돌리기를 직접 부른다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GroupArea } from "@/components/fortune-calendar/GroupArea";
import { GROUP_AREA_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { GROUP_IDS, React, expectKeysEqualRegistry, expectMessagesEqual, stubFetch } from "./support/shared";
import { keyPairOf, keyedFc, keyedFcAll } from "./support/widget-helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

// 레지스트리 Key. 화면 05 에서 이 시험이 읽는 요소다.
const KEY_PAIRS = [
  keyPairOf("05", "group_area", "uxkey:ux.fortune_calendar.05.group_area"),
  keyPairOf("05", "group_links", "uxkey:ux.fortune_calendar.05.group_links"),
  keyPairOf("05", "create_button", "uxkey:ux.fortune_calendar.05.create_button"),
  keyPairOf("05", "created_notice", "uxkey:ux.fortune_calendar.05.created_notice"),
  keyPairOf("05", "group_link_label", "uxkey:ux.fortune_calendar.05.group_link_label"),
  keyPairOf("05", "group_link", "uxkey:ux.fortune_calendar.05.group_link"),
  keyPairOf("05", "invite_link_label", "uxkey:ux.fortune_calendar.05.invite_link_label"),
  keyPairOf("05", "invite_link", "uxkey:ux.fortune_calendar.05.invite_link"),
];

// UXDR-0007 2절 표(화면 명세 6절)의 한국어 문구다. 함수 칸(linkLabel)은 글자 대조에서 뺀다.
// 제목은 epic-20261104 가 바꾼 글(copy-review G9)이라 ADR-0029 2.9 에 따라 운영 상수에서 읽는다.
const CANONICAL_GROUP_AREA = {
  title: GROUP_AREA_MESSAGES_KO.title,
  linksHeading: "내가 든 그룹",
  roleCreator: "내가 만든 그룹",
  roleInvited: "초대받아 들어간 그룹",
  intro: "그룹을 만들어 초대 링크를 보내면 동료가 자기 생년월일을 직접 넣고 들어와요. 나를 포함해 10명까지 함께할 수 있어요.",
  createButton: "그룹 만들기",
  creating: "만드는 중…",
  errorServer: "그룹을 만들지 못했어요. 그룹 만들기를 다시 눌러 주세요.",
  errorOffline: "인터넷에 연결되어 있지 않아 그룹을 만들지 못했어요. 연결을 확인하고 그룹 만들기를 다시 눌러 주세요.",
  created: "그룹을 만들었어요. 초대 링크를 동료에게 보내 주세요.",
  groupLinkLabel: "그룹 주소",
  inviteLinkLabel: "초대 링크",
};

const CREATED = {
  status: "created",
  groupId: GROUP_IDS.G,
  groupPath: `/ko/group/${GROUP_IDS.G}`,
  invitePath: `/ko/group/${GROUP_IDS.G}/join`,
};

describe("결과 페이지 그룹 자리", () => {
  it("TC-fortune-calendar-028 그룹 만들기가 성공하면 같은 자리에 그룹 주소와 초대 링크가 보인다", async () => {
    // V4 먼저 대조: uxkey: 레지스트리 Key 와 UXDR-0007 2절 그룹 자리 문구
    expectKeysEqualRegistry(KEY_PAIRS);
    const { linkLabel: _linkLabel, ...textMessages } = GROUP_AREA_MESSAGES_KO;
    expectMessagesEqual(textMessages, CANONICAL_GROUP_AREA);

    const fetchSpy = stubFetch(async () => Response.json(CREATED, { status: 200 }));
    const { container } = render(<GroupArea resultId="r-a" locale="ko" links={[]} messages={GROUP_AREA_MESSAGES_KO} />);
    const area = found(keyedFc(container, "05", "group_area"), "group_area");
    fireEvent.click(found(keyedFc<HTMLButtonElement>(area, "05", "create_button"), "create_button"));
    await waitFor(() => expect(keyedFc(area, "05", "created_notice")).not.toBeNull());

    expect(fetchSpy, "fetch 호출 수").toHaveBeenCalledTimes(1);
    const [input, init] = found(fetchSpy.mock.calls[0], "첫 fetch 호출");
    expect(String(input), "요청 주소").toContain("/api/groups");
    expect(init?.method, "요청 방식").toBe("POST");
    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(Object.keys(body).sort(), "요청 본문 칸").toEqual(["locale", "requestId", "resultId"]);
    expect(body.resultId, "본문 resultId").toBe("r-a");
    expect(body.locale, "본문 locale").toBe("ko");
    expect(typeof body.requestId === "string" && body.requestId.length > 0, "본문 requestId 는 비지 않은 글자").toBe(true);

    const notice = found(keyedFc(area, "05", "created_notice"), "created_notice");
    expect(notice.getAttribute("role"), "완료 문구 role").toBe("status");
    expect(notice.textContent, "완료 문구").toBe(CANONICAL_GROUP_AREA.created);
    expect(found(keyedFc(area, "05", "group_link_label"), "group_link_label").textContent, "그룹 주소 이름").toBe("그룹 주소");
    expect(found(keyedFc(area, "05", "group_link"), "group_link").getAttribute("href"), "그룹 주소 href").toBe(CREATED.groupPath);
    expect(found(keyedFc(area, "05", "invite_link_label"), "invite_link_label").textContent, "초대 링크 이름").toBe("초대 링크");
    expect(found(keyedFc(area, "05", "invite_link"), "invite_link").getAttribute("href"), "초대 링크 href").toBe(CREATED.invitePath);
    expect(keyedFcAll(container, "05", "group_links"), "지금 든 그룹 목록은 없다").toHaveLength(0);
  });
});
