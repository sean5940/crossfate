import { beforeEach, describe, expect, it, vi } from "vitest";

import { crossRead } from "@crossfate/axes";
import { computeAll, type BirthInput } from "@crossfate/engines";
import { matchRead } from "@crossfate/match";
import { buildMatchProfile, buildProfile, fallbackNames } from "@crossfate/narrate";

import type { StoredMatch, StoredReading } from "@/lib/store";
import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

import { getMatchPaidItemsSource, toMatchPaidItems } from "../match-paid-items-source";

// 저장소에 있는 결과와 궁합은 이 홀더에 넣은 것이 전부다. 비워 두면 저장소에 아무것도 없는 상태다.
const stored = vi.hoisted(() => ({
  readings: new Map<string, StoredReading>(),
  matches: new Map<string, StoredMatch>(),
}));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
// 저장소만 바꾼다. 엔진과 서술은 실제 것을 쓴다.
// 모듈 대체는 저장소가 끌어오는 D1 바인딩 모듈을 불러오지 않으려는 것이기도 하다.
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) => stored.readings.get(id) ?? null,
  getMatch: async (id: string) => stored.matches.get(id) ?? null,
}));

const WITH_GENDER: BirthInput = { date: "1994-03-15", time: "07:20", gender: "female" };
const OTHER_WITH_GENDER: BirthInput = { date: "1991-08-23", time: "19:05", gender: "male" };

function putReading(id: string, input: BirthInput): void {
  stored.readings.set(id, { id, input, createdAt: "2026-10-14T00:00:00.000Z" });
}

function putMatch(id: string, a: string, b: string): void {
  stored.matches.set(id, { id, a, b, createdAt: "2026-10-14T00:00:00.000Z" });
}

// 궁합 페이지의 `buildMatchProfile` 호출과 같은 순서로 프로필을 직접 만든다. 닉네임이 없는 결과라 기본 이름을 쓴다.
function profileFromPageOrder(inputA: BirthInput, inputB: BirthInput) {
  const fallback = fallbackNames("ko");
  const crossA = crossRead(computeAll(inputA, REFERENCE_TIME_2026_09_06));
  const crossB = crossRead(computeAll(inputB, REFERENCE_TIME_2026_09_06));

  return buildMatchProfile(
    matchRead(crossA, crossB),
    { name: fallback.first, profile: buildProfile(crossA, undefined, "ko") },
    { name: fallback.second, profile: buildProfile(crossB, undefined, "ko") },
    "ko",
  );
}

beforeEach(() => {
  stored.readings.clear();
  stored.matches.clear();
});

describe("궁합 유료 항목 변환", () => {
  // 연 뒤 화면에는 강점 카드가 먼저 나오고 부딪힘 카드가 이어서 나온다. 두 묶음 안의 순서는 입력 그대로다.
  it("강점 카드가 부딪힘 카드보다 앞에 오고 각 묶음은 입력 순서를 지킨다", () => {
    const items = toMatchPaidItems({
      score: 74,
      strengths: [{ headline: "말이 잘 통하는 편이다" }, { headline: "쉬는 방식이 닮았다" }],
      frictions: [{ headline: "결정이 느린 쪽과 빠른 쪽이 갈린다" }, { headline: "돈 쓰는 기준이 다르다" }],
      advice: [],
    });

    expect(items.cards).toEqual([
      { kind: "strength", text: "말이 잘 통하는 편이다" },
      { kind: "strength", text: "쉬는 방식이 닮았다" },
      { kind: "friction", text: "결정이 느린 쪽과 빠른 쪽이 갈린다" },
      { kind: "friction", text: "돈 쓰는 기준이 다르다" },
    ]);
  });

  it("강점·부딪힘·조언이 모두 없으면 카드는 빈 배열이고 조언은 빈 문자열이다", () => {
    const items = toMatchPaidItems({ score: 50, strengths: [], frictions: [], advice: [] });

    expect(items).toEqual({ score: 50, cards: [], advice: "" });
  });

  // 조언을 번호 목록으로 되살리는 일은 표시 쪽이 한다. 그러려면 조언 사이 경계가 줄바꿈 하나로 남아야 한다.
  it("조언 셋은 줄바꿈 하나로 이어지고 그 줄로 나누면 원래 조언이 된다", () => {
    const advice = ["서운한 일은 그날 말한다", "약속 시간은 미리 정한다", "돈 얘기는 따로 날을 잡는다"];

    const items = toMatchPaidItems({ score: 80, strengths: [], frictions: [], advice });

    expect(items.advice).toBe("서운한 일은 그날 말한다\n약속 시간은 미리 정한다\n돈 얘기는 따로 날을 잡는다");
    expect(items.advice.split("\n")).toEqual(advice);
  });
});

describe("궁합 유료 항목 원천", () => {
  it("저장된 궁합이 없으면 유료 항목이 없다", async () => {
    putReading("ra", WITH_GENDER);
    putReading("rb", OTHER_WITH_GENDER);

    await expect(getMatchPaidItemsSource().items("missing")).resolves.toBeNull();
  });

  // 결과를 지우면 그 결과를 쓴 궁합도 함께 지워서 한쪽만 남은 궁합은 정상 경로에서 생기지 않는다.
  // 읽는 도중 지워진 경우에 항목을 만들지 않고 null 을 돌려주는지 본다.
  it.each([
    { situation: "첫째 결과만 남았으면", present: "ra", input: WITH_GENDER },
    { situation: "둘째 결과만 남았으면", present: "rb", input: OTHER_WITH_GENDER },
  ])("$situation 유료 항목이 없다", async ({ present, input }) => {
    putMatch("m1", "ra", "rb");
    putReading(present, input);

    await expect(getMatchPaidItemsSource().items("m1")).resolves.toBeNull();
  });

  // 앞의 null 시험들과 짝이다. 같은 입력을 페이지 순서로 직접 계산한 프로필과 점수·카드 문장·조언이 같아야 한다.
  it("두 결과가 모두 있는 궁합은 궁합 페이지가 계산한 점수·카드 문장·조언을 낸다", async () => {
    putMatch("m1", "ra", "rb");
    putReading("ra", WITH_GENDER);
    putReading("rb", OTHER_WITH_GENDER);
    const profile = profileFromPageOrder(WITH_GENDER, OTHER_WITH_GENDER);
    // 카드나 조언이 빈 조합이면 아래 대조가 빈 값끼리 맞아 버린다.
    expect(profile.strengths.length + profile.frictions.length).toBeGreaterThan(0);
    expect(profile.advice.length).toBeGreaterThan(0);

    const items = await getMatchPaidItemsSource().items("m1");

    expect(items?.score).toBe(profile.score);
    expect(items?.cards.map((card) => card.text)).toEqual(
      [...profile.strengths, ...profile.frictions].map((card) => card.headline),
    );
    expect(items?.advice).toBe(profile.advice.join("\n"));
  });

  // 닉네임이 없는 결과라 기본 이름도 en 이다. 카드 문장과 조언 어디에도 한글이 남으면 안 된다.
  it("en 으로 부르면 카드 문장과 조언에 한글이 없고 한국어 항목과 문장이 다르다", async () => {
    putMatch("m1", "ra", "rb");
    putReading("ra", WITH_GENDER);
    putReading("rb", OTHER_WITH_GENDER);

    const en = await getMatchPaidItemsSource().items("m1", "en");
    const ko = await getMatchPaidItemsSource().items("m1");

    expect(en?.cards.length).toBeGreaterThan(0);
    expect([...(en?.cards.map((card) => card.text) ?? []), en?.advice ?? ""].join("\n")).not.toMatch(/[가-힣]/);
    expect(en?.advice).not.toBe(ko?.advice);
  });
});
