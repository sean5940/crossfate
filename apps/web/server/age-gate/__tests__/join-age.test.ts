// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/store", () => ({ saveReading: vi.fn(), deleteReading: vi.fn() }));
vi.mock("@/server/smoke-marker/smoke-marker-source", () => ({
  getRequestSmokeMarker: vi.fn(async () => null),
}));
vi.mock("@/server/groups/on-result-deleted", () => ({ onResultDeleted: vi.fn() }));

import { parseJoinInput } from "@/server/groups/result-creator";

function formOf(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

// 시계는 2026-11-20 정오(KST)다. 13번째 생일 당일은 2013-11-20 이고 그 하루 뒤 출생은 만 12세다.
const BORN_13 = "2013-11-20";
const BORN_12 = "2013-11-21";
const BORN_AGE_13_KO = "2012-11-21";
const TOMORROW = "2026-11-21";

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-20T12:00:00+09:00"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("기본 설정에서 그룹 참여 입력", () => {
  it("ko 폼에서 만 13세 날짜도 계산 입력이 된다", () => {
    expect(parseJoinInput(formOf({ locale: "ko", date: BORN_AGE_13_KO }))).toMatchObject({ date: BORN_AGE_13_KO });
  });

  it("en 폼에서 만 13번째 생일 당일은 계산 입력이 된다", () => {
    expect(parseJoinInput(formOf({ locale: "en", date: BORN_13 }))).toMatchObject({ date: BORN_13 });
  });

  it("en 폼에서 만 12세 날짜는 null 이다", () => {
    expect(parseJoinInput(formOf({ locale: "en", date: BORN_12 }))).toBeNull();
  });

  it("ko 폼에서 내일 태어난 날짜는 null 이다", () => {
    expect(parseJoinInput(formOf({ locale: "ko", date: TOMORROW }))).toBeNull();
  });
});

describe("두 언어판 기준 나이를 14로 둔 설정에서 그룹 참여 입력", () => {
  beforeEach(() => {
    vi.stubEnv("AGE_GATE_KO", "14");
    vi.stubEnv("AGE_GATE_EN", "14");
  });

  it("ko 폼에서 만 13세 날짜는 null 이다", () => {
    expect(parseJoinInput(formOf({ locale: "ko", date: BORN_AGE_13_KO }))).toBeNull();
  });

  it("en 폼에서 만 13세 날짜는 null 이다", () => {
    expect(parseJoinInput(formOf({ locale: "en", date: BORN_AGE_13_KO }))).toBeNull();
  });

  it("언어 칸이 비어 있으면 기본 언어 기준으로 만 13세 날짜를 거절한다", () => {
    expect(parseJoinInput(formOf({ date: BORN_AGE_13_KO }))).toBeNull();
  });

  it("만 14번째 생일 당일은 계산 입력이 된다", () => {
    expect(parseJoinInput(formOf({ locale: "ko", date: "2012-11-20" }))).toMatchObject({ date: "2012-11-20" });
  });
});
