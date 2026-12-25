import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { submitReading } from "../birth-submit";

const saveReading = vi.fn();

vi.mock("../ownership", () => ({ grantOwnership: async () => undefined }));
vi.mock("../store", () => ({
  saveReading: (...args: unknown[]) => saveReading(...args),
  saveMatch: async () => ({ id: "m1" }),
}));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  saveReading.mockImplementation(async () => ({ id: "r1" }));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("시작 표시가 담긴 생년월일 제출", () => {
  it("해외 판매 스위치가 켜져 있어도 한국어 그룹 시작은 접두어 없는 결과 주소에 start 를 붙인다", async () => {
    const result = await submitReading(form({ locale: "ko", date: "1990-05-17", time: "08:30", start: "group" }));

    expect(result).toEqual({ ok: true, id: "r1", path: "/result/r1?start=group" });
  });

  it("궁합 시작은 결과를 거치지 않고 그 언어의 내 초대 화면으로 간다", async () => {
    const result = await submitReading(form({ locale: "en", date: "1990-05-17", time: "08:30", start: "match" }));

    expect(result).toEqual({ ok: true, id: "r1", path: "/en/invite/r1" });
    expect(await submitReading(form({ locale: "ko", date: "1990-05-17", time: "08:30", start: "match" }))).toMatchObject({ path: "/invite/r1" });
  });

  it("영어 그룹 시작은 /en 결과 주소에 start 를 붙인다", async () => {
    const result = await submitReading(form({ locale: "en", date: "1990-05-17", time: "08:30", start: "group" }));

    expect(result).toEqual({ ok: true, id: "r1", path: "/en/result/r1?start=group" });
  });

  it("영어에서 알 수 없는 값이나 값이 없으면 이 에픽 전 주소를 그대로 쓴다", async () => {
    for (const start of ["admin", undefined]) {
      const fields = { locale: "en", date: "1990-05-17", time: "08:30" };
      const result = await submitReading(form(start === undefined ? fields : { ...fields, start }));

      expect(result).toEqual({ ok: true, id: "r1", path: "/en/result/r1" });
    }
  });

  it("시작 표시가 없는 한국어 제출은 스위치가 켜져 있어도 접두어 없는 주소를 쓴다", async () => {
    const result = await submitReading(form({ locale: "ko", date: "1990-05-17", time: "08:30" }));

    expect(result).toEqual({ ok: true, id: "r1", path: "/result/r1" });
  });

  it("날짜가 틀리면 시작 표시가 있어도 저장하지 않고 오류를 돌려준다", async () => {
    const result = await submitReading(form({ locale: "ko", date: "not-a-date", time: "08:30", start: "group" }));

    expect(result.ok).toBe(false);
    expect(saveReading).not.toHaveBeenCalled();
  });
});
