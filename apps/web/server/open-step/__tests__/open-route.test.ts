import { describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/open-step/open/route";

// 잘못된 요청은 저장소와 접근 판정에 닿기 전에 끝나야 한다. 아래 getter 가 불리면 store_failed 500 이 나와 이 시험이 실패한다.
// 모듈 대체는 세 모듈이 끌어오는 D1 바인딩 모듈을 불러오지 않으려는 것이기도 하다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", () => ({
  getReportContentSource: () => ({ report: async () => null }),
}));
vi.mock("@/server/purchases/purchase-store", () => ({
  getPurchaseStore: () => {
    throw new Error("잘못된 요청에서 getPurchaseStore 가 불렸다");
  },
}));
vi.mock("@/server/open-step/report-access", () => ({
  getReportAccess: () => {
    throw new Error("잘못된 요청에서 getReportAccess 가 불렸다");
  },
}));

const openRequest = (body: string) =>
  new Request("http://localhost/api/open-step/open", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });

describe("열어보기 route 의 요청 본문 검사", () => {
  // 정상 요청이 200 과 본문 섹션을 받는 쪽은 인수 시험 TC-open-to-unlock-007 이 양성 대조다.
  // 본문이 JSON 이 아니면 읽기가 던져 route 가 처리하지 못한 오류로 500 이 난다.
  it.each([
    { situation: "요청 본문이 JSON 이 아니면", body: "{" },
    { situation: "요청 본문이 객체인데 subjectId 가 없으면", body: JSON.stringify({ product: "luck-deep" }) },
  ])("$situation 400 과 invalid_input 을 돌려주고 본문 섹션을 싣지 않는다", async ({ body }) => {
    const response = await POST(openRequest(body));

    expect(response.status).toBe(400);
    expect(await response.json()).toStrictEqual({ status: "error", code: "invalid_input" });
  });
});
