/**
 * 그룹 화면 문구의 스텁이다 (ADR-0007 6절 `group-messages.ts`). TASK-4 이후 채운다.
 * 스텁의 문구는 모두 빈 문자열이다. 값은 화면 명세 UX-fortune-calendar-05·06·07·09 의 3절 표와 글자 그대로 채운다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { KeptReason } from "@/server/groups/group-store";

/** UX-fortune-calendar-05. `linkLabel` 은 '<YYYY>년 <M>월 <D>일에 만든 그룹' 이다. */
export interface GroupAreaMessages {
  title: string;
  linksHeading: string;
  linkLabel: (createdAt: Date) => string;
  roleCreator: string;
  roleInvited: string;
  intro: string;
  createButton: string;
  creating: string;
  errorServer: string;
  errorOffline: string;
  created: string;
  groupLinkLabel: string;
  inviteLinkLabel: string;
}

export const GROUP_AREA_MESSAGES_KO: GroupAreaMessages = {
  title: "",
  linksHeading: "",
  linkLabel: () => "",
  roleCreator: "",
  roleInvited: "",
  intro: "",
  createButton: "",
  creating: "",
  errorServer: "",
  errorOffline: "",
  created: "",
  groupLinkLabel: "",
  inviteLinkLabel: "",
};

/** UX-fortune-calendar-06 */
export interface JoinMessages {
  title: string;
  groupExists: string;
  deviceNotice: string;
  birthLabel: string;
  joinButton: string;
  joining: string;
  errorServer: string;
  errorOffline: string;
  full: string;
  noGroup: string;
}

export const JOIN_MESSAGES_KO: JoinMessages = {
  title: "",
  groupExists: "",
  deviceNotice: "",
  birthLabel: "",
  joinButton: "",
  joining: "",
  errorServer: "",
  errorOffline: "",
  full: "",
  noGroup: "",
};

export interface GroupPageMessages {
  title: string;
  selfLabel: (memberNo: number) => string;
  peersHeading: string;
  memberLabel: (memberNo: number) => string;
  overallScore: (score: number) => string;
  yearLine: (year: number, line: string) => string;
  solo: string;
  inviteLinkLabel: string;
  deepTitle: string;
  axisLine: (label: string, score: number) => string;
  tipsTitle: (year: number) => string;
  tipsIntro: (year: number) => string;
  allLeft: string;
  pastHeading: string;
  leaveButton: string;
  deleteButton: string;
  leaving: string;
  deleting: string;
  leaveErrorServer: string;
  leaveErrorOffline: string;
  deleteErrorServer: string;
  deleteErrorOffline: string;
  confirmLeaveTitle: string;
  confirmLeaveMessage: string;
  confirmDeleteTitle: string;
  confirmDeleteMessage: string;
  confirmCreatorNotice: string;
  confirmLastNotice: string;
  confirmKeptLeave: string;
  confirmKeptDelete: string;
  confirmLeaveOk: string;
  confirmDeleteOk: string;
  confirmCancel: string;
  noGroup: string;
}

/**
 * UX-fortune-calendar-07. selfLabel 은 '나: 동료 <N>', overallScore 는 '종합 <점수>점', yearLine 은 '<YYYY>년: <문장>', axisLine 은 '<축 이름> · <점수>점' 이다.
 * 글자 칸은 UXDR-0007 2절 표대로 채웠다. 나가기·지우기 인수 시험이 맨 앞에서 이 칸을 정본과 견준다. 함수 칸은 아직 스텁이다.
 */
export const GROUP_PAGE_MESSAGES_KO: GroupPageMessages = {
  title: "우리 직장 그룹",
  selfLabel: () => "",
  peersHeading: "내 기준 동료 궁합",
  memberLabel: () => "",
  overallScore: () => "",
  yearLine: () => "",
  solo: "지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.",
  inviteLinkLabel: "초대 링크",
  deepTitle: "내 기준 그룹 상세",
  axisLine: () => "",
  tipsTitle: () => "",
  tipsIntro: () => "",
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
  confirmKeptLeave: "산 그룹 상세는 나간 때의 동료로 내 결과 페이지에 남아요.",
  confirmKeptDelete: "산 그룹 상세는 지운 때의 동료로 내 결과 페이지에 남아요.",
  confirmLeaveOk: "나가기",
  confirmDeleteOk: "지우기",
  confirmCancel: "취소",
  noGroup: "이 그룹은 없어요. 지워졌거나 주소가 맞지 않아요.",
};

export interface KeptPanelMessages {
  title: (year: number) => string;
  groupLine: (createdAt: Date, reason: KeptReason) => string;
  reasonNotice: (reason: KeptReason) => string;
  memberLabel: (memberNo: number) => string;
  axisLine: (label: string, score: number) => string;
  allLeft: string;
}

/** UX-fortune-calendar-09. groupLine 은 '<YYYY>년 <M>월 <D>일에 만든 그룹 · 지워진 그룹'(또는 '· 내가 나온 그룹') 이다. */
export const KEPT_PANEL_MESSAGES_KO: KeptPanelMessages = {
  title: () => "",
  groupLine: () => "",
  reasonNotice: () => "",
  memberLabel: () => "",
  axisLine: () => "",
  allLeft: "",
};
