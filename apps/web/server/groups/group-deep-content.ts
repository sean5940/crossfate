/**
 * 그룹 상세 본문 조립의 스텁이다 (ADR-0007 6절 `group-deep-content.ts`). TASK-9 가 채운다.
 * `groupWorkTip` 의 그해 문장은 ADR-0005 `workTipYearLine` 을 쓴다.
 *
 * Source 배치 확인(impl 문서 N절 행 2): 소축 값은 체계 점수 평균(-2~+2 실수)이라 0~100 으로 옮기는 식이 정해져야 축 값이 선다.
 */

import { fortuneLines } from "@/server/fortune-calendar/lines";
import { getPersonSource } from "@/server/fortune-calendar/person-source";
import type { FortunePerson, PersonSource, SubAxisValues } from "@/server/fortune-calendar/person-source";

import { workTipOfIndex, workTipYearLine } from "@/server/fortune-calendar/year-content";
import { WORK_TIP_LINES } from "@/server/fortune-calendar/year-dictionary";

import { getGroupStore } from "./group-store";
import type { GroupStore } from "./group-store";
import { workAxisScores } from "./work-axes";
import type { WorkAxisId } from "./work-axes";

export const GROUP_DEEP_SECTION_TITLES = ["일하는 방식 점수", "일하는 방식 풀이", "같이 일하는 요령"] as const;

export const GROUP_TIPS_ONLY_TOC = ["같이 일하는 요령"] as const;

/**
 * 축별 풀이 사전이다. 축마다 아홉 문장이고 색인은 `보는 사람 칸 * 3 + 동료 칸`이다.
 * 칸은 0=40 미만, 1=40~59, 2=60 이상이다. 값이 높을수록 빠르고 계획적이고 바로 말하고 빨리 정하는 쪽이다.
 * 해를 쓰지 않는다.
 */
export const GROUP_AXIS_READINGS: Readonly<Record<WorkAxisId, readonly string[]>> = {
  pace: [
    "둘 다 천천히 가는 편이라 급한 마감 앞에서는 시작이 늦어질 수 있어요.",
    "나는 느긋하게 가는데 동료는 보통 속도라 가끔 동료가 한 걸음 앞서요.",
    "나는 느긋한데 동료는 서두르는 편이라 동료의 재촉이 부담으로 느껴질 수 있어요.",
    "나는 보통 속도인데 동료는 느긋해서 내가 가끔 기다리는 쪽이 돼요.",
    "둘 다 보통 속도라 일정을 맞추기 쉬워요.",
    "동료가 나보다 빠르게 움직여서 중간 점검을 자주 하면 속도가 맞아요.",
    "나는 서두르는 쪽인데 동료는 천천히 가서 내가 먼저 앞서 나가기 쉬워요.",
    "나는 빠른 쪽이고 동료는 보통 속도라 내가 조금만 늦춰 주면 보조가 맞아요.",
    "둘 다 빠르게 움직여서 일이 금방 끝나지만 서로 확인할 틈은 놓치기 쉬워요.",
  ],
  structure: [
    "둘 다 즉흥으로 움직이는 편이라 일이 그때그때 정해져서 빠뜨리는 일이 생길 수 있어요.",
    "나는 즉흥적인 편이고 동료는 적당히 계획을 세워서 동료가 중간에 일정을 짚어 주곤 해요.",
    "나는 즉흥적인데 동료는 계획을 촘촘히 세우는 편이라 갑자기 바뀌는 일에 동료가 당황할 수 있어요.",
    "나는 적당히 계획하는데 동료는 즉흥적이어서 내가 일정을 챙기게 되는 때가 많아요.",
    "둘 다 적당히 계획하고 여유도 두는 편이라 일정이 바뀌어도 맞춰 가기 쉬워요.",
    "동료가 나보다 계획을 꼼꼼히 세워서 일정표를 같이 보면 편해요.",
    "나는 계획을 촘촘히 세우는데 동료는 즉흥적이라 내 일정표와 동료의 움직임이 자주 어긋나요.",
    "나는 계획을 꼼꼼히 세우는 쪽이고 동료는 적당히 맞춰 주는 편이라 큰 마찰은 적어요.",
    "둘 다 계획을 꼼꼼히 세워서 준비는 든든하지만 갑작스러운 변경에는 함께 당황할 수 있어요.",
  ],
  communication: [
    "둘 다 말수가 적은 편이라 필요한 말이 오가지 않은 채 일이 진행될 수 있어요.",
    "나는 말을 아끼는 편이고 동료는 보통이라 동료가 먼저 물어봐 주는 일이 많아요.",
    "나는 말을 아끼는데 동료는 바로바로 말하는 편이라 내가 말할 틈을 놓치기 쉬워요.",
    "나는 보통으로 말하는데 동료는 말을 아껴서 내가 먼저 물어봐야 속뜻이 나와요.",
    "둘 다 필요한 말을 적당히 주고받아서 대화가 막히는 일이 적어요.",
    "동료가 나보다 직설적으로 말해서 처음에는 세게 들릴 수 있어요.",
    "나는 바로 말하는 쪽인데 동료는 말을 아껴서 내 말이 동료에게 강하게 닿을 수 있어요.",
    "나는 바로 말하는 쪽이고 동료는 보통이라 서로 받아들이기에 무리가 없어요.",
    "둘 다 하고 싶은 말을 바로 해서 시원하지만 언성이 높아질 때도 있어요.",
  ],
  decision: [
    "둘 다 결정을 오래 고민하는 편이라 마지막 결론이 자꾸 뒤로 밀릴 수 있어요.",
    "나는 신중하게 정하고 동료는 보통 속도로 정해서 동료가 먼저 안을 내곤 해요.",
    "나는 오래 고민하는데 동료는 빨리 정하는 편이라 내가 따라가기 벅찰 수 있어요.",
    "나는 보통으로 정하는데 동료는 신중해서 내가 결정을 이끌 때가 많아요.",
    "둘 다 적당히 고민하고 정해서 결정이 늦거나 성급해지는 일이 적어요.",
    "동료가 나보다 빨리 정하는 편이라 결정 전에 한 번 의견을 나누면 편해요.",
    "나는 빨리 정하는 쪽인데 동료는 오래 고민해서 내가 결론을 재촉하게 되기 쉬워요.",
    "나는 빨리 정하는 쪽이고 동료는 보통이라 결정이 무난하게 모여요.",
    "둘 다 빨리 정해서 일이 시원하게 나가지만 되돌릴 일이 생기기도 해요.",
  ],
};

/** 축별 요령 사전이다. 가장 낮은 축의 한 문장이 `groupWorkTip` 의 앞부분이 된다. 해를 쓰지 않는다. */
export const GROUP_AXIS_TIPS: Readonly<Record<WorkAxisId, string>> = {
  pace: "속도가 다르면 오늘 할 일과 내일 할 일을 먼저 나눠 말해 보세요.",
  structure: "일정을 정할 때 바꿀 수 있는 부분과 못 바꾸는 부분을 먼저 말해 두세요.",
  communication: "회의가 끝나기 전에 서로 이해한 내용을 한 줄씩 말해 보세요.",
  decision: "결정할 일은 언제까지 정할지 날짜를 먼저 정해 두세요.",
};

export interface GroupAxisLine {
  id: WorkAxisId;
  label: string;
  score: number;
  reading: string;
}

/** 해와 상관없다. */
export interface GroupAxisMember {
  memberNo: number;
  axes: readonly GroupAxisLine[];
}

/** `workTip` 은 그 해 값이다. */
export interface GroupTipMember {
  memberNo: number;
  workTip: string;
}

export interface GroupDeepMemberContent {
  memberNo: number;
  axes: readonly GroupAxisLine[];
  workTip: string;
}

/** 동료 번호 순이다. 동료 0명이면 `members` 가 빈다. */
export interface GroupDeepBody {
  year: number;
  members: readonly GroupDeepMemberContent[];
}

export interface GroupPartyInput {
  person: FortunePerson;
  subAxes: SubAxisValues;
}

/** 축 값을 세 칸으로 나눈다. 0=40 미만, 1=40~59, 2=60 이상. */
function valueBand(value: number): number {
  if (value < 40) return 0;
  return value < 60 ? 1 : 2;
}

/** 해 인자가 없다 (REQ-fortune-calendar-064). `locale` 은 보는 사람의 화면 언어다. */
export function groupAxisContent(
  viewer: GroupPartyInput,
  peer: GroupPartyInput & { memberNo: number },
  locale = "ko",
): GroupAxisMember {
  const lines = fortuneLines(locale);
  const axes = workAxisScores(viewer.subAxes, peer.subAxes).map((item) => ({
    id: item.id,
    label: lines?.axes[item.id].label ?? item.label,
    score: item.score,
    reading:
      (lines?.axes[item.id].readings ?? GROUP_AXIS_READINGS[item.id])[
        valueBand(item.viewerValue) * 3 + valueBand(item.peerValue)
      ] ?? "",
  }));
  return { memberNo: peer.memberNo, axes };
}

/** 가장 낮은 축의 요령 문장 뒤에 `workTipYearLine` 을 붙인다. 점수가 같으면 `WORK_AXES` 순서가 앞선 축이다. */
export function groupWorkTip(
  viewer: GroupPartyInput,
  peer: GroupPartyInput & { memberNo: number },
  year: number,
  locale = "ko",
): GroupTipMember {
  const lines = fortuneLines(locale);
  const scores = workAxisScores(viewer.subAxes, peer.subAxes);
  let lowest = scores[0];
  for (const item of scores) {
    if (lowest === undefined || item.score < lowest.score) lowest = item;
  }
  const axisTip = lowest === undefined ? "" : (lines?.axes[lowest.id].tip ?? GROUP_AXIS_TIPS[lowest.id]);
  const yearTip = workTipYearLine(viewer.person, peer.person, year, locale);
  return { memberNo: peer.memberNo, workTip: `${axisTip}${lines?.join ?? " "}${yearTip}` };
}

/** 저장된 한국어 요령(축 요령 + 그해 요령)이 사전의 몇 번째 문장인지 되찾아 그 언어 문장으로 바꾼다. 못 찾으면 빈 글이다. */
function localizedWorkTip(stored: string, lines: NonNullable<ReturnType<typeof fortuneLines>>): string {
  for (const id of Object.keys(GROUP_AXIS_TIPS) as WorkAxisId[]) {
    const prefix = `${GROUP_AXIS_TIPS[id]} `;
    if (!stored.startsWith(prefix)) continue;
    const index = WORK_TIP_LINES.indexOf(stored.slice(prefix.length));
    if (index >= 0) return `${lines.axes[id].tip}${lines.join}${workTipOfIndex(lines, index)}`;
  }
  return "";
}

/**
 * 굳힌 판(`fc_group_kept_peers.content`)은 한국어 문장째 저장돼 있다. 보는 사람 언어의 같은 문장으로 바꿔 돌려준다.
 * 저장된 값은 고치지 않는다. 사전에서 찾지 못한 문장은 빈 글로 두어 한국어가 다른 언어 화면에 섞이지 않게 한다.
 */
export function localizeStoredGroupDeep(content: GroupDeepMemberContent, locale: string): GroupDeepMemberContent {
  const lines = fortuneLines(locale);
  if (lines === null) return content;
  return {
    memberNo: content.memberNo,
    axes: content.axes.map((axis) => ({
      ...axis,
      label: lines.axes[axis.id].label,
      reading: lines.axes[axis.id].readings[GROUP_AXIS_READINGS[axis.id].indexOf(axis.reading)] ?? "",
    })),
    workTip: localizedWorkTip(content.workTip, lines),
  };
}

interface GroupDeps {
  groups: GroupStore;
  persons: PersonSource;
}

async function readParty(persons: PersonSource, resultId: string): Promise<GroupPartyInput | null> {
  const person = await persons.person(resultId);
  const subAxes = await persons.subAxes(resultId);
  return person === null || subAxes === null ? null : { person, subAxes };
}

/**
 * 보는 사람과 지금 동료를 번호 순으로 읽는다. 보는 사람이나 동료의 사람·소축 값이 없으면 그 쪽을 뺀다.
 * 보는 사람이 없으면 viewer 가 null 이다. 저장소를 읽다 던진 오류는 가리지 않는다.
 */
async function readParties(
  groupId: string,
  viewerResultId: string,
  deps: GroupDeps,
): Promise<{ viewer: GroupPartyInput; peers: (GroupPartyInput & { memberNo: number })[] } | null> {
  const [viewer, members] = await Promise.all([readParty(deps.persons, viewerResultId), deps.groups.listMembers(groupId)]);
  if (viewer === null) return null;
  const read = await Promise.all(
    members
      .filter((member) => member.resultId !== viewerResultId)
      .map(async ({ resultId, memberNo }) => {
        const party = await readParty(deps.persons, resultId);
        return party === null ? null : { ...party, memberNo };
      }),
  );
  return { viewer, peers: read.filter((peer) => peer !== null) };
}

function defaultDeps(deps?: GroupDeps): GroupDeps {
  return deps ?? { groups: getGroupStore(), persons: getPersonSource() };
}

/** 지금 동료의 축 부분만 만든다. `group-deep-view.ts` 만 부른다. */
export async function groupAxisMembers(
  input: { groupId: string; viewerResultId: string; locale?: string },
  deps?: GroupDeps,
): Promise<GroupAxisMember[]> {
  const parties = await readParties(input.groupId, input.viewerResultId, defaultDeps(deps));
  if (parties === null) return [];
  return parties.peers.map((peer) => groupAxisContent(parties.viewer, peer, input.locale));
}

/** 지금 멤버 가운데 보는 멤버와 결과가 없는 멤버를 뺀 나머지다. ADR-0006 `deep-content.ts` 만 부른다. */
export async function groupDeepMembers(
  input: { groupId: string; viewerResultId: string; year: number; locale?: string },
  deps?: GroupDeps,
): Promise<GroupDeepMemberContent[]> {
  const parties = await readParties(input.groupId, input.viewerResultId, defaultDeps(deps));
  if (parties === null) return [];
  return parties.peers.map((peer) => ({
    memberNo: peer.memberNo,
    axes: groupAxisContent(parties.viewer, peer, input.locale).axes,
    workTip: groupWorkTip(parties.viewer, peer, input.year, input.locale).workTip,
  }));
}
