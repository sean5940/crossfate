// @vitest-environment node
/**
 * 무료 열기 때 상세 자리에 펼칠 풀이를 고르는 순서를 본다(UX-epic-20261220-03, ADR-0069 2.8).
 * 리포트 내용 포트와 올해 풀이 본문은 대역이다. 리포트가 있으면 그것을, 없으면 한국어 결과만 올해 풀이를 쓴다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ReportContent } from "@/server/open-step/report-content-source";

const fake = vi.hoisted(() => ({
  report: null as ReportContent | null,
  yearBody: null as { product: string; sections: { title: string; body: string }[] } | null,
  reportCalls: [] as unknown[][],
}));

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", () => ({
  getReportContentSource: () => ({
    report: async (...args: unknown[]) => {
      fake.reportCalls.push(args);
      return fake.report;
    },
  }),
}));
vi.mock("@/server/fortune-calendar/deep-content", () => ({
  loadPeriodDeepBody: async () => fake.yearBody,
}));

import { loadFreeOpenReport } from "../free-open-report";

const NOW = new Date("2026-12-21T03:00:00.000Z");

beforeEach(() => {
  fake.report = null;
  fake.yearBody = null;
  fake.reportCalls = [];
});

describe("무료 열기 풀이 고르기", () => {
  it("리포트가 있으면 그 제목과 본문 있는 섹션만 낸다", async () => {
    fake.report = {
      title: "인생 흐름 상세",
      sections: [
        { title: "일", body: "회의에서 먼저 말을 꺼낸다." },
        { title: "빈 섹션", body: "  " },
      ],
    };

    const content = await loadFreeOpenReport("luck-deep", "r-1", NOW, "ko");

    expect(content).toEqual({ title: "인생 흐름 상세", sections: [{ title: "일", body: "회의에서 먼저 말을 꺼낸다." }] });
    expect(fake.reportCalls).toEqual([["luck-deep", "r-1", "ko"]]);
  });

  it("한국어 결과에 리포트가 없으면 올해 자세한 풀이 섹션을 대신 낸다", async () => {
    fake.yearBody = { product: "year-deep", sections: [{ title: "봄", body: "이사 계획을 세운다." }] };

    const content = await loadFreeOpenReport("luck-deep", "r-1", NOW, "ko");

    expect(content).toEqual({ title: "2026년 자세한 풀이", sections: [{ title: "봄", body: "이사 계획을 세운다." }] });
  });

  it("영어 결과와 궁합은 리포트가 없으면 올해 풀이로 대신하지 않고 빈 섹션을 낸다", async () => {
    fake.yearBody = { product: "year-deep", sections: [{ title: "봄", body: "이사 계획을 세운다." }] };

    const contents = await Promise.all([
      loadFreeOpenReport("luck-deep", "r-1", NOW, "en"),
      loadFreeOpenReport("match-deep", "m-1", NOW, "ko"),
    ]);

    expect(contents).toEqual([
      { title: null, sections: [] },
      { title: null, sections: [] },
    ]);
  });
});
