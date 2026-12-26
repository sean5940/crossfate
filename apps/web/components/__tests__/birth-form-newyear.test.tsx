// @vitest-environment jsdom
/** 신년 운세에 넣은 생년월일을 생년월일 폼이 언제 채우고 언제 그대로 두는지 본다. 날짜는 모두 지어낸 것이다. */
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { I18nProvider } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

type FormLocale = "ko" | "en";

const SOLAR = { mode: "date", calendar: "solar", year: "1991", month: "4", day: "7", leap: false };
const LEAP = { ...SOLAR, calendar: "lunar", month: "5", leap: true };
// 고친 값은 폼을 떼어도 이 파일이 끝날 때까지 남는다. 날짜를 고치는 시험마다 다른 날을 쓴다.
const store = (value: unknown) => window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify(value));
const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 100)));
const carriedText = (locale: FormLocale = "ko", calendar: "solar" | "lunar" = "solar") => {
  const t = getMessages(locale).ui.birthForm;
  return fmt(t.carried, { calendar: t[calendar] });
};

const sent = vi.fn<(form: FormData) => void>();
let answer: FormState = {};
const action = async (_: FormState, form: FormData): Promise<FormState> => {
  sent(form);
  return answer;
};

function formOf({ locale = "ko", inviterId }: { locale?: FormLocale; inviterId?: string } = {}) {
  return (
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      <BirthForm action={action} submitLabel="보기" defaultCountry="KR" inviterId={inviterId} carriesNewyear={!inviterId} />
    </I18nProvider>
  );
}

const dateOf = (root: ParentNode) => root.querySelector<HTMLInputElement>('[name="date"]')!;
const calendarOf = (root: ParentNode) => root.querySelector<HTMLInputElement>('[name="calendar"]:checked')!.value;
const leapOf = (root: ParentNode) => root.querySelector<HTMLInputElement>('[name="leapMonth"]');

beforeEach(() => {
  answer = {};
  sent.mockClear();
  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("비어 있는 날짜 칸을 채우고 옮겨 뒀다고 알리며 저절로 보내지 않는다", async () => {
  store(SOLAR);
  const { container } = render(formOf());
  expect(dateOf(container).value).toBe("");
  await waitFor(() => expect(dateOf(container).value).toBe("1991.04.07"));
  expect(calendarOf(container)).toBe("solar");
  const note = container.querySelector("#birth-carried");
  expect(note?.textContent).toBe(carriedText());
  expect(dateOf(container).getAttribute("aria-describedby")).toBe("birth-carried");
  await settle();
  expect(sent).not.toHaveBeenCalled();
});

it("음력 윤달까지 채우고 그대로 보낸다", async () => {
  store(LEAP);
  const { container } = render(formOf());
  await waitFor(() => expect(leapOf(container)?.checked).toBe(true));
  expect(calendarOf(container)).toBe("lunar");
  fireEvent.submit(container.querySelector("form")!);
  await waitFor(() => expect(sent).toHaveBeenCalledTimes(1));
  const form = sent.mock.calls[0]![0];
  expect(["date", "calendar", "leapMonth"].map((name) => form.get(name))).toEqual(["1991.05.07", "lunar", "on"]);
});

it("달력을 바꿨다 돌아오면 윤달 표시는 풀린다", async () => {
  store(LEAP);
  const { container } = render(formOf());
  await waitFor(() => expect(leapOf(container)?.checked).toBe(true));
  fireEvent.click(container.querySelector('[name="calendar"][value="solar"]')!);
  expect(leapOf(container)).toBeNull();
  expect(container.querySelector("#birth-carried")).toBeNull();
  fireEvent.click(container.querySelector('[name="calendar"][value="lunar"]')!);
  expect(leapOf(container)?.checked).toBe(false);
  fireEvent.click(leapOf(container)!);
  expect(leapOf(container)?.checked).toBe(true);
});

it("날짜를 고치면 안내를 거두고 원래 안내로 돌아간다", async () => {
  store({ ...SOLAR, day: "8" });
  const { container } = render(formOf());
  await waitFor(() => expect(container.querySelector("#birth-carried")).not.toBeNull());
  fireEvent.change(dateOf(container), { target: { value: "19920408" } });
  expect(container.querySelector("#birth-carried")).toBeNull();
  expect(container.textContent).not.toContain(carriedText());
  expect(container.textContent).toContain("19940315");
  await settle();
  expect(dateOf(container).value).toBe("19920408");
});

it("서버가 날짜를 돌려보내 칸을 비우면 옮겨 뒀다는 안내도 거둔다", async () => {
  store(SOLAR);
  answer = { error: "날짜를 다시 확인해 주세요.", errorField: "date" };
  const { container } = render(formOf());
  await waitFor(() => expect(container.querySelector("#birth-carried")).not.toBeNull());
  fireEvent.submit(container.querySelector("form")!);
  await waitFor(() => expect(container.querySelector("#birth-error")).not.toBeNull());
  expect(dateOf(container).value).toBe("");
  expect(container.querySelector("#birth-carried")).toBeNull();
});

it("이미 적은 날짜는 덮지 않는다", async () => {
  store(LEAP);
  const { container } = render(formOf());
  fireEvent.change(dateOf(container), { target: { value: "19850102" } });
  await settle();
  expect(dateOf(container).value).toBe("19850102");
  expect(calendarOf(container)).toBe("solar");
  expect(container.querySelector("#birth-carried")).toBeNull();
});

it("음력을 고르지 못하는 언어는 음력 입력을 채우지 않고 양력만 채운다", async () => {
  store(LEAP);
  const lunar = render(formOf({ locale: "en" }));
  await settle();
  expect(dateOf(lunar.container).value).toBe("");
  expect(lunar.container.querySelector("#birth-carried")).toBeNull();
  lunar.unmount();

  store(SOLAR);
  const solar = render(formOf({ locale: "en" }));
  await waitFor(() => expect(dateOf(solar.container).value).toBe("1991.04.07"));
  expect(solar.container.querySelector("#birth-carried")?.textContent).toBe(carriedText("en"));
});

it("초대받은 폼은 채우지 않는다", async () => {
  store(SOLAR);
  const { container } = render(formOf({ inviterId: "abc" }));
  await settle();
  expect(dateOf(container).value).toBe("");
  expect(container.querySelector("#birth-carried")).toBeNull();
});

it("저장소가 막혀도 빈 폼이 그대로 열린다", async () => {
  vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => {
    throw new DOMException("막힘", "SecurityError");
  });
  const { container } = render(formOf());
  await settle();
  expect(dateOf(container).value).toBe("");
  expect(container.querySelector("#birth-carried")).toBeNull();
});

it("첫 그림은 서버가 그린 것과 같고 그 뒤에 채운다", async () => {
  store(LEAP);
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const recovered = vi.fn();
  const host = document.createElement("div");
  document.body.append(host);
  host.innerHTML = renderToString(formOf());
  expect(host.innerHTML).not.toContain("1991");
  const root = await act(async () => hydrateRoot(host, formOf(), { onRecoverableError: recovered }));
  await waitFor(() => expect(dateOf(host).value).toBe("1991.05.07"));
  expect(leapOf(host)?.checked).toBe(true);
  expect(recovered).not.toHaveBeenCalled();
  expect(errors).not.toHaveBeenCalled();
  await act(async () => root.unmount());
  host.remove();
});

const LUNAR = { ...SOLAR, calendar: "lunar" };
const typeDate = (root: ParentNode, value: string) => fireEvent.change(dateOf(root), { target: { value } });
const openWith = async (value: { year: string; month: string; day: string }) => {
  store(value);
  const view = render(formOf());
  await waitFor(() => expect(dateOf(view.container).value).toBe(dateTextOf(value)));
  return view;
};
const dateTextOf = ({ year, month, day }: { year: string; month: string; day: string }) =>
  `${year}.${month.padStart(2, "0")}.${day.padStart(2, "0")}`;

it("음력으로 옮겨 왔으면 안내가 음력이라고 말한다", async () => {
  const { container } = await openWith({ ...LUNAR, day: "20" });
  expect(container.querySelector("#birth-carried")?.textContent).toBe(carriedText("ko", "lunar"));
  expect(carriedText("ko", "lunar")).toContain("음력");
});

it.each([
  ["지운 뒤 다시 치면", "21", ["1961.04.2", "19", "1", "", "1", "19850523"]],
  ["모두 골라 덮어쓰면", "22", ["1", "19", "19850523"]],
  ["앞 두 자리만 남기고 다시 치면", "27", ["1961.05.", "19", "198", "19850523"]],
  ["해만 남기고 다시 치면", "28", ["1961.05.", "1961.", "1961.0", "19850523"]],
])("옮겨 온 음력 윤달 날짜를 %s 양력으로 보낸다", async (_, day, typed) => {
  const { container } = await openWith({ ...LEAP, day });
  expect(leapOf(container)?.checked).toBe(true);
  for (const value of typed) typeDate(container, value);
  expect(calendarOf(container)).toBe("solar");
  expect(leapOf(container)).toBeNull();
  fireEvent.submit(container.querySelector("form")!);
  await waitFor(() => expect(sent).toHaveBeenCalledTimes(1));
  const form = sent.mock.calls[0]![0];
  expect(["date", "calendar", "leapMonth"].map((name) => form.get(name))).toEqual(["19850523", "solar", null]);
});

it("모두 골라 붙여 넣어도 양력으로 돌아가고 일부만 골라 붙이면 음력이 남는다", async () => {
  const { container } = await openWith({ ...LUNAR, day: "23" });
  const field = dateOf(container);
  field.setSelectionRange(8, 10);
  fireEvent.paste(field);
  expect(calendarOf(container)).toBe("lunar");
  field.setSelectionRange(0, field.value.length);
  fireEvent.paste(field);
  typeDate(container, "19850523");
  expect(calendarOf(container)).toBe("solar");
});

it("숫자 하나만 고치면 음력과 윤달을 그대로 둔다", async () => {
  const { container } = await openWith({ ...LEAP, day: "24" });
  typeDate(container, "1991.05.2");
  typeDate(container, "1991.05.25");
  expect(calendarOf(container)).toBe("lunar");
  expect(leapOf(container)?.checked).toBe(true);
});

it("서버가 옮겨 온 음력 날짜를 거절해 칸을 비우면 양력으로 돌아간다", async () => {
  answer = { error: "날짜를 다시 확인해 주세요.", errorField: "date" };
  const { container } = await openWith({ ...LEAP, day: "26" });
  fireEvent.submit(container.querySelector("form")!);
  await waitFor(() => expect(container.querySelector("#birth-error")).not.toBeNull());
  expect(calendarOf(container)).toBe("solar");
  expect(leapOf(container)).toBeNull();
});

it("사람이 달력이나 윤달을 직접 고른 뒤에는 날짜를 지워도 되돌리지 않는다", async () => {
  const picked = await openWith({ ...SOLAR, day: "27" });
  fireEvent.click(picked.container.querySelector('[name="calendar"][value="lunar"]')!);
  expect(picked.container.querySelector("#birth-carried")).toBeNull();
  typeDate(picked.container, "");
  expect(calendarOf(picked.container)).toBe("lunar");
  picked.unmount();

  const leap = await openWith({ ...LUNAR, day: "28" });
  fireEvent.click(leapOf(leap.container)!);
  typeDate(leap.container, "");
  expect(leapOf(leap.container)?.checked).toBe(true);
});

it("고친 뒤 폼이 다시 그려지면 같은 값을 다시 채우지 않고 새로 넣은 신년 값은 채운다", async () => {
  const first = await openWith({ ...SOLAR, day: "9" });
  typeDate(first.container, "19850523");
  first.unmount();

  const back = render(formOf());
  await settle();
  expect(dateOf(back.container).value).toBe("");
  expect(back.container.querySelector("#birth-carried")).toBeNull();
  back.unmount();

  const again = await openWith({ ...SOLAR, day: "10" });
  expect(again.container.querySelector("#birth-carried")).not.toBeNull();
});

it("고치지 않고 떠났다 돌아오면 다시 채운다", async () => {
  (await openWith({ ...SOLAR, day: "11" })).unmount();
  await openWith({ ...SOLAR, day: "11" });
});

it("늦게 도착한 값은 사람이 들어와 있는 칸에 끼어들지 않는다", async () => {
  store({ ...LUNAR, day: "12" });
  const { container } = render(formOf());
  dateOf(container).focus();
  await settle();
  expect(dateOf(container).value).toBe("");
  expect(calendarOf(container)).toBe("solar");
  expect(container.querySelector("#birth-carried")).toBeNull();
});
