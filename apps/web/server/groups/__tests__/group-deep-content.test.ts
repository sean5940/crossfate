import { describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

import type { Stem } from "@/server/fortune-calendar/calendar-math";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { workTipYearLine } from "@/server/fortune-calendar/year-content";

import {
  GROUP_AXIS_READINGS,
  GROUP_AXIS_TIPS,
  groupAxisContent,
  groupAxisMembers,
  groupDeepMembers,
  groupWorkTip,
} from "../group-deep-content";
import type { GroupPartyInput } from "../group-deep-content";
import { createMemoryGroupStore } from "../memory-group-store";
import { SubAxisRangeError } from "../work-axes";

/**
 * 그룹 상세 본문의 축별 풀이·요령 사전이 비지 않았고 사용자 노출 문구 규약(docs/conventions.md 7번 섹션)을 지키는지 본다.
 * 금지 낱말 목록은 `fortune-calendar/copy-rules.test.ts` 와 같다.
 */

const AXIS_IDS = ["pace", "structure", "communication", "decision"] as const;

const INTERNAL_WORDS = [
  "체계", "갈림", "일치", "사주", "수비학", "점성술", "십신", "세운", "일진", "일간", "개인년",
  "비견", "겁재", "식신", "상관", "편재", "정재", "편관", "정관", "편인", "정인",
];

const AI_TONE_WORDS = [
  "뜻입니다", "로 봅니다", "형태예요", "형태입니다", "타고났습니다", "유일한", "드문 유형", "이 유형",
  "최대의 적", "관건", "커리어", "번아웃", "능력치", "협상력", "다만", "대신",
];

const ADVICE_WORDS = ["투자", "주식", "코인", "치료", "처방", "진단"];

const ABSTRACT_SUBJECT = /(기운|재물|흐름)(이|은|도|만)/;

const COMMA_AFTER_ENDING = /(다가|는데|지만|면서|어서|아서|니까|고), /;

const READING_TEXTS = AXIS_IDS.flatMap((id) => [...GROUP_AXIS_READINGS[id]]);
const TIP_TEXTS = AXIS_IDS.map((id) => GROUP_AXIS_TIPS[id]);
const ALL_TEXTS = [...READING_TEXTS, ...TIP_TEXTS];

function hitsOf(texts: readonly string[], words: readonly string[]): string[] {
  return texts.flatMap((text) => words.filter((word) => text.includes(word)).map((word) => `${word}: ${text}`));
}

describe("그룹 상세 축별 사전", () => {
  it("축별 풀이 사전은 네 축 모두 아홉 경우를 가진다", () => {
    expect(Object.keys(GROUP_AXIS_READINGS).sort()).toEqual([...AXIS_IDS].sort());
    for (const id of AXIS_IDS) {
      expect(GROUP_AXIS_READINGS[id], `${id} 풀이 문장 수`).toHaveLength(9);
      expect(GROUP_AXIS_READINGS[id].filter((line) => line.trim() === ""), `${id} 빈 문장`).toEqual([]);
    }
  });

  it("아홉 경우 문장이 서로 다르다", () => {
    expect(new Set(READING_TEXTS).size).toBe(36);
  });

  it("축별 요령 문장이 축마다 하나다", () => {
    expect(Object.keys(GROUP_AXIS_TIPS).sort()).toEqual([...AXIS_IDS].sort());
    expect(new Set(TIP_TEXTS).size).toBe(4);
    expect(TIP_TEXTS.filter((line) => line.trim() === "")).toEqual([]);
  });

  it("금지 낱말과 쉼표 꼴이 든 문장을 검사 함수가 찾아낸다", () => {
    // 아래 0건 단언이 검사 함수가 고장나도 통과하지 않게 먼저 둔다.
    const commaSentence = ["걷다가", " 쉬어요"].join(",");
    expect(hitsOf(["체계가 갈림으로 나와요"], INTERNAL_WORDS)).toHaveLength(2);
    expect(hitsOf(["다만 쉬어요"], AI_TONE_WORDS)).toHaveLength(1);
    expect(hitsOf(["주식 이야기를 해요"], ADVICE_WORDS)).toHaveLength(1);
    expect(ABSTRACT_SUBJECT.test("재물이 들어와요")).toBe(true);
    expect(COMMA_AFTER_ENDING.test(commaSentence)).toBe(true);
  });

  it("풀이·요령 사전 문장에 금지 표현이 없다", () => {
    expect(hitsOf(ALL_TEXTS, INTERNAL_WORDS)).toEqual([]);
    expect(hitsOf(ALL_TEXTS, AI_TONE_WORDS)).toEqual([]);
    expect(hitsOf(ALL_TEXTS, ADVICE_WORDS)).toEqual([]);
    expect(ALL_TEXTS.filter((text) => ABSTRACT_SUBJECT.test(text))).toEqual([]);
    expect(ALL_TEXTS.filter((text) => COMMA_AFTER_ENDING.test(text))).toEqual([]);
  });
});

// 축 값(0~100)을 소축 원값(-2~+2)으로 돌려 네 축이 그 값이 되는 입력을 만든다. 축마다 묶인 두 소축에 같은 값을 넣는다.
const SUB_AXES_OF = { pace: ["A2", "D4"], structure: ["A3", "D2"], communication: ["A4", "C2"], decision: ["A1", "B3"] } as const;

function partyWith(values: Record<(typeof AXIS_IDS)[number], number>, dayMaster: Stem): GroupPartyInput {
  const subAxes: Record<string, number> = {};
  for (const id of AXIS_IDS) {
    for (const subAxis of SUB_AXES_OF[id]) subAxes[subAxis] = values[id] / 25 - 2;
  }
  return { person: { birth: { year: 1990, month: 5, day: 17 }, dayMaster }, subAxes };
}

const FLAT = { pace: 50, structure: 50, communication: 50, decision: 50 };
const peerOf = (party: GroupPartyInput) => ({ ...party, memberNo: 3 });

describe("groupAxisContent", () => {
  it("groupAxisContent 는 네 축의 이름·점수·풀이를 WORK_AXES 순서로 낸다", () => {
    const viewer = partyWith({ pace: 20, structure: 50, communication: 80, decision: 40 }, 1);
    const peer = partyWith({ pace: 20, structure: 70, communication: 10, decision: 90 }, 6);

    const content = groupAxisContent(viewer, peerOf(peer));

    expect(content.memberNo).toBe(3);
    expect(content.axes).toEqual([
      { id: "pace", label: "일의 속도", score: 100, reading: GROUP_AXIS_READINGS.pace[0] },
      { id: "structure", label: "계획과 즉흥", score: 80, reading: GROUP_AXIS_READINGS.structure[5] },
      { id: "communication", label: "말하는 방식", score: 30, reading: GROUP_AXIS_READINGS.communication[6] },
      { id: "decision", label: "정하는 방식", score: 50, reading: GROUP_AXIS_READINGS.decision[5] },
    ]);
  });

  it("경계값 39·40·59·60 에서 풀이 칸이 갈린다", () => {
    const low = 20;
    const viewerCells = [39, 40, 59, 60].map((value) => {
      const content = groupAxisContent(partyWith({ ...FLAT, pace: value }, 1), peerOf(partyWith({ ...FLAT, pace: low }, 6)));
      return GROUP_AXIS_READINGS.pace.indexOf(content.axes[0]?.reading ?? "");
    });
    const peerCells = [39, 40, 59, 60].map((value) => {
      const content = groupAxisContent(partyWith({ ...FLAT, pace: low }, 1), peerOf(partyWith({ ...FLAT, pace: value }, 6)));
      return GROUP_AXIS_READINGS.pace.indexOf(content.axes[0]?.reading ?? "");
    });

    // 보는 사람이 칸 번호에 3 을 곱하고 동료는 그대로 더한다.
    expect(viewerCells).toEqual([0, 3, 3, 6]);
    expect(peerCells).toEqual([0, 1, 1, 2]);
  });
});

describe("groupWorkTip", () => {
  it("groupWorkTip 은 가장 낮은 축의 요령 문장 뒤에 workTipYearLine 을 붙인다", () => {
    const viewer = partyWith({ ...FLAT, decision: 10 }, 1);
    const peer = peerOf(partyWith({ ...FLAT, decision: 90 }, 6));

    const tip = groupWorkTip(viewer, peer, 2027);

    expect(tip.memberNo).toBe(3);
    expect(tip.workTip).toBe(`${GROUP_AXIS_TIPS.decision} ${workTipYearLine(viewer.person, peer.person, 2027)}`);
  });

  it("점수가 같으면 앞선 축의 요령을 고른다", () => {
    // 속도와 계획 두 축이 모두 60점이고 나머지는 100점이다.
    const viewer = partyWith({ ...FLAT, pace: 10, structure: 10 }, 1);
    const peer = peerOf(partyWith({ ...FLAT, pace: 70, structure: 70 }, 6));

    expect(groupWorkTip(viewer, peer, 2027).workTip.startsWith(GROUP_AXIS_TIPS.pace)).toBe(true);
  });

  it("groupWorkTip 의 앞부분은 해가 달라도 같고 끝만 해 값이다", () => {
    const viewer = partyWith({ ...FLAT, communication: 10 }, 1);
    const peer = peerOf(partyWith({ ...FLAT, communication: 90 }, 6));

    for (const year of [2027, 2028]) {
      const tip = groupWorkTip(viewer, peer, year).workTip;
      expect(tip.startsWith(`${GROUP_AXIS_TIPS.communication} `)).toBe(true);
      expect(tip.endsWith(workTipYearLine(viewer.person, peer.person, year))).toBe(true);
    }
  });
});

// 결과 아이디마다 사람과 소축 값을 돌려주는 출처다. 목록에 없으면 둘 다 null 이다.
function personsOf(parties: Record<string, { person: GroupPartyInput["person"] | null; subAxes: GroupPartyInput["subAxes"] | null }>): PersonSource {
  return {
    person: async (resultId) => parties[resultId]?.person ?? null,
    pair: async () => null,
    subAxes: async (resultId) => parties[resultId]?.subAxes ?? null,
  };
}

const VIEWER = partyWith({ ...FLAT, pace: 10 }, 1);
const PEER_A = partyWith({ ...FLAT, pace: 90 }, 6);
const PEER_B = partyWith({ ...FLAT, structure: 90 }, 3);
const JOINED_AT = new Date("2026-10-01T00:00:00Z");

function memberRow(resultId: string, memberNo: number) {
  return { groupId: "g1", resultId, memberNo, joinedAt: JOINED_AT };
}

function groupWith(members: readonly ReturnType<typeof memberRow>[]) {
  const nextMemberNo = Math.max(...members.map((member) => member.memberNo)) + 1;
  return createMemoryGroupStore({
    groups: [{ id: "g1", creatorResultId: "r1", createdAt: JOINED_AT, nextMemberNo }],
    members,
  });
}

const INPUT = { groupId: "g1", viewerResultId: "r1", year: 2027 };

describe("groupDeepMembers", () => {
  it("groupDeepMembers 는 보는 멤버를 빼고 동료 번호 순으로 낸다", async () => {
    // 저장소에 들어간 순서와 번호 순서를 어긋나게 둔다.
    const groups = groupWith([memberRow("r5", 5), memberRow("r1", 1), memberRow("r2", 2)]);
    const persons = personsOf({ r1: VIEWER, r2: PEER_A, r5: PEER_B });

    const members = await groupDeepMembers(INPUT, { groups, persons });

    expect(members.map((member) => member.memberNo)).toEqual([2, 5]);
    expect(members[0]).toEqual({
      memberNo: 2,
      axes: groupAxisContent(VIEWER, { ...PEER_A, memberNo: 2 }).axes,
      workTip: groupWorkTip(VIEWER, { ...PEER_A, memberNo: 2 }, 2027).workTip,
    });
  });

  it("person 이 null 인 멤버를 뺀다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2), memberRow("r3", 3)]);
    const persons = personsOf({ r1: VIEWER, r3: PEER_B });

    const members = await groupDeepMembers(INPUT, { groups, persons });

    expect(members.map((member) => member.memberNo)).toEqual([3]);
  });

  it("소축 값이 null 인 멤버를 뺀다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2), memberRow("r3", 3)]);
    const persons = personsOf({ r1: VIEWER, r2: { person: PEER_A.person, subAxes: null }, r3: PEER_B });

    const members = await groupDeepMembers(INPUT, { groups, persons });

    expect(members.map((member) => member.memberNo)).toEqual([3]);
  });

  it("다음 호출에 들어온 동료가 더해진다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2)]);
    const persons = personsOf({ r1: VIEWER, r2: PEER_A, r3: PEER_B });

    const before = await groupDeepMembers(INPUT, { groups, persons });
    await groups.addMember({ groupId: "g1", resultId: "r3", requestId: "q-3", now: JOINED_AT });
    const after = await groupDeepMembers(INPUT, { groups, persons });

    expect(before.map((member) => member.memberNo)).toEqual([2]);
    expect(after.map((member) => member.memberNo)).toEqual([2, 3]);
  });

  it("나간 동료가 빠진다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2), memberRow("r3", 3)]);
    const persons = personsOf({ r1: VIEWER, r2: PEER_A, r3: PEER_B });

    await groups.leaveGroup("g1", "r2", []);
    const members = await groupDeepMembers(INPUT, { groups, persons });

    expect(members.map((member) => member.memberNo)).toEqual([3]);
  });

  it("소축 값이 범위 밖인 동료가 있으면 그대로 던진다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2), memberRow("r3", 3)]);
    const outOfRange = { ...PEER_A, subAxes: { ...PEER_A.subAxes, A2: 3 } };
    const persons = personsOf({ r1: VIEWER, r2: outOfRange, r3: PEER_B });

    await expect(groupDeepMembers(INPUT, { groups, persons })).rejects.toBeInstanceOf(SubAxisRangeError);
  });

  it("보는 사람의 person 이 null 이면 빈 배열이다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2)]);
    const persons = personsOf({ r2: PEER_A });

    expect(await groupDeepMembers(INPUT, { groups, persons })).toEqual([]);
  });

  it("groupAxisMembers 는 groupDeepMembers 의 축 부분과 같다", async () => {
    const groups = groupWith([memberRow("r1", 1), memberRow("r2", 2), memberRow("r3", 3)]);
    const persons = personsOf({ r1: VIEWER, r2: PEER_A, r3: PEER_B });

    const axisMembers = await groupAxisMembers({ groupId: "g1", viewerResultId: "r1" }, { groups, persons });
    const deepMembers = await groupDeepMembers(INPUT, { groups, persons });

    expect(axisMembers).toEqual(deepMembers.map((member) => ({ memberNo: member.memberNo, axes: member.axes })));
  });
});
