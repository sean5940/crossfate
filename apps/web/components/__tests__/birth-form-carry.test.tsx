// @vitest-environment jsdom
/** 개인 결과 폼이 넣은 값을 언제 날짜 화면의 탭 저장소로 옮기는지 본다. */
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { Component, type ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { DATE_TOOL_BIRTH_STORAGE_KEY } from "@/lib/date-tools/birth";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** 결과로 넘어가는 신호는 Next 가 잡는다. 시험에서는 이 경계가 대신 잡는다. */
class Boundary extends Component<{ children: ReactNode }, { caught: boolean }> {
  state = { caught: false };
  static getDerivedStateFromError() {
    return { caught: true };
  }
  render() {
    return this.state.caught ? <p>넘어감</p> : this.props.children;
  }
}

const redirecting = async (): Promise<FormState> => {
  throw Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;push;/result/abc;303;" });
};

const stored = () => window.sessionStorage.getItem(DATE_TOOL_BIRTH_STORAGE_KEY);

beforeEach(() => {
  window.sessionStorage.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function submit(action: () => Promise<FormState>, { locale = "ko", inviterId }: { locale?: "ko" | "en"; inviterId?: string } = {}) {
  const view = render(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      <Boundary>
        <BirthForm action={action} submitLabel="보기" defaultCountry="KR" inviterId={inviterId} />
      </Boundary>
    </I18nProvider>,
  );
  // 지어낸 생년월일이다.
  fireEvent.change(view.container.querySelector('[name="date"]')!, { target: { value: "19910417" } });
  fireEvent.submit(view.container.querySelector("form")!);
  return view;
}

const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 100)));

it("결과로 넘어가면 넣은 생년월일을 이 탭에 담는다", async () => {
  const view = submit(redirecting);
  await view.findByText("넘어감");
  await waitFor(() => expect(stored()).not.toBeNull());
  expect(JSON.parse(stored() ?? "null")).toMatchObject({ year: "1991", month: "4", day: "17" });
});

it("서버가 되돌려 보내면 담지 않는다", async () => {
  const view = submit(async () => ({ error: "날짜를 다시 확인해 주세요.", errorField: "date" }));
  await waitFor(() => expect(view.container.querySelector("#birth-error")).not.toBeNull());
  await settle();
  expect(stored()).toBeNull();
});

it("연결이 끊기면 화면을 바꾸지 않고 그 자리에 알리며 넣은 값은 남고 담지 않는다", async () => {
  const view = submit(async () => {
    throw new TypeError("Failed to fetch");
  });
  await waitFor(() => expect(view.container.querySelector("#birth-error")?.textContent).toBe(getMessages("ko").ui.birthForm.sendFailed));
  expect(view.container.querySelector<HTMLInputElement>('[name="date"]')!.value).toContain("1991");
  await settle();
  expect(stored()).toBeNull();
});

it("보내지 못할 때마다 단추 바로 아래의 글로 옮겨 가고 칸이 틀렸을 때는 그 칸으로 간다", async () => {
  const answers: FormState[] = [{ error: "보내지 못했다" }, { error: "보내지 못했다" }, { error: "날짜가 틀렸다", errorField: "date" }];
  const view = submit(async () => answers.shift()!);
  const button = view.container.querySelector<HTMLButtonElement>('[type="submit"]')!;
  await waitFor(() => expect(document.activeElement?.id).toBe("birth-error"));
  expect(button.nextElementSibling).toBe(document.activeElement);

  button.focus();
  fireEvent.submit(view.container.querySelector("form")!);
  await waitFor(() => expect(document.activeElement?.id).toBe("birth-error"));

  fireEvent.submit(view.container.querySelector("form")!);
  await waitFor(() => expect(document.activeElement?.id).toBe("date"));
  expect(button.nextElementSibling?.id).not.toBe("birth-error");
});

it("영어 폼도 생년월일을 이 탭에 담는다", async () => {
  const view = submit(redirecting, { locale: "en" });
  await view.findByText("넘어감");
  await waitFor(() => expect(stored()).not.toBeNull());
  expect(JSON.parse(stored() ?? "null")).toMatchObject({ year: "1991", month: "4", day: "17" });
});

it("초대받은 폼은 담지 않는다", async () => {
  const view = submit(redirecting, { inviterId: "abc" });
  await view.findByText("넘어감");
  await settle();
  expect(stored()).toBeNull();
});

it("날짜가 틀리면 까닭이 날짜 칸 바로 아래에 있고 시각이 틀리면 시각 칸 바로 아래에 있다", async () => {
  for (const [field, message] of [["date", "날짜가 틀렸다"], ["time", "시각이 틀렸다"]] as const) {
    const view = submit(async () => ({ error: message, errorField: field }));
    await view.findByText(message);
    const input = view.container.querySelector(`[name="${field}"]`)!;
    expect(input.nextElementSibling?.id).toBe("birth-error");
    expect(input.getAttribute("aria-describedby")).toBe("birth-error");
    expect(view.container.querySelectorAll("#birth-error")).toHaveLength(1);
    cleanup();
  }
});

it("한국어 폼은 여섯 자리로 적은 생년월일을 네 자리 해로 바꿔 보낸다", async () => {
  const sent: (FormDataEntryValue | null)[] = [];
  const action = async (_: FormState, data: FormData): Promise<FormState> => {
    sent.push(data.get("date"));
    return { error: "그만", errorField: "time" };
  };
  for (const locale of ["ko", "en"] as const) {
    const view = render(
      <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
        <BirthForm action={action} submitLabel="보기" defaultCountry="KR" />
      </I18nProvider>,
    );
    fireEvent.change(view.container.querySelector('[name="date"]')!, { target: { value: "910417" } });
    // 칸을 벗어나지 않고 바로 낸다.
    fireEvent.submit(view.container.querySelector("form")!);
    await view.findByText("그만");
    cleanup();
  }
  expect(sent).toEqual(["1991.04.17", "910417"]);
});
