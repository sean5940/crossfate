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

/** UX-fortune-calendar-07. selfLabel 은 '나: 동료 <N>', overallScore 는 '종합 <점수>점', yearLine 은 '<YYYY>년: <문장>', axisLine 은 '<축 이름> · <점수>점' 이다. */
export const GROUP_PAGE_MESSAGES_KO: GroupPageMessages = {
  title: "",
  selfLabel: () => "",
  peersHeading: "",
  memberLabel: () => "",
  overallScore: () => "",
  yearLine: () => "",
  solo: "",
  inviteLinkLabel: "",
  deepTitle: "",
  axisLine: () => "",
  tipsTitle: () => "",
  tipsIntro: () => "",
  allLeft: "",
  pastHeading: "",
  leaveButton: "",
  deleteButton: "",
  leaving: "",
  deleting: "",
  leaveErrorServer: "",
  leaveErrorOffline: "",
  deleteErrorServer: "",
  deleteErrorOffline: "",
  confirmLeaveTitle: "",
  confirmLeaveMessage: "",
  confirmDeleteTitle: "",
  confirmDeleteMessage: "",
  confirmCreatorNotice: "",
  confirmLastNotice: "",
  confirmKeptLeave: "",
  confirmKeptDelete: "",
  confirmLeaveOk: "",
  confirmDeleteOk: "",
  confirmCancel: "",
  noGroup: "",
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
