// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

const calls: string[] = [];

vi.mock("@/lib/store", () => ({
  saveReading: vi.fn(async () => ({ id: "newres1" })),
  deleteReading: vi.fn(async (id: string) => {
    calls.push(`deleteReading:${id}`);
  }),
}));

vi.mock("@/server/smoke-marker/smoke-marker-source", () => ({
  getRequestSmokeMarker: vi.fn(async () => null),
}));

vi.mock("../on-result-deleted", () => ({
  onResultDeleted: vi.fn(async (id: string) => {
    calls.push(`onResultDeleted:${id}`);
  }),
}));

import { saveReading } from "@/lib/store";
import { getRequestSmokeMarker } from "@/server/smoke-marker/smoke-marker-source";

import { onResultDeleted } from "../on-result-deleted";
import { getResultCreator, parseJoinInput } from "../result-creator";

function formOf(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

describe("parseJoinInput", () => {
  it("한 사람 분 날짜·시각·성별을 읽어 계산 입력을 낸다", () => {
    const input = parseJoinInput(
      formOf({ date: "1990-05-17", time: "08:30", gender: "female", locale: "ko" }),
    );

    expect(input).toMatchObject({ date: "1990-05-17", time: "08:30", gender: "female" });
  });

  it("날짜 칸이 비어 있으면 null 이다", () => {
    expect(parseJoinInput(formOf({ time: "08:30" }))).toBeNull();
  });

  it("미래 날짜면 null 이다", () => {
    expect(parseJoinInput(formOf({ date: "2999-01-01" }))).toBeNull();
  });

  it("둘째 사람 칸을 함께 보내도 첫 사람 값만 읽는다", () => {
    const input = parseJoinInput(
      formOf({ date: "1990-05-17", date2: "1985-01-02", gender2: "male", time2: "01:00" }),
    );

    expect(input).toMatchObject({ date: "1990-05-17" });
    expect(input).not.toHaveProperty("gender");
  });
});

describe("getResultCreator", () => {
  beforeEach(() => {
    calls.length = 0;
    vi.stubEnv("OWNER_SECRET", "test-owner-secret");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("결과를 만들면 새 결과 id 와 그 결과의 소유 쿠키 한 줄을 낸다", async () => {
    const input = parseJoinInput(formOf({ date: "1990-05-17" }))!;

    const { resultId, setCookie } = await getResultCreator().create(input, "ko");

    expect(resultId).toBe("newres1");
    expect(saveReading).toHaveBeenLastCalledWith(input, undefined, null);
    expect(setCookie).toMatch(/^own_newres1=[A-Za-z0-9_-]+; /);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie.match(/own_/g)).toHaveLength(1);
  });

  it("표지가 있는 요청으로 결과를 만들면 저장이 그 표지를 셋째 인자로 받는다", async () => {
    const marker = { runId: "20261115T000000Z-ab12cd" };
    vi.mocked(getRequestSmokeMarker).mockResolvedValueOnce(marker);
    const input = parseJoinInput(formOf({ date: "1990-05-17" }))!;

    await getResultCreator().create(input, "ko");

    expect(saveReading).toHaveBeenLastCalledWith(input, undefined, marker);
  });

  it("보상으로 지우면 결과를 지운 뒤에 그룹 정리를 부른다", async () => {
    await getResultCreator().remove("r9");

    expect(calls).toEqual(["deleteReading:r9", "onResultDeleted:r9"]);
  });

  it("그룹 정리가 던져도 보상은 끝까지 간다", async () => {
    vi.mocked(onResultDeleted).mockRejectedValueOnce(new Error("정리 실패"));
    vi.spyOn(console, "error").mockImplementationOnce(() => undefined);

    await expect(getResultCreator().remove("r9")).resolves.toBeUndefined();
  });
});
