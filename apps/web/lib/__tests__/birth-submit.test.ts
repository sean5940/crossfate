import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "../../i18n/messages";
import { submitMatch, submitReading } from "../birth-submit";

const saveReading = vi.fn();
const saveMatch = vi.fn();

vi.mock("../ownership", () => ({ grantOwnership: async () => undefined }));
vi.mock("../store", () => ({
  saveReading: (...args: unknown[]) => saveReading(...args),
  saveMatch: (...args: unknown[]) => saveMatch(...args),
}));

function form(fields: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
}

const HANGUL = /[가-힣]/;

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  let seq = 0;
  saveReading.mockImplementation(async () => ({ id: `r${++seq}` }));
  saveMatch.mockImplementation(async () => ({ id: "m1" }));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("생년월일 제출", () => {
  it("영어 폼으로 결과를 만들면 이동 경로가 /en/result/<id> 이다", async () => {
    const result = await submitReading(form({ locale: "en", date: "1990-05-17", time: "08:30" }));

    expect(result).toEqual({ ok: true, id: "r1", path: "/en/result/r1" });
  });

  it("영어 폼에 날짜가 틀리면 영어 오류 문구와 틀린 칸을 돌려주고 저장하지 않는다", async () => {
    const result = await submitReading(form({ locale: "en", date: "not-a-date", time: "08:30" }));

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).not.toBe("");
    expect(HANGUL.test(result.error)).toBe(false);
    expect(Object.values(getMessages("en").ui.errors)).toContain(result.error);
    expect(result.errorField).toBe("date");
    expect(saveReading).not.toHaveBeenCalled();
  });

  it("영어 폼으로 궁합을 만들면 이동 경로가 /en/match/<id> 이다", async () => {
    const result = await submitMatch(form({ locale: "en", inviterId: "inv", date: "1992-11-03", time: "10:00" }));

    expect(result).toEqual({ ok: true, id: "m1", path: "/en/match/m1" });
    expect(saveMatch).toHaveBeenCalledWith("inv", "r1");
  });

  it("초대한 쪽 아이디가 없으면 날짜가 맞아도 궁합을 만들지 않고 초대 오류를 낸다", async () => {
    const result = await submitMatch(form({ locale: "en", date: "1992-11-03", time: "10:00" }));

    expect(result).toEqual({ ok: false, error: getMessages("en").ui.errors.badInvite });
    expect(saveReading).not.toHaveBeenCalled();
  });
});
