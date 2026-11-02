// @vitest-environment node
/**
 * TC-fortune-calendar-081: 그룹 상세의 축별 점수·풀이는 해가 바뀌어도 같고 같이 일하는 요령은 그해 값이다.
 * `groupDeepMembers` 를 2027-01-01 00:00:00 KST, 2027-12-31 23:59:59 KST, 2028-01-01 00:00:00 KST 의 해(2027·2027·2028)로 부른다.
 * 동료 1 의 축 점수 75·45·100·91 은 그룹 픽스처가 입력 표에서 한 번 산술한 값이다. 화면을 그리지 않아 Key·문구 상수를 쓰지 않는다.
 * 그룹 저장소 seed 가 서지 않으면(스텁) expect 로 실패한다.
 */

import { afterEach, expect, it, vi } from "vitest";

import { workTipYearLine } from "@/server/fortune-calendar/year-content";
import { WORK_TIP_LINES, WORK_YEAR_LINES } from "@/server/fortune-calendar/year-dictionary";
import { groupAxisContent, groupDeepMembers, groupWorkTip } from "@/server/groups/group-deep-content";
import type { GroupPartyInput } from "@/server/groups/group-deep-content";

import { describeThrown, memoryGroupWorld } from "./support/b15-groups";
import { GROUP_IDS, GROUP_PEER_NO, GROUP_RESULTS, groupPerson, groupPersonSource, subAxisValuesOf } from "./support/groups";
import type { GroupMemberKey } from "./support/groups";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";

// 루트에는 server-only 가 없어 apps/web 쪽 실제 경로로 대체한다(module-mocks.ts 머리 주석).
vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));

afterEach(resetFortuneCalendar);

const G = GROUP_IDS.G;
const VIEWER = GROUP_RESULTS.B.resultId;

const partyOf = (key: GroupMemberKey): GroupPartyInput => ({ person: groupPerson(key), subAxes: subAxisValuesOf(GROUP_RESULTS[key].subAxisRaw) });
const peerOf = (key: GroupMemberKey) => ({ ...partyOf(key), memberNo: GROUP_PEER_NO[key] });

it("TC-fortune-calendar-081 그룹 상세의 축별 점수·풀이는 해가 바뀌어도 같고 같이 일하는 요령은 그해 값이다", async () => {
  // 전제 확인: A·C 가운데 하나 이상은 2027년과 2028년 요령 문장이 다르다(아니면 픽스처가 틀린 것이다).
  const viewer = groupPerson("B");
  const differs = (["A", "C"] as const).some((key) => workTipYearLine(viewer, groupPerson(key), 2027) !== workTipYearLine(viewer, groupPerson(key), 2028));
  expect(differs, "A·C 가운데 2027·2028 요령 문장이 다른 동료가 있음").toBe(true);

  const made = await memoryGroupWorld([{ groupId: G, creator: GROUP_RESULTS.A.resultId, others: [VIEWER, GROUP_RESULTS.C.resultId] }]);
  const deps = { groups: made.store, persons: groupPersonSource() };
  const members = async (year: number) => {
    const called = await settle(() => groupDeepMembers({ groupId: G, viewerResultId: VIEWER, year }, deps));
    return called.ok ? called.value : [];
  };
  const calledError = await settle(() => groupDeepMembers({ groupId: G, viewerResultId: VIEWER, year: 2027 }, deps));
  expect(calledError.ok, `groupDeepMembers 가 던짐: ${calledError.ok ? "" : describeThrown(calledError.thrown)}`).toBe(true);

  const startOf2027 = await members(2027);
  const endOf2027 = await members(2027);
  const startOf2028 = await members(2028);

  for (const [name, result] of [["2027-01-01", startOf2027], ["2027-12-31", endOf2027], ["2028-01-01", startOf2028]] as const) {
    expect(result.map((member) => member.memberNo), `${name} 동료 순서`).toEqual([1, 3]);
  }
  expect(startOf2027[0]?.axes.map((axis) => axis.score), "동료 1 의 축 점수").toEqual([75, 45, 100, 91]);

  // 축 이름·점수·풀이는 해와 상관없이 같고 groupAxisContent 값과 같다.
  const axesOf = (result: typeof startOf2027) => result.map((member) => member.axes);
  expect(axesOf(endOf2027), "해 마지막 날의 축 부분").toEqual(axesOf(startOf2027));
  expect(axesOf(startOf2028), "새해의 축 부분").toEqual(axesOf(startOf2027));
  expect(axesOf(startOf2027), "축 부분이 groupAxisContent 값").toEqual([groupAxisContent(partyOf("B"), peerOf("A")).axes, groupAxisContent(partyOf("B"), peerOf("C")).axes]);

  // 같이 일하는 요령은 그해 값이다: 2027 두 결과는 같고 2028 은 2028년 문장으로 끝난다.
  const tipsOf = (result: typeof startOf2027) => result.map((member) => member.workTip);
  const expectedTips = (year: number) => (["A", "C"] as const).map((key) => groupWorkTip(partyOf("B"), peerOf(key), year).workTip);
  expect(tipsOf(endOf2027), "해 마지막 날의 요령").toEqual(tipsOf(startOf2027));
  expect(tipsOf(startOf2027), "2027년 요령이 groupWorkTip(2027) 값").toEqual(expectedTips(2027));
  expect(tipsOf(startOf2028), "2028년 요령이 groupWorkTip(2028) 값").toEqual(expectedTips(2028));
  for (const [year, result] of [[2027, startOf2027], [2028, startOf2028]] as const) {
    (["A", "C"] as const).forEach((key, index) => {
      const yearSentence = workTipYearLine(viewer, groupPerson(key), year);
      expect(result[index]?.workTip.endsWith(yearSentence), `${year}년 동료 ${GROUP_PEER_NO[key]} 요령이 그해 문장으로 끝남`).toBe(true);
      expect(WORK_TIP_LINES, `${year}년 요령 문장이 요령 사전 항목`).toContain(yearSentence);
      expect(WORK_YEAR_LINES, `${year}년 요령 문장은 한 줄 사전에 없음`).not.toContain(yearSentence);
    });
  }
  // 전제 확인한 동료는 두 해의 요령이 다르다.
  const changed = (["A", "C"] as const).findIndex((key) => workTipYearLine(viewer, groupPerson(key), 2027) !== workTipYearLine(viewer, groupPerson(key), 2028));
  expect(startOf2027[changed]?.workTip, "요령이 다른 동료의 두 해 요령").not.toBe(startOf2028[changed]?.workTip);
});
