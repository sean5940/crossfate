// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { SmokeMarkerCheckResult } from "../handle-check";

const handleSmokeMarkerCheck = vi.fn<(request: Request) => Promise<SmokeMarkerCheckResult>>();

vi.mock("@/server/smoke-marker/handle-check", () => ({
  handleSmokeMarkerCheck: (request: Request) => handleSmokeMarkerCheck(request),
}));

import { POST } from "../../../app/api/smoke-markers/check/route";

const request = () => new Request("https://smoke-target.test/api/smoke-markers/check", { method: "POST" });

beforeEach(() => {
  handleSmokeMarkerCheck.mockReset();
});

describe("POST /api/smoke-markers/check", () => {
  it("판정이 200 이면 표지 없는 아이디 목록을 JSON 본문으로 낸다", async () => {
    handleSmokeMarkerCheck.mockResolvedValue({ status: 200, unmarked: ["b", "a"] });

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ unmarked: ["b", "a"] });
  });

  it.each([400, 404, 500] as const)("판정이 %i 이면 같은 상태 코드와 빈 본문을 낸다", async (status) => {
    handleSmokeMarkerCheck.mockResolvedValue({ status });

    const response = await POST(request());

    expect(response.status).toBe(status);
    expect(await response.text()).toBe("");
  });
});
