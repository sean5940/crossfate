// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 생년월일 폼의 오류 문단이 나이 거절일 때만 나이 안내 Key 와 alert 역할을 갖는지 본다.
 * 나이 거절인지는 페이지가 서버에서 만든 안내 글과 제출 결과의 오류 글이 같은지로 정한다.
 * 제출 동작은 prop 으로 넘긴 함수라 모듈을 대체하지 않는다.
 */

import * as React from "react";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";
import { BirthForm } from "@/components/BirthForm";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const AGE_NOTICE_KEY = "ux.age_limit_off.01.under_age_notice";
const PARTNER_ERROR_KEY = "ux.global_launch.03.partner_error";
const AGE_NOTICE = "Readings are only available for people aged 13 or older. Please check the date of birth.";
const BAD_DATE = "Please enter your date of birth as exactly 8 digits.";

afterEach(() => {
  cleanup();
});

interface Setup {
  minAge: number | null;
  underAgeNotice?: string;
  errorKey?: string;
  returned: FormState;
}

/** 폼을 그리고 제출해 오류 문단이 나타날 때까지 기다린다. */
async function submitAndReadError({ minAge, underAgeNotice, errorKey, returned }: Setup) {
  const { container } = render(
    <I18nProvider locale="en" messages={pickClientMessages(getMessages("en").ui)}>
      <BirthForm
        action={async () => returned}
        submitLabel="See my reading"
        defaultCountry="US"
        minAge={minAge}
        underAgeNotice={underAgeNotice}
        uxKeys={errorKey === undefined ? undefined : { error: errorKey }}
      />
    </I18nProvider>,
  );
  const form = container.querySelector("form");
  if (form === null) throw new Error("폼이 그려지지 않았다");
  fireEvent.change(container.querySelector('[name="date"]')!, { target: { value: "20131121" } });
  fireEvent.submit(form);
  const error = await waitFor(() => {
    const found = container.querySelector("#birth-error");
    expect(found).not.toBeNull();
    return found!;
  });
  return {
    key: error.getAttribute("data-ux-key"),
    role: error.getAttribute("role"),
    dateInvalid: container.querySelector('[name="date"]')?.getAttribute("aria-invalid") ?? null,
  };
}

it("나이 기준에 못 미쳐 거절되면 오류 문단에 나이 안내 Key 와 alert 역할이 붙고 생년월일 칸이 틀린 칸으로 표시된다", async () => {
  const seen = await submitAndReadError({
    minAge: 13,
    underAgeNotice: AGE_NOTICE,
    returned: { error: AGE_NOTICE, errorField: "date" },
  });
  expect(seen).toEqual({ key: AGE_NOTICE_KEY, role: "alert", dateInvalid: "true" });
});

it("궁합 상대 폼에서 나이 기준에 못 미쳐 거절되면 상대 오류 Key 대신 나이 안내 Key 가 붙는다", async () => {
  const seen = await submitAndReadError({
    minAge: 13,
    underAgeNotice: AGE_NOTICE,
    errorKey: PARTNER_ERROR_KEY,
    returned: { error: AGE_NOTICE, errorField: "date" },
  });
  expect({ key: seen.key, role: seen.role }).toEqual({ key: AGE_NOTICE_KEY, role: "alert" });
});

it("궁합 상대 폼에서 나이가 아닌 이유로 거절되면 상대 오류 Key 가 그대로 남는다", async () => {
  const seen = await submitAndReadError({
    minAge: 13,
    underAgeNotice: AGE_NOTICE,
    errorKey: PARTNER_ERROR_KEY,
    returned: { error: BAD_DATE, errorField: "date" },
  });
  expect({ key: seen.key, role: seen.role }).toEqual({ key: PARTNER_ERROR_KEY, role: "alert" });
});

it("기준 나이가 없는 언어판이면 오류 글이 안내 글과 같아도 나이 안내 Key 가 붙지 않는다", async () => {
  const seen = await submitAndReadError({
    minAge: null,
    underAgeNotice: AGE_NOTICE,
    returned: { error: AGE_NOTICE, errorField: "date" },
  });
  expect({ key: seen.key, role: seen.role }).toEqual({ key: null, role: null });
});

it("개인 결과 폼에서 날짜 형식으로 거절되면 오류 문단에 Key 도 alert 역할도 붙지 않는다", async () => {
  const seen = await submitAndReadError({
    minAge: 13,
    underAgeNotice: AGE_NOTICE,
    returned: { error: BAD_DATE, errorField: "date" },
  });
  expect({ key: seen.key, role: seen.role }).toEqual({ key: null, role: null });
});
