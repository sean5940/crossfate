import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";
import { fallbackNames } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";
import type { StoredMatch, StoredReading } from "@/lib/store";

import type { ReportContent } from "../report-content";
import { getReportContentSource } from "../report-content-source";

// 저장된 결과와 궁합은 이 홀더가 든 것이 전부다. 비워 두면 저장소에 아무것도 없는 상태다.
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

const ui = getMessages("ko").ui;
const fallback = fallbackNames("ko");

const WITH_GENDER: BirthInput = { date: "1994-03-15", time: "07:20", gender: "female" };
const OTHER_WITH_GENDER: BirthInput = { date: "1991-08-23", time: "19:05", gender: "male" };
const WITHOUT_GENDER: BirthInput = { date: "1994-03-15", time: "07:20" };

function putReading(id: string, input: BirthInput, nickname?: string): void {
  stored.readings.set(id, { id, input, nickname, createdAt: "2026-10-12T00:00:00.000Z" });
}

function putMatch(id: string, a: string, b: string): void {
  stored.matches.set(id, { id, a, b, createdAt: "2026-10-12T00:00:00.000Z" });
}

// 제목이 맞고 섹션이 하나 이상이며 모든 본문에 문장이 들어 있어야 열린 뒤 보여 줄 리포트다.
function expectFilledReport(content: ReportContent | null, title: string): void {
  expect(content?.title).toBe(title);
  expect(content?.sections.length).toBeGreaterThan(0);
  expect(content?.sections.every((section) => section.title !== "" && section.body.trim() !== "")).toBe(true);
}

beforeEach(() => {
  stored.readings.clear();
  stored.matches.clear();
});

describe("인생 흐름 리포트 원천", () => {
  it("저장된 결과가 없으면 리포트가 없다", async () => {
    await expect(getReportContentSource().report("luck-deep", "missing")).resolves.toBeNull();
  });

  // 성별이 없으면 대운 방향을 정할 수 없어 열 해 흐름을 계산하지 못한다. 결과 페이지도 이때 리포트를 만들지 않는다.
  it("성별이 없는 결과는 리포트가 없다", async () => {
    putReading("r1", WITHOUT_GENDER);

    await expect(getReportContentSource().report("luck-deep", "r1")).resolves.toBeNull();
  });

  // 앞의 두 시험은 null 만 보므로 같은 흐름에서 성별이 있으면 리포트가 나오는 양성 대조를 둔다.
  it("성별이 있는 결과는 인생 흐름 제목과 본문이 있는 섹션을 낸다", async () => {
    putReading("r1", WITH_GENDER);

    expectFilledReport(await getReportContentSource().report("luck-deep", "r1"), ui.premium.luckTitle);
  });
});

const HANGUL = /[가-힣]/;

// 제목과 모든 섹션의 제목·본문을 한 문자열로 이어 한글이 한 글자라도 남았는지 본다.
function allText(content: ReportContent | null): string {
  return [content?.title ?? "", ...(content?.sections ?? []).flatMap((section) => [section.title, section.body])].join("\n");
}

describe("리포트 원천의 locale 인자", () => {
  it("인생 흐름 리포트를 en 으로 부르면 영어 제목이고 본문에 한글이 없다", async () => {
    putReading("r1", WITH_GENDER);

    const content = await getReportContentSource().report("luck-deep", "r1", "en");

    expectFilledReport(content, getMessages("en").ui.premium.luckTitle);
    expect(allText(content)).not.toMatch(HANGUL);
  });

  it("궁합 리포트를 en 으로 부르면 영어 제목이고 닉네임이 없어도 본문에 한글이 없다", async () => {
    putMatch("m1", "ra", "rb");
    putReading("ra", WITH_GENDER);
    putReading("rb", OTHER_WITH_GENDER);

    const content = await getReportContentSource().report("match-deep", "m1", "en");

    expectFilledReport(content, getMessages("en").ui.premium.matchTitle);
    expect(allText(content)).not.toMatch(HANGUL);
  });

  // 위 en 시험과 짝이다. locale 을 안 넘기면 기존처럼 한국어가 나와야 en 시험이 인자를 읽고 있음이 드러난다.
  it("locale 을 넘기지 않고 부르면 한국어 제목이다", async () => {
    putReading("r1", WITH_GENDER);

    expectFilledReport(await getReportContentSource().report("luck-deep", "r1"), ui.premium.luckTitle);
  });
});

describe("궁합 리포트 원천", () => {
  it("저장된 궁합이 없으면 리포트가 없다", async () => {
    putReading("ra", WITH_GENDER);
    putReading("rb", OTHER_WITH_GENDER);

    await expect(getReportContentSource().report("match-deep", "missing")).resolves.toBeNull();
  });

  // 결과를 지우면 그 결과를 쓴 궁합도 함께 지워서 한쪽만 남은 궁합은 정상 경로에서 생기지 않는다.
  // 읽는 도중 지워진 경우에 리포트를 만들지 않고 물러서는지 본다.
  it.each([
    { situation: "첫째 결과만 남았으면", present: "ra", input: WITH_GENDER },
    { situation: "둘째 결과만 남았으면", present: "rb", input: OTHER_WITH_GENDER },
  ])("$situation 리포트가 없다", async ({ present, input }) => {
    putMatch("m1", "ra", "rb");
    putReading(present, input);

    await expect(getReportContentSource().report("match-deep", "m1")).resolves.toBeNull();
  });

  it("두 결과가 모두 있는 궁합은 궁합 제목과 본문이 있는 섹션을 낸다", async () => {
    putMatch("m1", "ra", "rb");
    putReading("ra", WITH_GENDER);
    putReading("rb", OTHER_WITH_GENDER);

    expectFilledReport(await getReportContentSource().report("match-deep", "m1"), ui.premium.matchTitle);
  });

  // 페이지는 닉네임이 없으면 기본 이름을 쓴다. 이름이 바뀌거나 두 사람 순서가 뒤집히면 자리 줄에 엉뚱한 사람 이름이 붙는다.
  it.each([
    { situation: "두 결과에 닉네임이 있으면", nickA: "지민", nickB: "현우", nameA: "지민", nameB: "현우" },
    {
      situation: "두 결과에 닉네임이 없으면",
      nickA: undefined,
      nickB: undefined,
      nameA: fallback.first,
      nameB: fallback.second,
    },
  ])("$situation 축 섹션의 자리 줄이 $nameA 다음 $nameB 순서로 나온다", async ({ nickA, nickB, nameA, nameB }) => {
    putMatch("m1", "ra", "rb");
    putReading("ra", WITH_GENDER, nickA);
    putReading("rb", OTHER_WITH_GENDER, nickB);

    const content = await getReportContentSource().report("match-deep", "m1");

    const axisSections = (content?.sections ?? []).filter(
      (section) => section.title !== ui.premium.timing && section.title !== ui.premium.sharedTitle,
    );
    const firstTwoNames = axisSections.map((section) =>
      section.body
        .split("\n")
        .slice(0, 2)
        .map((line) => line.slice(0, line.indexOf(": ")))
        .join("|"),
    );
    expect([...new Set(firstTwoNames)]).toStrictEqual([`${nameA}|${nameB}`]);
  });
});
