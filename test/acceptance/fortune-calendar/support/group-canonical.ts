/**
 * 그룹 화면(05·06·07) 한국어 문구의 정본이다. UXDR-0007 2절 표(화면 명세 6·7·8절 문구)를 옮겼다.
 *
 * 구현의 메시지 상수는 함수 칸(`linkLabel`·`selfLabel` 같은 것)이 섞여 있어 `expectMessagesEqual` 에 그대로 넘길 수 없다.
 * `textOnly` 가 글자 칸만 남기고, 아래 정본 세 개와 견준다. 함수 칸의 결과는 시험이 필요한 자리에서 따로 부른다.
 * 이 에픽이 바꾸는 문구(`peersHeading`·`deepTitle`·`confirmKeptLeave`·`confirmKeptDelete`)는 ADR-0029 2.9 에 따라 `GROUP_PAGE_MESSAGES_KO` 에서 읽는다.
 * 세 화면의 제목(copy-review G9 「동료」 판)도 같은 까닭으로 `GROUP_AREA_MESSAGES_KO`·`JOIN_MESSAGES_KO`·`GROUP_PAGE_MESSAGES_KO` 에서 읽는다.
 * 나머지 칸은 화면 명세 문구 글자라서 구현이 한 글자라도 다르면 시험 맨 앞에서 잡힌다.
 */

import { GROUP_AREA_MESSAGES_KO, GROUP_PAGE_MESSAGES_KO, JOIN_MESSAGES_KO } from "@/components/fortune-calendar/group-messages";

export function textOnly(messages: object): Record<string, string> {
  return Object.fromEntries(Object.entries(messages).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

/** UXDR-0007 2절 표의 그룹 자리(화면 05) 문구. */
export const CANONICAL_GROUP_AREA: Record<string, string> = {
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

/** UXDR-0007 2절 표의 들어오기 화면(화면 06) 문구. */
export const CANONICAL_JOIN: Record<string, string> = {
  title: JOIN_MESSAGES_KO.title,
  groupExists: "동료가 직장 그룹 궁합에 초대했어요. 내 생년월일을 넣고 들어오면 그룹 동료들과 나 사이의 궁합을 볼 수 있어요.",
  deviceNotice: "이미 이 그룹에 들어왔다면 처음 들어온 기기에서 그룹을 열어 주세요. 여기서 다시 들어오면 새 동료로 한 번 더 들어가게 돼요.",
  birthLabel: "생년월일",
  joinButton: "그룹에 들어가기",
  joining: "들어가는 중…",
  errorServer: "그룹에 들어가지 못했어요. 넣은 내용은 그대로 있으니 그룹에 들어가기를 다시 눌러 주세요.",
  errorOffline: "인터넷에 연결되어 있지 않아 그룹에 들어가지 못했어요. 연결을 확인하고 그룹에 들어가기를 다시 눌러 주세요.",
  full: "이 그룹은 10명이 모두 들어와 더 들어갈 수 없어요.",
  noGroup: "이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.",
};

/** UXDR-0007 2절 표의 그룹 페이지(화면 07) 글자 칸. 함수 칸은 뺐다. */
export const CANONICAL_GROUP_PAGE: Record<string, string> = {
  title: GROUP_PAGE_MESSAGES_KO.title,
  peersHeading: GROUP_PAGE_MESSAGES_KO.peersHeading,
  solo: "지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.",
  inviteLinkLabel: "초대 링크",
  deepTitle: GROUP_PAGE_MESSAGES_KO.deepTitle,
  allLeft: "동료가 모두 떠나 보여 줄 궁합이 없어요. 새 동료가 들어오면 여기에 더해져요.",
  pastHeading: "지난해 같이 일하는 요령",
  leaveButton: "그룹에서 나가기",
  deleteButton: "그룹 지우기",
  leaving: "나가는 중…",
  deleting: "지우는 중…",
  leaveErrorServer: "그룹에서 나가지 못했어요. 그룹에서 나가기를 다시 눌러 주세요.",
  leaveErrorOffline: "인터넷에 연결되어 있지 않아 그룹에서 나가지 못했어요. 연결을 확인하고 그룹에서 나가기를 다시 눌러 주세요.",
  deleteErrorServer: "그룹을 지우지 못했어요. 그룹 지우기를 다시 눌러 주세요.",
  deleteErrorOffline: "인터넷에 연결되어 있지 않아 그룹을 지우지 못했어요. 연결을 확인하고 그룹 지우기를 다시 눌러 주세요.",
  confirmLeaveTitle: "그룹에서 나갈까요?",
  confirmLeaveMessage: "나가면 모든 동료의 화면에서 나와의 궁합이 사라져요.",
  confirmDeleteTitle: "그룹을 지울까요?",
  confirmDeleteMessage: "지우면 모든 동료의 화면에서 이 그룹이 사라지고 되돌릴 수 없어요.",
  confirmCreatorNotice: "내가 나가도 그룹은 남은 동료끼리 남고, 그 뒤에는 누구도 그룹을 지울 수 없어요.",
  confirmLastNotice: "지금 그룹에 나 혼자라 내가 나가면 그룹이 지워지고, 이 초대 링크로 더는 누구도 들어올 수 없어요.",
  confirmKeptLeave: GROUP_PAGE_MESSAGES_KO.confirmKeptLeave,
  confirmKeptDelete: GROUP_PAGE_MESSAGES_KO.confirmKeptDelete,
  confirmLeaveOk: "나가기",
  confirmDeleteOk: "지우기",
  confirmCancel: "취소",
  noGroup: "이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.",
};
