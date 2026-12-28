/**
 * 그룹 화면 문구의 스텁이다 (ADR-0007 6절 `group-messages.ts`). TASK-4 이후 채운다.
 * 스텁의 문구는 모두 빈 문자열이다. 값은 화면 명세 UX-fortune-calendar-05·06·07·09 의 3절 표와 글자 그대로 채운다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";
import { fillTemplate } from "@/lib/fill-template";
import { GROUP_PEER_SEASON_NAMES_OPEN } from "@/lib/group-season-name-switch";
import { formatYearMonthDay, screenYear } from "@/server/fortune-calendar/date-format";
import { formatYearMonthDayKo } from "@/server/fortune-calendar/kst-period";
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
  title: "동료 궁합 보기",
  linksHeading: "내가 든 그룹",
  linkLabel: (createdAt) => `${formatYearMonthDayKo(createdAt)}에 만든 그룹`,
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

/** 그룹 주소·초대 링크 아래 공유·복사 버튼(LinkActions) 문구다. */
export interface LinkActionMessages {
  share: string;
  copy: string;
  copied: string;
  shareTitle: string;
  inviteShareText: string;
  /** 만든 그룹 화면으로 가는 버튼 글. */
  groupOpen: string;
}

export const LINK_ACTION_MESSAGES_KO: LinkActionMessages = {
  share: "공유",
  copy: "링크 복사",
  copied: "복사했어요",
  shareTitle: "교차운세 그룹",
  inviteShareText: "이 링크를 열고 생년월일을 넣으면 우리 그룹에 들어와요.",
  groupOpen: "그룹 화면 열기",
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
  title: "동료 궁합 초대",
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

/**
 * 들어오기 화면(06)에서 `groupExists` 바로 뒤에 붙이는 공개 범위 안내다. Key 는 `06.visibility_notice` 다.
 * 들어오는 사람이 자기 궁합을 누가 어디까지 보는지 알고 들어오게 한다(처리방침 「결과 주소와 공개 범위」와 같은 내용).
 * `JoinMessages` 밖에 따로 두는 까닭은 인수 시험이 `JoinMessages` 의 글자 칸을 화면 명세 06 정본과 통째로 견주기 때문이다.
 */
const JOIN_VISIBILITY_REST =
  "나와의 종합 점수와 올해 궁합 한 줄을 봐요. 자세한 풀이를 산 동료는 나와의 일하는 방식 점수와 풀이, 같이 일하는 요령까지 봐요.";

/** 동료 별명을 보일 때는 그 별명도 알린다. */
export function joinVisibilityNoticeKo(seasonNamesOpen: boolean): string {
  return `들어오면 동료들도 ${seasonNamesOpen ? "태어난 계절과 띠로 지은 내 별명과 " : ""}${JOIN_VISIBILITY_REST}`;
}

export const JOIN_VISIBILITY_NOTICE_KO = joinVisibilityNoticeKo(GROUP_PEER_SEASON_NAMES_OPEN);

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
 * UX-fortune-calendar-07. selfLabel 은 '나 (동료 <N>)', overallScore 는 '종합 <점수>점', yearLine 은 '<YYYY>년: <문장>', axisLine 은 '<축 이름> · <점수>점' 이다.
 * 글자 칸은 UXDR-0007 2절 표대로 채웠다. 나가기·지우기 인수 시험이 맨 앞에서 이 칸을 정본과 견준다. 함수 칸은 TASK-14 가 채웠다.
 */
export const GROUP_PAGE_MESSAGES_KO: GroupPageMessages = {
  title: "우리 동료 그룹",
  selfLabel: (memberNo) => `나 (동료 ${memberNo})`,
  peersHeading: "나와 동료들 궁합",
  memberLabel: (memberNo) => `동료 ${memberNo}`,
  overallScore: (score) => `종합 ${score}점`,
  yearLine: (year, line) => `${year}년: ${line}`,
  solo: "지금 그룹에 동료가 없어요. 아래 초대 링크를 보내 동료를 초대해 보세요.",
  inviteLinkLabel: "초대 링크",
  deepTitle: "동료별 자세한 풀이",
  axisLine: (label, score) => `${label} · ${score}점`,
  tipsTitle: (year) => `${year}년 같이 일하는 요령`,
  tipsIntro: (year) => `${year}년 같이 일하는 요령은 새로 사면 열려요. 일하는 방식 점수와 풀이는 해가 바뀌어도 그대로예요.`,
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
  confirmKeptLeave: "산 자세한 풀이는 나간 때의 동료로 내 결과 페이지에 남아요.",
  confirmKeptDelete: "산 자세한 풀이는 지운 때의 동료로 내 결과 페이지에 남아요.",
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
  title: (year) => `${year}년 동료별 자세한 풀이`,
  groupLine: (createdAt, reason) =>
    `${formatYearMonthDayKo(createdAt)}에 만든 그룹 · ${reason === "deleted" ? "지워진 그룹" : "내가 나온 그룹"}`,
  reasonNotice: (reason) =>
    reason === "deleted"
      ? "그룹은 지워졌지만 산 자세한 풀이는 지운 때의 동료로 여기서 계속 볼 수 있어요. 내 결과가 저장된 이 브라우저에만 보여요."
      : "그룹에서 나왔지만 산 자세한 풀이는 나온 때의 동료로 여기서 계속 볼 수 있어요. 내 결과가 저장된 이 브라우저에만 보여요.",
  memberLabel: (memberNo) => `동료 ${memberNo}`,
  axisLine: (label, score) => `${label} · ${score}점`,
  allLeft: "동료가 모두 떠나 보여 줄 궁합이 없어요.",
};

/*
 * 아래 함수들의 `copy` 는 `fortuneScreens(locale)` 이다. undefined 면 위 한국어 상수를 그대로 돌려준다.
 * 함수 칸이 있는 문구는 서버에서 클라이언트 컴포넌트로 넘기지 못한다. 그래서 `copy` 를 넘기고 클라이언트가 여기서 만든다.
 */

export function groupAreaMessages(copy: FortuneScreens | undefined): GroupAreaMessages {
  if (copy === undefined) return GROUP_AREA_MESSAGES_KO;
  return {
    ...copy.groupArea,
    linkLabel: (createdAt) => fillTemplate(copy.groupArea.linkLabel, { date: formatYearMonthDay(copy.dates, createdAt) }),
  };
}

/** 그룹 미리보기 카드의 제목이자 카드 그림에 그리는 한 줄이다. */
export function groupOgLine(copy: FortuneScreens | undefined): string {
  return copy === undefined ? "친구, 동료와 함께 보는 그룹 운세예요" : copy.ogLine;
}

export function linkActionMessages(copy: FortuneScreens | undefined): LinkActionMessages {
  return copy === undefined ? LINK_ACTION_MESSAGES_KO : copy.links;
}

export function joinMessages(copy: FortuneScreens | undefined): JoinMessages {
  return copy === undefined ? JOIN_MESSAGES_KO : copy.join;
}

export function joinVisibilityNotice(copy: FortuneScreens | undefined): string {
  return copy === undefined ? JOIN_VISIBILITY_NOTICE_KO : copy.join.visibility;
}

export function groupPageMessages(copy: FortuneScreens | undefined): GroupPageMessages {
  if (copy === undefined) return GROUP_PAGE_MESSAGES_KO;
  const page = copy.groupPage;
  return {
    ...page,
    selfLabel: (n) => fillTemplate(page.selfLabel, { n }),
    memberLabel: (n) => fillTemplate(page.memberLabel, { n }),
    overallScore: (score) => fillTemplate(page.overallScore, { score }),
    yearLine: (year, line) => fillTemplate(page.yearLine, { year: screenYear(copy.dates, year), line }),
    axisLine: (label, score) => fillTemplate(page.axisLine, { label, score }),
    tipsTitle: (year) => fillTemplate(page.tipsTitle, { year: screenYear(copy.dates, year) }),
    // 새로 사라는 안내라 결제를 받지 않는 언어에는 없다. 이 글이 놓이는 자리도 그리지 않는다.
    tipsIntro: () => "",
  };
}

export function keptPanelMessages(copy: FortuneScreens | undefined): KeptPanelMessages {
  if (copy === undefined) return KEPT_PANEL_MESSAGES_KO;
  const { kept, groupPage } = copy;
  return {
    title: (year) => fillTemplate(kept.title, { year: screenYear(copy.dates, year) }),
    groupLine: (createdAt, reason) =>
      fillTemplate(kept.groupLine, {
        date: formatYearMonthDay(copy.dates, createdAt),
        state: reason === "deleted" ? kept.stateDeleted : kept.stateLeft,
      }),
    reasonNotice: (reason) => (reason === "deleted" ? kept.noticeDeleted : kept.noticeLeft),
    memberLabel: (n) => fillTemplate(groupPage.memberLabel, { n }),
    axisLine: (label, score) => fillTemplate(groupPage.axisLine, { label, score }),
    allLeft: kept.allLeft,
  };
}
