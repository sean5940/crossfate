import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "../../i18n/messages";
import { submitMatch, submitReading } from "../birth-submit";

const saveReading = vi.fn();
const saveMatch = vi.fn();

vi.mock("@/server/smoke-marker/smoke-marker-source", () => ({
  getRequestSmokeMarker: async () => null,
}));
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

const EN_NOTICE_13 = "Readings are only available for people aged 13 or older. Please check the date of birth.";

// 시계는 2026-11-20 정오(KST)다. BORN_13 은 만 13번째 생일 당일이고 BORN_12 는 생일 하루 전이다.
// BORN_AGE_13_KO 는 만 14번째 생일을 하루 앞둔 날짜다.
const BORN_13 = "2013-11-20";
const BORN_12 = "2013-11-21";
const BORN_AGE_13_KO = "2012-11-21";
const TOMORROW = "2026-11-21";

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-20T12:00:00+09:00"));
  let seq = 0;
  saveReading.mockImplementation(async () => ({ id: `r${++seq}` }));
  saveMatch.mockImplementation(async () => ({ kind: "created", matchId: "m1", partnerId: "r1" }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("기본 설정에서 생년월일 제출", () => {
  it("ko 폼에서 만 14번째 생일 하루 전 날짜도 결과가 된다", async () => {
    const result = await submitReading(form({ locale: "ko", date: BORN_AGE_13_KO, time: "08:30" }));

    expect(result.ok).toBe(true);
    expect(saveReading).toHaveBeenCalledTimes(1);
  });

  it("en 폼에서 만 13번째 생일 당일 날짜는 결과가 된다", async () => {
    const result = await submitReading(form({ locale: "en", date: BORN_13, time: "08:30" }));

    expect(result.ok).toBe(true);
    expect(saveReading).toHaveBeenCalledTimes(1);
  });

  it("en 폼에서 만 12세 날짜는 13세 안내와 날짜 칸 오류를 돌려주고 저장하지 않는다", async () => {
    const result = await submitReading(form({ locale: "en", date: BORN_12, time: "08:30" }));

    expect(result).toEqual({ ok: false, error: EN_NOTICE_13, errorField: "date" });
    expect(saveReading).not.toHaveBeenCalled();
  });

  it("en 폼으로 궁합을 만들 때 만 12세 날짜는 13세 안내를 돌려주고 아무것도 저장하지 않는다", async () => {
    const result = await submitMatch(form({ locale: "en", inviterId: "inv", date: BORN_12, time: "10:00" }));

    expect(result).toEqual({ ok: false, error: EN_NOTICE_13, errorField: "date" });
    expect(saveReading).not.toHaveBeenCalled();
    expect(saveMatch).not.toHaveBeenCalled();
  });

  it("ko 폼으로 궁합을 만들 때 만 13세 날짜는 결과가 된다", async () => {
    const result = await submitMatch(form({ locale: "ko", inviterId: "inv", date: BORN_AGE_13_KO, time: "10:00" }));

    expect(result).toEqual({ ok: true, id: "m1", path: "/match/m1", created: true });
  });
});

describe("두 언어판 기준 나이를 14로 둔 설정에서 생년월일 제출", () => {
  beforeEach(() => {
    vi.stubEnv("AGE_GATE_KO", "14");
    vi.stubEnv("AGE_GATE_EN", "14");
  });

  it("ko 폼에서 만 13세 날짜는 이 에픽 전 거절 문구 그대로 나온다", async () => {
    const result = await submitReading(form({ locale: "ko", date: BORN_AGE_13_KO, time: "08:30" }));

    expect(result).toEqual({ ok: false, error: getMessages("ko").ui.errors.underAge, errorField: "date" });
    expect(saveReading).not.toHaveBeenCalled();
  });

  it("en 폼에서 만 13세 날짜는 이 에픽 전 영어 거절 문구 그대로 나온다", async () => {
    const result = await submitReading(form({ locale: "en", date: BORN_AGE_13_KO, time: "08:30" }));

    expect(result).toEqual({ ok: false, error: getMessages("en").ui.errors.underAge, errorField: "date" });
  });

  it("ko 폼으로 궁합을 만들 때 만 13세 날짜는 거절 문구가 나오고 저장하지 않는다", async () => {
    const result = await submitMatch(form({ locale: "ko", inviterId: "inv", date: BORN_AGE_13_KO, time: "10:00" }));

    expect(result).toEqual({ ok: false, error: getMessages("ko").ui.errors.underAge, errorField: "date" });
    expect(saveReading).not.toHaveBeenCalled();
  });

  it("ko 폼에서 내일 태어난 날짜는 나이 거절 문구로 나온다", async () => {
    const result = await submitReading(form({ locale: "ko", date: TOMORROW, time: "08:30" }));

    expect(result).toEqual({ ok: false, error: getMessages("ko").ui.errors.underAge, errorField: "date" });
  });
});

describe("기준 나이가 없는 ko 판에서 미래 생년월일", () => {
  it("내일 태어난 날짜는 날짜 형식 오류로 거절하고 저장하지 않는다", async () => {
    const result = await submitReading(form({ locale: "ko", date: TOMORROW, time: "08:30" }));

    expect(result).toEqual({ ok: false, error: getMessages("ko").ui.errors.badDate, errorField: "date" });
    expect(saveReading).not.toHaveBeenCalled();
  });

  it("연도 범위를 넘긴 날짜는 날짜 형식 오류로 거절한다", async () => {
    const result = await submitReading(form({ locale: "ko", date: "2999-01-01", time: "08:30" }));

    expect(result).toEqual({ ok: false, error: getMessages("ko").ui.errors.badDate, errorField: "date" });
  });

  it("오늘 태어난 날짜는 결과가 된다", async () => {
    const result = await submitReading(form({ locale: "ko", date: "2026-11-20", time: "08:30" }));

    expect(result.ok).toBe(true);
  });
});
