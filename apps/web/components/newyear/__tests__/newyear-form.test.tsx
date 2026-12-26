// @vitest-environment jsdom
/** 신년 입력 화면이 틀린 값을 어떻게 알리고 맞는 값을 어디에 두는지 본다. 판정은 실제 서버 액션이 한다. */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { submitNewyearInput } from "@/app/[locale]/newyear/actions";
import { NewyearForm } from "@/components/newyear/NewyearForm";
import { newyearCopy, provideNewyearCopy } from "@/components/newyear/newyear-copy";
import { NewyearMyResult } from "@/components/newyear/NewyearMyResult";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import { newyearClientCopy } from "@/server/newyear/locale-packs";

const push = vi.hoisted(() => vi.fn());
vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push }),
}));

const { form } = newyearCopy("ko");

beforeEach(() => {
  push.mockClear();
  window.sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

function open(submit = submitNewyearInput, props: Partial<ComponentProps<typeof NewyearForm>> = {}) {
  const { container } = render(<NewyearForm locale="ko" submit={submit} {...props} />);
  const ux = (name: string) => container.querySelector<HTMLElement>(`[data-ux-key="ux.newyear_screens.01.${name}"]`);
  const input = (name: string) => ux(`${name}_field`) as HTMLInputElement;
  const fill = (values: Record<string, string>) => {
    for (const [name, value] of Object.entries(values)) fireEvent.change(input(name), { target: { value } });
  };
  const send = async () => {
    await act(async () => {
      fireEvent.click(ux("submit")!);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  };
  const alert = () => container.querySelector('[role="alert"]')?.textContent ?? null;
  return { container, ux, input, fill, send, alert };
}

const stored = () => JSON.parse(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY) ?? "null") as unknown;

describe("불기와 민국 해", () => {
  it.each([
    ["th", "2537"],
    ["zh-hant", "083"],
  ] as const)("%s 해 칸은 다 친 순간 서기로 바뀌고 달과 날은 그대로다", (locale, typed) => {
    provideNewyearCopy(locale, newyearClientCopy(locale)!);
    const { input, fill } = open(submitNewyearInput, { locale });
    fill({ year: typed, month: "3", day: "15" });
    expect([input("year").value, input("month").value, input("day").value]).toEqual(["1994", "3", "15"]);
  });

  it("보내는 값도 서기다", async () => {
    provideNewyearCopy("th", newyearClientCopy("th")!);
    const submit = vi.fn(async () => ({ ok: false as const, errors: {} }));
    const { fill, send } = open(submit, { locale: "th" });
    fill({ year: "2537", month: "3", day: "15" });
    await send();
    expect(submit).toHaveBeenCalledWith("th", expect.objectContaining({ year: "1994", month: "3", day: "15" }));
  });

  it("한국어 칸은 친 그대로다", () => {
    const { input, fill } = open();
    fill({ year: "2537" });
    expect(input("year").value).toBe("2537");
  });
});

describe("칸의 차례", () => {
  // 달력 고르기가 앞에 있으면 처음 온 휴대폰에서 생년월일 칸이 쿠키 안내에 가린다.
  it.each([
    ["신년 운세", false],
    ["토정비결", true],
  ] as const)("%s: 생년월일 칸이 먼저 오고 달력과 윤달이 그 아래 온다", (_name, dateOnly) => {
    const { ux, input, container } = open(submitNewyearInput, { dateOnly });
    const order = [input("year"), input("month"), input("day"), ux("calendar_solar")!, ux("calendar_lunar")!, ux("leap_month")!, ux("submit")!];
    for (const [i, element] of order.slice(1).entries()) {
      expect(order[i]!.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    const group = ux("calendar_solar")!.closest('[role="group"]')!;
    expect(container.querySelector(`[id="${group.getAttribute("aria-labelledby")}"]`)?.textContent).toBe(form.calendarLegend);
    expect(group.querySelectorAll('input[type="radio"]')).toHaveLength(2);
  });
});

describe("입력 오류", () => {
  it.each([
    ["빈칸", { year: "1990", month: "", day: "" }, "month", form.errors.emptyMonth],
    ["없는 날짜", { year: "1990", month: "2", day: "30" }, null, form.errors.invalid_date],
    ["2027년 뒤", { year: "2028", month: "1", day: "1" }, null, form.errors.birth_after_target],
    ["볼 수 없는 해", { year: "1899", month: "5", day: "17" }, "year", form.errors.year_out_of_range],
  ] as const)("%s 은 첫 칸 하나만 알리고 넣은 값을 둔다", async (_name, values, field, message) => {
    const screen = open();
    screen.fill(values);
    await screen.send();

    const errors = screen.container.querySelectorAll('[data-ux-key="ux.newyear_screens.01.field_error"]');
    expect(errors).toHaveLength(1);
    expect(errors[0]?.textContent).toBe(message);
    const name = errors[0]?.getAttribute("data-field") ?? "";
    if (field !== null) expect(name).toBe(field);

    const wrong = screen.input(name);
    expect(document.activeElement).toBe(wrong);
    expect(wrong.getAttribute("aria-invalid")).toBe("true");
    expect(wrong.getAttribute("aria-describedby")).toBe(errors[0]?.id);
    expect(screen.container.querySelectorAll('[aria-invalid="true"]')).toHaveLength(1);
    expect(screen.alert()).toBe(form.errorTitle);
    for (const [key, value] of Object.entries(values)) expect(screen.input(key).value).toBe(value);
    expect(stored()).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("보내지 못하면 화면을 그대로 두고 다시 누를 수 있다", async () => {
    const submit = vi.fn<typeof submitNewyearInput>().mockRejectedValueOnce(new Error("끊김"));
    submit.mockImplementation(submitNewyearInput);
    const screen = open(submit);
    screen.fill({ year: "1990", month: "5", day: "17" });
    await screen.send();
    expect(screen.alert()).toBe(form.errors.failed);
    expect(screen.input("day").value).toBe("17");
    expect(push).not.toHaveBeenCalled();

    await screen.send();
    expect(screen.alert()).toBeNull();
    expect(push).toHaveBeenCalledExactlyOnceWith("/newyear/me");
  });
});

describe("스크립트가 붙기 전의 제출", () => {
  it("브라우저가 폼을 직접 보내도 주소에 실릴 생년월일 칸이 없다", () => {
    const screen = open();
    screen.fill({ year: "1984", month: "3", day: "15" });
    const sent = [...new FormData(screen.container.querySelector("form")!).values()];
    for (const value of ["1984", "3", "15"]) expect(sent).not.toContain(value);
  });
});

describe("내 결과를 받지 못할 때", () => {
  it.each([
    ["연결이 끊기면", new TypeError("Failed to fetch"), "offline"],
    ["서버가 실패하면", new Error("Internal Server Error"), "error"],
  ])("%s 그 까닭에 맞는 화면을 보인다", async (_name, failure, state) => {
    window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify({ mode: "year", year: "1984" }));
    const { container } = render(
      <NewyearMyResult locale="ko" kakaoKey={null} submit={() => Promise.reject(failure)} />,
    );
    await act(async () => undefined);
    expect(container.querySelector("[data-newyear-state]")?.getAttribute("data-newyear-state")).toBe(state);
  });
});

describe("맞는 입력", () => {
  it("태어난 해 모드는 해만 저장한다", async () => {
    const screen = open();
    screen.fill({ month: "5", day: "17" });
    fireEvent.click(screen.ux("mode_year")!.querySelector("input")!);
    expect(screen.ux("month_field")).toBeNull();
    expect(screen.ux("leap_month")).toBeNull();
    screen.fill({ year: "1984" });
    await screen.send();
    expect(stored()).toEqual({ mode: "year", year: "1984" });
    expect(push).toHaveBeenCalledExactlyOnceWith("/newyear/me");
  });

  it("음력에서 고른 윤달은 양력으로 돌아오면 보내지 않는다", async () => {
    const screen = open();
    const leap = () => screen.ux("leap_month") as HTMLInputElement;
    expect(leap().disabled).toBe(true);
    fireEvent.click(screen.ux("calendar_lunar")!.querySelector("input")!);
    expect(leap().disabled).toBe(false);
    fireEvent.click(leap());
    expect(leap().checked).toBe(true);
    fireEvent.click(screen.ux("calendar_solar")!.querySelector("input")!);
    expect([leap().disabled, leap().checked]).toEqual([true, false]);
    screen.fill({ year: "1990", month: "5", day: "17" });
    await screen.send();
    expect(stored()).toEqual({ mode: "date", calendar: "solar", year: "1990", month: "5", day: "17", leap: false });
  });
});

describe("동의를 받는 언어", () => {
  const consent = { copy: birthConsentCopy("vi", "newyear")!, policyHref: "/en/legal/privacy" };
  const box = (container: HTMLElement, name: string) => container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;

  it("칸을 다 체크하기 전에는 생년월일을 보내지 않고 빈 칸으로 옮긴다", async () => {
    const submit = vi.fn(submitNewyearInput);
    const screen = open(submit, { locale: "vi", consent });
    screen.fill({ year: "1990", month: "5", day: "17" });
    fireEvent.click(box(screen.container, "consentProcessing"));
    await screen.send();
    expect(submit).not.toHaveBeenCalled();
    expect(stored()).toBeNull();
    expect(screen.alert()).toBe(consent.copy.error);
    expect(document.activeElement).toBe(box(screen.container, "consentTransfer"));

    fireEvent.click(box(screen.container, "consentTransfer"));
    expect(screen.alert()).toBeNull();
    await screen.send();
    // 베트남어 괘 글을 처음 불러오는 동안 기다린다.
    await vi.waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith("/vi/newyear/me"));
    expect(submit).toHaveBeenCalledOnce();
    expect(stored()).toMatchObject({ mode: "date", year: "1990", consents: ["consentProcessing", "consentTransfer"] });
  });

  it("동의 없이 넣은 다른 언어의 입력을 들고 결과 화면에 와도 보내지 않는다", async () => {
    window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify({ mode: "year", year: "1984" }));
    const submit = vi.fn(submitNewyearInput);
    const { container } = render(<NewyearMyResult locale="vi" kakaoKey={null} submit={submit} />);
    await act(async () => undefined);
    expect(submit).not.toHaveBeenCalled();
    expect(container.querySelector("[data-newyear-state]")?.getAttribute("data-newyear-state")).toBe("error");
  });

  it("체크하고 넣은 입력은 결과 화면이 동의와 함께 다시 보낸다", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.test");
    const input = { mode: "year", year: "1984", consents: ["consentProcessing", "consentTransfer"] };
    window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify(input));
    const submit = vi.fn(submitNewyearInput);
    render(<NewyearMyResult locale="vi" kakaoKey={null} submit={submit} />);
    await act(async () => undefined);
    expect(submit).toHaveBeenCalledExactlyOnceWith("vi", input);
  });
});
