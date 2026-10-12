import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { getReportAccess } from "../report-access";

// 저장소에 있는 결과 아이디와 궁합은 아래 홀더에 넣은 것이 전부다. 비워 두면 저장소에 아무것도 없는 상태다.
const stored = vi.hoisted(() => ({
  readingIds: new Set<string>(),
  matches: new Map<string, { a: string; b: string }>(),
}));

// 저장소만 바꾼다. 모듈 대체는 저장소가 끌어오는 D1 바인딩 모듈을 불러오지 않으려는 것이기도 하다.
vi.mock("@/lib/store", () => ({
  getReading: async (id: string) => (stored.readingIds.has(id) ? { id } : null),
  getMatch: async (id: string) => {
    const match = stored.matches.get(id);
    return match ? { id, ...match } : null;
  },
}));

const request = new Request("http://localhost/api/open-step/open", { method: "POST" });

interface AccessCase {
  situation: string;
  product: PremiumProduct;
  subjectId: string;
  readingIds: string[];
  match?: { a: string; b: string };
  outcome: "허용한다" | "막는다";
}

const CASES: AccessCase[] = [
  {
    situation: "인생 흐름 결과가 저장돼 있으면",
    product: "luck-deep",
    subjectId: "r1",
    readingIds: ["r1"],
    outcome: "허용한다",
  },
  {
    situation: "인생 흐름 결과가 저장소에 없으면",
    product: "luck-deep",
    subjectId: "r1",
    readingIds: [],
    outcome: "막는다",
  },
  {
    situation: "저장된 궁합이 없으면",
    product: "match-deep",
    subjectId: "m1",
    readingIds: ["ra", "rb"],
    outcome: "막는다",
  },
  {
    situation: "궁합의 첫째 결과가 없으면",
    product: "match-deep",
    subjectId: "m1",
    readingIds: ["rb"],
    match: { a: "ra", b: "rb" },
    outcome: "막는다",
  },
  {
    situation: "궁합의 둘째 결과가 없으면",
    product: "match-deep",
    subjectId: "m1",
    readingIds: ["ra"],
    match: { a: "ra", b: "rb" },
    outcome: "막는다",
  },
  {
    situation: "궁합과 두 결과가 모두 저장돼 있으면",
    product: "match-deep",
    subjectId: "m1",
    readingIds: ["ra", "rb"],
    match: { a: "ra", b: "rb" },
    outcome: "허용한다",
  },
];

beforeEach(() => {
  stored.readingIds.clear();
  stored.matches.clear();
});

describe("리포트 접근 판정", () => {
  // 기존 결과·궁합 페이지는 대상이 저장소에 있으면 본문을 그린다. 쿠키와 구매 여부는 보지 않는다.
  // 막는 쪽 네 행은 서로 다른 분기를 따로 확인한다. 궁합의 첫째·둘째 결과는 한쪽만 확인하는 구현을 잡으려고 방향을 나눴다.
  it.each(CASES)("$situation 접근을 $outcome", async ({ product, subjectId, readingIds, match, outcome }) => {
    readingIds.forEach((id) => stored.readingIds.add(id));
    if (match) stored.matches.set(subjectId, match);

    await expect(getReportAccess().canView(product, subjectId, request)).resolves.toBe(outcome === "허용한다");
  });
});
