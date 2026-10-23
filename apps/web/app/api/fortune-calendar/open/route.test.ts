import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const service = vi.hoisted(() => ({ openPeriodDeep: vi.fn() }));
vi.mock("@/server/fortune-calendar/open-period-deep", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/fortune-calendar/open-period-deep")>()),
  openPeriodDeep: service.openPeriodDeep,
}));

const URL_OF_OPEN = "http://localhost/api/fortune-calendar/open";
const INPUT = { product: "week-deep", subjectId: "m-1", periodKey: "2026-10-12" };

function post(body: string, headers: Record<string, string> = {}): Request {
  return new Request(URL_OF_OPEN, { method: "POST", body, headers });
}

beforeEach(() => {
  service.openPeriodDeep.mockReset();
});

describe("POST /api/fortune-calendar/open", () => {
  it("본문이 JSON 이 아니면 서비스를 부르지 않고 400 invalid_input 으로 답한다", async () => {
    const response = await POST(post("{깨짐"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ status: "error", code: "invalid_input" });
    expect(service.openPeriodDeep).not.toHaveBeenCalled();
  });

  it("본문이 JSON 객체여도 subjectId 가 비었으면 서비스를 부르지 않고 400 으로 답한다", async () => {
    const response = await POST(post(JSON.stringify({ ...INPUT, subjectId: "" })));

    expect(response.status).toBe(400);
    expect(service.openPeriodDeep).not.toHaveBeenCalled();
  });

  it("맞는 본문이면 입력과 쿠키 헤더를 서비스에 넘기고 서비스가 연 결과를 200 으로 답한다", async () => {
    const opened = { status: "opened", body: { product: "year-deep", sections: [] } };
    service.openPeriodDeep.mockResolvedValue(opened);

    const response = await POST(post(JSON.stringify(INPUT), { cookie: "own_r-1=abc" }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(opened);
    expect(service.openPeriodDeep).toHaveBeenCalledWith(INPUT, "own_r-1=abc");
  });

  it("서비스가 열 수 없다는 결과를 내면 409 로 답한다", async () => {
    service.openPeriodDeep.mockResolvedValue({ status: "error", code: "not_openable" });

    const response = await POST(post(JSON.stringify(INPUT)));

    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ status: "error", code: "not_openable" });
  });
});
