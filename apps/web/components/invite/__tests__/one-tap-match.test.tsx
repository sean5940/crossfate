// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { MatchSubmitResult } from "@/app/actions";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

import { OneTapMatch } from "../OneTapMatch";

const order = vi.hoisted((): string[] => []);

vi.mock("@/lib/analytics/client", () => ({
  trackEvent: (name: string, params: { role: string }) => order.push(`${name}:${params.role}`),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: (href: string) => order.push(`push:${href}`) }),
}));

const PEOPLE = [
  { readingId: "na", label: "나래님으로 바로 보기" },
  { readingId: "da", label: "다솜님으로 바로 보기" },
];

afterEach(() => {
  cleanup();
  order.length = 0;
});

function show(submit: (data: FormData) => Promise<MatchSubmitResult>) {
  render(
    <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
      <OneTapMatch inviterId="ga" people={PEOPLE} submit={submit} />
    </I18nProvider>,
  );
  return PEOPLE.map(({ label }) => screen.getByRole("button", { name: label }));
}

describe("전에 넣은 생년월일로 바로 보기", () => {
  it("첫 사람만 채운 단추다", () => {
    expect(show(vi.fn()).map((b) => b.getAttribute("data-ui"))).toEqual(["button-primary", "button-secondary"]);
  });

  it("누른 사람의 결과를 보내고 폼처럼 이벤트 뒤에 궁합으로 가며 그동안 이름은 그대로고 다시 눌러도 보내지 않는다", async () => {
    let answer: (result: MatchSubmitResult) => void = () => undefined;
    const submit = vi.fn<(data: FormData) => Promise<MatchSubmitResult>>(() => new Promise((resolve) => (answer = resolve)));
    const buttons = show(submit);
    await act(async () => void fireEvent.click(buttons[1]!));

    expect(Object.fromEntries(submit.mock.calls[0]![0])).toEqual({ inviterId: "ga", readingId: "da", locale: "ko" });
    for (const [i, button] of buttons.entries()) {
      expect(button.getAttribute("aria-disabled")).toBe("true");
      expect(button.textContent).toBe(PEOPLE[i]!.label);
    }
    await act(async () => void fireEvent.click(buttons[0]!));
    expect(submit).toHaveBeenCalledTimes(1);
    expect(order).toEqual([]);

    await act(async () => answer({ ok: true, matchPath: "/match/m1" }));
    await vi.waitFor(() => expect(order).toEqual(["invite_submit:guest", "push:/match/m1"]));
  });

  it("실패하면 옮겨 가지 않고 까닭을 알린 뒤 다시 누를 수 있다", async () => {
    const submit = vi.fn(async (): Promise<MatchSubmitResult> => ({ ok: false, state: { error: "초대 링크가 맞지 않아요." } }));
    const [first] = show(submit);
    await act(async () => void fireEvent.click(first!));

    expect((await screen.findByRole("alert")).textContent).toBe("초대 링크가 맞지 않아요.");
    expect(order).toEqual([]);
    expect(first!.getAttribute("aria-disabled")).toBeNull();
    await act(async () => void fireEvent.click(first!));
    expect(submit).toHaveBeenCalledTimes(2);
  });

  it("연결이 끊겨도 화면이 그대로 있고 다시 누르면 간다", async () => {
    const submit = vi
      .fn<(data: FormData) => Promise<MatchSubmitResult>>()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValue({ ok: true, matchPath: "/match/m1" });
    const [first] = show(submit);
    await act(async () => void fireEvent.click(first!));
    expect((await screen.findByRole("alert")).textContent).toBe(getMessages("ko").ui.birthForm.sendFailed);

    await act(async () => void fireEvent.click(first!));
    await vi.waitFor(() => expect(order).toEqual(["invite_submit:guest", "push:/match/m1"]));
  });
});
