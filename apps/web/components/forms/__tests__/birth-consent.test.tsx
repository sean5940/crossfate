// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/** 동의하지 않은 채 누르면 생년월일이 브라우저를 떠나지 않고, 오류가 화면 읽기 프로그램에도 닿는지 본다. */
import * as React from "react";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { birthConsentCopy } from "@/i18n/birth-consent";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { requiredBirthConsents } from "@/lib/birth-consent";

vi.setConfig({ testTimeout: 60_000 });
afterEach(cleanup);

function setup(locale: "zh-hant" | "vi", returned: FormState = {}) {
  const action = vi.fn<(prev: FormState, data: FormData) => Promise<FormState>>(async () => returned);
  const copy = birthConsentCopy(locale)!;
  const { container } = render(
    <I18nProvider locale={locale} messages={pickClientMessages(getMessages(locale).ui)}>
      <BirthForm action={action} submitLabel="go" defaultCountry="VN" consent={{ copy, policyHref: "/en/legal/privacy" }} />
    </I18nProvider>,
  );
  const query = <T extends Element>(selector: string) => container.querySelector<T>(selector);
  fireEvent.change(query("[name=date]")!, { target: { value: "19940315" } });
  return {
    action,
    copy,
    query,
    boxes: requiredBirthConsents(locale).map((field) => query<HTMLInputElement>(`[name="${field}"]`)!),
    submit: () => fireEvent.submit(query("form")!),
  };
}

it.each(["zh-hant", "vi"] as const)("%s 에서 동의 없이 누르면 보내지 않고 첫 칸으로 옮겨 오류를 알린다", (locale) => {
  const { action, copy, query, boxes, submit } = setup(locale);
  submit();

  const error = query("#birth-consent-error");
  expect(error?.getAttribute("role")).toBe("alert");
  expect(error?.textContent).toBe(copy.error);
  expect(document.activeElement).toBe(boxes[0]);
  for (const box of boxes) {
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(box.getAttribute("aria-describedby")?.split(" ")).toContain("birth-consent-error");
  }
  expect(action).not.toHaveBeenCalled();
  // 번체 칸은 보내기 전에 1994.03.15 로 다듬으므로 숫자만 본다.
  expect(query<HTMLInputElement>("[name=date]")?.value.replace(/\D/g, "")).toBe("19940315");
});

it("베트남어에서 하나만 동의하면 남은 칸만 틀린 칸이고 보내지 않는다", () => {
  const { action, boxes, submit } = setup("vi");
  fireEvent.click(boxes[0]!);
  submit();

  expect(boxes.map((box) => box.getAttribute("aria-invalid"))).toEqual([null, "true"]);
  expect(document.activeElement).toBe(boxes[1]);
  expect(action).not.toHaveBeenCalled();
});

it("칸을 모두 체크하면 오류가 사라지고 동의 값과 함께 한 번 보낸다", async () => {
  const { action, query, boxes, submit } = setup("vi");
  submit();
  for (const box of boxes) fireEvent.click(box);
  expect(query("#birth-consent-error")).toBeNull();

  submit();
  await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
  const sent = action.mock.calls[0]![1];
  expect([sent.get("consentProcessing"), sent.get("consentTransfer")]).toEqual(["on", "on"]);
});

it("서버가 동의가 없다고 거절해도 오류를 알린다", async () => {
  const { copy, query, boxes, submit } = setup("zh-hant", { error: birthConsentCopy("zh-hant")!.error, errorField: "consent" });
  for (const box of boxes) fireEvent.click(box);
  submit();
  await waitFor(() => expect(query("#birth-error")?.getAttribute("role")).toBe("alert"));
  expect(query("#birth-error")?.textContent).toBe(copy.error);
});
