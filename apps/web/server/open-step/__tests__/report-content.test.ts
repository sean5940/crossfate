import { afterEach, describe, expect, it, vi } from "vitest";

import {
  loadMatchPaidItems,
  loadReportOutline,
  loadReportSectionTitles,
  loadReportSections,
  ReportUnavailableError,
} from "../report-content";
import type { MatchPaidItems, ReportContent } from "../report-content";

// 리포트 원천은 이 홀더가 든 리포트를 그대로 돌려준다. 비워 두면 원천에 리포트가 없는 상태다.
// 궁합 유료 항목 원천은 `paidItems.subjectId` 로 읽을 때만 `paidItems.items` 를 돌려주고 다른 id 에는 null 을 돌려준다.
const source = vi.hoisted(() => ({ report: null as ReportContent | null }));
const paidItems = vi.hoisted(() => ({ subjectId: "m-1", items: null as MatchPaidItems | null }));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", () => ({
  getReportContentSource: () => ({ report: async () => source.report }),
}));
vi.mock("@/server/open-step/match-paid-items-source", () => ({
  getMatchPaidItemsSource: () => ({
    items: async (subjectId: string) => (subjectId === paidItems.subjectId ? paidItems.items : null),
  }),
}));

const FIRST_BODY = "첫 구간 본문에만 들어 있는 문장이다.";
const SECOND_BODY = "둘째 구간 본문에만 들어 있는 문장이다.";

// 원천이 여분 칸(hidden)을 실어도 밖으로 나가면 안 되므로 섹션에 일부러 한 칸을 더 둔다.
function reportWithBodies(): ReportContent {
  const sections = [
    { title: "0~9세", body: FIRST_BODY, hidden: "원천만 아는 칸" },
    { title: "10~19세", body: SECOND_BODY, hidden: "원천만 아는 칸" },
  ];
  return { title: "열 해 구간 리포트", sections };
}

const MATCH_ITEMS: MatchPaidItems = {
  score: 66,
  cards: [
    { kind: "strength", text: "서로의 속도를 기다려 줍니다" },
    { kind: "friction", text: "쉬는 방식이 달라 부딪힙니다" },
  ],
  advice: "먼저 말을 꺼내 보세요\n답을 서두르지 마세요",
};

afterEach(() => {
  source.report = null;
  paidItems.items = null;
});

describe("리포트 내용 읽기", () => {
  // 열기 전 화면은 이 개요만 받는다. 개요에 본문이 한 줄이라도 실리면 열지 않은 사람에게 유료 본문이 나간다.
  // 본문이 나가는 쪽의 짝은 본문 읽기 시험이 보인다(같은 리포트에서 본문을 돌려준다).
  it("섹션에 본문이 있어도 개요는 제목과 목차 두 칸만 가지고 본문 문장은 담지 않는다", async () => {
    source.report = reportWithBodies();

    const outline = await loadReportOutline("luck-deep", "s-1");

    expect(Object.keys(outline).sort()).toStrictEqual(["title", "toc"]);
    const serialized = JSON.stringify(outline);
    expect(serialized).not.toContain(FIRST_BODY);
    expect(serialized).not.toContain(SECOND_BODY);
  });

  // 목차와 제목 읽기가 다르면 열기 전에 본 목차와 연 뒤 제목이 어긋난다.
  it("섹션 제목 읽기는 개요의 목차와 같은 제목을 같은 순서로 돌려준다", async () => {
    source.report = reportWithBodies();

    const outline = await loadReportOutline("luck-deep", "s-1");
    const titles = await loadReportSectionTitles("luck-deep", "s-1");

    expect(outline.toc).toStrictEqual(["0~9세", "10~19세"]);
    expect(titles).toStrictEqual(outline.toc);
  });

  // 연 뒤 응답에 원천의 내부 칸이 섞이지 않게 제목과 본문만 복사해 돌려준다.
  it("본문 읽기는 원천 섹션에 여분 칸이 있어도 제목과 본문 두 칸만 돌려준다", async () => {
    source.report = reportWithBodies();

    const sections = await loadReportSections("luck-deep", "s-1");

    expect(sections).toStrictEqual([
      { title: "0~9세", body: FIRST_BODY },
      { title: "10~19세", body: SECOND_BODY },
    ]);
  });

  // 결과를 지웠거나 성별이 없어 리포트를 못 만들면 원천은 null 을 준다.
  // 빈 제목·빈 목차로 물러서면 열기 전 화면이 빈 목차를 그리므로 오류로 알려야 한다.
  // 제목 읽기는 개요 읽기를 그대로 부르므로 원천을 읽는 두 입구(개요·본문)만 본다.
  it.each([
    ["개요 읽기", loadReportOutline],
    ["본문 읽기", loadReportSections],
  ] as const)("원천에 리포트가 없으면 %s 가 ReportUnavailableError 로 거절된다", async (_name, load) => {
    source.report = null;

    await expect(load("match-deep", "m-1")).rejects.toBeInstanceOf(ReportUnavailableError);
  });
});

describe("궁합 유료 항목 읽기", () => {
  // 연 뒤 응답은 이 값을 그대로 싣는다. 원천에 다른 궁합 id 를 넘기면 원천이 null 을 돌려줘 이 시험이 실패한다.
  it("원천이 그 궁합의 유료 항목을 주면 같은 항목을 돌려준다", async () => {
    paidItems.items = MATCH_ITEMS;

    const items = await loadMatchPaidItems("m-1");

    expect(items).toStrictEqual(MATCH_ITEMS);
  });

  // 궁합이나 결과가 없으면 원천이 null 을 돌려준다. 빈 항목 객체로 물러서면 점수가 있는 항목처럼 읽히므로 null 을 그대로 돌려줘야 한다.
  it("원천에 그 궁합의 유료 항목이 없으면 null 을 돌려준다", async () => {
    paidItems.items = null;

    const items = await loadMatchPaidItems("m-1");

    expect(items).toBeNull();
  });
});
