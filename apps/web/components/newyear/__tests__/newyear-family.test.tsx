// @vitest-environment jsdom
/** 가족 띠·삼재 화면의 입력과 표, 넣은 값이 밖으로 새지 않는지를 본다. 출생 정보는 모두 지어낸 값이다. */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NewyearFamily } from "@/components/newyear/NewyearFamily";
import { newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { trackEvent } from "@/lib/analytics/client";
import { familySigns } from "@/server/newyear/family-signs";
import type { NewyearLocale } from "@/server/newyear/texts";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("@/lib/analytics/client", async (original) => ({
  ...(await original<typeof import("@/lib/analytics/client")>()),
  trackEvent: vi.fn(),
}));

const fetchSpy = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", fetchSpy);
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  fetchSpy.mockClear();
  vi.mocked(trackEvent).mockClear();
});

const copy = newyearFamilyCopy("ko");
const open = (locale: NewyearLocale = "ko") => render(<NewyearFamily locale={locale} signs={familySigns(locale)} />);
const years = (locale: NewyearLocale = "ko") => screen.getAllByLabelText<HTMLInputElement>(newyearFamilyCopy(locale).yearField);
const names = (locale: NewyearLocale = "ko") => screen.getAllByLabelText<HTMLInputElement>(newyearFamilyCopy(locale).nameField);
const type = (input: HTMLElement | undefined, value: string) => fireEvent.change(input!, { target: { value } });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("입력", () => {
  it("두 명으로 열고 여덟 명까지 늘리며 두 명 밑으로는 줄이지 못한다", () => {
    open();
    expect(years()).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "1번째 사람 지우기" })).toBeNull();
    for (let i = 0; i < 6; i += 1) press(copy.add);
    expect(years()).toHaveLength(8);
    expect(document.activeElement).toBe(names()[7]);
    expect(screen.queryByRole("button", { name: copy.add })).toBeNull();
    expect(screen.getByText(copy.full)).toBeTruthy();
    for (let i = 0; i < 6; i += 1) press("1번째 사람 지우기");
    expect(years()).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "1번째 사람 지우기" })).toBeNull();
  });

  it.each([
    ["th", "2530", "เกิดปี 2530"],
    ["zh-hant", "076", "1987\u5e74\u751f"],
  ] as const)("%s 는 그 나라의 해를 서기로 바꿔 보이고 표에는 그 나라가 앞에 적는 해를 적는다", (locale, typed, born) => {
    open(locale);
    for (const input of years(locale)) type(input, typed);
    expect(years(locale).map((input) => input.value)).toEqual(["1987", "1987"]);
    press(newyearFamilyCopy(locale).submit);
    expect(screen.getAllByText(born)).toHaveLength(2);
  });

  it("지운 줄만 빠지고 남은 값은 그대로다", () => {
    open();
    press(copy.add);
    type(years()[0], "1958");
    type(years()[1], "1961");
    type(years()[2], "1987");
    press("2번째 사람 지우기");
    expect(years().map((input) => input.value)).toEqual(["1958", "1987"]);
  });

  it("틀린 칸마다 까닭을 잇고 첫 칸으로 옮기며 표는 내지 않는다", () => {
    open();
    type(years()[0], "1958");
    type(years()[1], "2030");
    press(copy.submit);
    const wrong = years()[1]!;
    expect(wrong.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(wrong.getAttribute("aria-describedby")!)?.textContent).toBe(copy.errors.birth_after_target);
    expect(document.activeElement).toBe(wrong);
    expect(screen.queryByRole("table")).toBeNull();
    expect(trackEvent).not.toHaveBeenCalledWith("newyear_family_result", expect.anything());
  });

  it("틀린 줄을 지우면 오류 안내도 사라진다", () => {
    open();
    press(copy.add);
    type(years()[0], "1958");
    type(years()[1], "1961");
    press(copy.submit);
    expect(screen.getByRole("alert")).toBeTruthy();
    press("3번째 사람 지우기");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("표", () => {
  it.each([
    ["ko", ["할머니", "1939년생", "토끼띠", "날삼재"], ["1958년생", "개띠", "삼재 아님"]],
    ["en", ["할머니", "Born 1939", "Rabbit", "Nal-samjae (outgoing)"], ["Born 1958", "Dog", "Not a samjae year"]],
  ] as const)("%s 는 사람마다 띠와 삼재와 한 줄 글을 보인다", (locale, first, second) => {
    const signs = familySigns(locale);
    open(locale);
    type(names(locale)[0], "할머니");
    type(years(locale)[0], "1939");
    type(years(locale)[1], "1958");
    press(newyearFamilyCopy(locale).submit);

    const groups = within(screen.getByRole("table")).getAllByRole("rowgroup").slice(1);
    expect(groups).toHaveLength(2);
    for (const word of [...first, signs[3]!.line]) expect(groups[0]!.textContent).toContain(word);
    for (const word of [...second, signs[10]!.line]) expect(groups[1]!.textContent).toContain(word);
    expect(document.activeElement?.textContent).toBe(newyearFamilyCopy(locale).resultTitle);
  });

  it("넣은 이름표와 해를 주소·저장소·요청·이벤트에 남기지 않는다", () => {
    const before = window.location.href;
    const { container } = open();
    type(names()[0], "이모");
    type(years()[0], "1958");
    type(years()[1], "1987");
    press(copy.submit);
    expect(screen.getByRole("table")).toBeTruthy();
    expect(window.location.href).toBe(before);
    expect(window.localStorage).toHaveLength(0);
    expect(window.sessionStorage).toHaveLength(0);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(container.querySelectorAll("input[name]")).toHaveLength(0);
    expect(vi.mocked(trackEvent).mock.calls.filter(([name]) => name === "newyear_family_result")).toEqual([
      ["newyear_family_result", { lang: "ko" }],
    ]);
    expect(JSON.stringify(vi.mocked(trackEvent).mock.calls)).not.toMatch(/이모|1958|1987/);
  });
});
