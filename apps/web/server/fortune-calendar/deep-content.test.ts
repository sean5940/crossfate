import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const source = vi.hoisted(() => ({
  pair: vi.fn(),
  person: vi.fn(),
  subAxes: vi.fn(),
}));
vi.mock("./person-source", () => ({ getPersonSource: () => source }));

const groupMembers = vi.hoisted(() => vi.fn());
vi.mock("@/server/groups/group-deep-content", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/groups/group-deep-content")>()),
  groupDeepMembers: groupMembers,
}));

import { GROUP_DEEP_SECTION_TITLES } from "@/server/groups/group-deep-content";

import { deepOutline, loadGroupDeepBody, loadPeriodDeepBody } from "./deep-content";
import type { FortunePair } from "./person-source";
import { weeklyDeepSections } from "./weekly-content";
import { yearDeepSections } from "./year-content";

/** 인수 테스트 픽스처 PAIR_X 와 같은 두 사람이다. a 는 1995-03-04 일간 갑, b 는 1997-11-28 일간 정이다. */
const PAIR_X: FortunePair = {
  a: { birth: { year: 1995, month: 3, day: 4 }, dayMaster: 0 },
  b: { birth: { year: 1997, month: 11, day: 28 }, dayMaster: 3 },
};

const WEEK = "2026-10-12";

beforeEach(() => {
  source.pair.mockReset();
  source.person.mockReset();
});

describe("기간 상세 본문 만들기", () => {
  it("짝이 있고 주 키가 맞으면 그 주의 상세 풀이·데이트 코스·로또가 담긴다", async () => {
    source.pair.mockResolvedValue(PAIR_X);

    const body = await loadPeriodDeepBody({ product: "week-deep", subjectId: "m-1", periodKey: WEEK });

    expect(body).toEqual({ product: "week-deep", sections: weeklyDeepSections(PAIR_X, "m-1", WEEK) });
    expect(source.pair).toHaveBeenCalledWith("m-1");
  });

  it("사람이 있고 연도가 맞으면 그해의 세 섹션이 담긴다", async () => {
    source.person.mockResolvedValue(PAIR_X.a);

    const body = await loadPeriodDeepBody({ product: "year-deep", subjectId: "r-1", periodKey: "2026" });

    expect(body).toEqual({ product: "year-deep", sections: yearDeepSections(PAIR_X.a, 2026) });
    expect(body?.sections).toHaveLength(3);
    expect(source.person).toHaveBeenCalledWith("r-1");
  });

  it("궁합이 지워졌으면 이번 주 본문이 null 이다", async () => {
    source.pair.mockResolvedValue(null);

    expect(await loadPeriodDeepBody({ product: "week-deep", subjectId: "m-gone", periodKey: WEEK })).toBeNull();
  });

  it("결과가 지워졌으면 올해 본문이 null 이다", async () => {
    source.person.mockResolvedValue(null);

    expect(await loadPeriodDeepBody({ product: "year-deep", subjectId: "r-gone", periodKey: "2026" })).toBeNull();
  });

  it("월요일이 아닌 주 키는 사람 출처를 읽지 않고 null 이다", async () => {
    source.pair.mockResolvedValue(PAIR_X);

    const body = await loadPeriodDeepBody({ product: "week-deep", subjectId: "m-1", periodKey: "2026-10-13" });

    expect(body).toBeNull();
    expect(source.pair).not.toHaveBeenCalled();
  });

  it("네 자리 숫자가 아닌 연도는 사람 출처를 읽지 않고 null 이다", async () => {
    source.person.mockResolvedValue(PAIR_X.a);

    const body = await loadPeriodDeepBody({ product: "year-deep", subjectId: "r-1", periodKey: "26" });

    expect(body).toBeNull();
    expect(source.person).not.toHaveBeenCalled();
  });
});

describe("그룹 상세 본문 만들기", () => {
  it("loadGroupDeepBody 는 year 와 groupDeepMembers 결과를 담는다", async () => {
    const members = [{ memberNo: 2, axes: [], workTip: "요령" }];
    groupMembers.mockResolvedValue(members);
    const input = { groupId: "g1", viewerResultId: "r1", year: 2027 };

    const body = await loadGroupDeepBody(input);

    expect(body).toEqual({ year: 2027, members });
    expect(groupMembers).toHaveBeenCalledWith(input);
  });
});

describe("기간 상품 목차", () => {
  it("이번 주 상품은 상세 풀이·데이트 코스·로또 번호 5게임 세 항목이다", () => {
    expect(deepOutline("week-deep")).toEqual(["상세 풀이", "데이트 코스", "로또 번호 5게임"]);
  });

  it("올해 상품은 큰 흐름·달마다 흐름·조언 세 항목이다", () => {
    expect(deepOutline("year-deep")).toEqual(["올해의 큰 흐름", "달마다 흐름", "올해의 조언"]);
  });

  it("그룹 상품은 일하는 방식 점수·일하는 방식 풀이·같이 일하는 요령 세 항목이다", () => {
    expect(deepOutline("group-deep")).toEqual([...GROUP_DEEP_SECTION_TITLES]);
  });
});
