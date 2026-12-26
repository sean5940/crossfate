// @vitest-environment jsdom
/** 이 탭에 둔 신년 입력을 어떤 때 읽고 어떤 때 버리는지 본다. 날짜는 모두 지어낸 것이다. */
import { afterEach, describe, expect, it, vi } from "vitest";

import { readCarriedBirth, readStoredNewyearInput } from "@/lib/newyear/stored-input";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";

const SOLAR = { mode: "date", calendar: "solar", year: "1991", month: "4", day: "7", leap: false };
const store = (value: unknown) => window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify(value));

afterEach(() => {
  vi.restoreAllMocks();
  window.sessionStorage.clear();
});

describe("생년월일 폼에 옮길 값", () => {
  it("양력은 날짜 칸이 다듬는 꼴로 낸다", () => {
    store(SOLAR);
    expect(readCarriedBirth("ko")).toEqual({ date: "1991.04.07", calendar: "solar", leap: false });
  });

  it("음력 윤달을 그대로 옮기고 양력에 남은 윤달 표시는 버린다", () => {
    store({ ...SOLAR, calendar: "lunar", month: "5", leap: true });
    expect(readCarriedBirth("ko")).toEqual({ date: "1991.05.07", calendar: "lunar", leap: true });
    store({ ...SOLAR, leap: true });
    expect(readCarriedBirth("ko")?.leap).toBe(false);
  });

  it("태어난 해만 넣었으면 옮기지 않는다", () => {
    store({ mode: "year", year: "1991" });
    expect(readStoredNewyearInput("ko")).toEqual({ mode: "year", year: "1991" });
    expect(readCarriedBirth("ko")).toBeNull();
  });

  it.each([
    ["없는 날", { ...SOLAR, month: "2", day: "30" }],
    ["폼이 받지 않는 음력 날", { ...SOLAR, calendar: "lunar", month: "2", day: "30" }],
    ["범위 밖의 달", { ...SOLAR, month: "13" }],
    ["숫자가 아닌 해", { ...SOLAR, year: "abcd" }],
    ["받지 않는 해", { ...SOLAR, year: "1800" }],
    ["빈 날", { ...SOLAR, day: "" }],
  ])("%s은 옮기지 않는다", (_, value) => {
    store(value);
    expect(readCarriedBirth("ko")).toBeNull();
  });
});

describe("저장된 값의 모양", () => {
  it.each([
    ["빈 값", "null"],
    ["깨진 글", "{"],
    ["글자", '"1991"'],
    ["모르는 방식", JSON.stringify({ ...SOLAR, mode: "week" })],
    ["모르는 달력", JSON.stringify({ ...SOLAR, calendar: "maya" })],
    ["숫자로 담은 달", JSON.stringify({ ...SOLAR, month: 4 })],
  ])("%s이면 읽지 않는다", (_, raw) => {
    window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, raw);
    expect(readStoredNewyearInput("ko")).toBeNull();
    expect(readCarriedBirth("ko")).toBeNull();
  });

  it("담은 것이 없으면 null 이다", () => {
    expect(readCarriedBirth("ko")).toBeNull();
  });

  it("저장소가 막혔으면 예외 없이 null 이다", () => {
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
      throw new DOMException("막힘", "SecurityError");
    });
    expect(readStoredNewyearInput("ko")).toBeNull();
    expect(readCarriedBirth("ko")).toBeNull();
  });

  it("동의를 받는 언어에서는 동의한 입력만 읽는다", () => {
    store(SOLAR);
    expect(readCarriedBirth("vi")).toBeNull();
    store({ ...SOLAR, consents: ["consentProcessing", "consentTransfer"] });
    expect(readCarriedBirth("vi")?.date).toBe("1991.04.07");
  });
});
