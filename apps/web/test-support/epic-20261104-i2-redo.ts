// 시험 진입점(도움 모듈)이라 운영 코드가 import 하지 않는다 (ADR-0060 6절).
// 앞 에픽 도움(`submitInviteFormForTest`·`seedInviteForTest`·`FormStoreMode`)은 `./epic-20261104` 의 것을 그대로 쓴다.
import { createElement, type ReactElement, type ReactNode } from "react";
import { vi } from "vitest";

import { BirthForm } from "@/components/BirthForm";
import { formUxKey } from "@/components/forms/PrivacySummary";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { InviteFormClient, type InviteFormClientProps, type InviteSubmitResult } from "@/components/invite/InviteFormClient";
import { getInviteFormMessages } from "@/components/invite/InvitePageBody";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { getMessages } from "@/i18n/messages";

import { fixtureDb } from "./epic-20261104/fixtures";

/**
 * 시험 D1 에서 그 초대로 만든 궁합 행 수를 센다.
 * 지금 `submitMatch` 가 초대 ID(=초대한 사람 결과 ID)를 `matches.reading_a` 에 둔다(`lib/birth-submit.ts` 의 `saveMatch(inviterId, …)`).
 */
export async function inviteMatchCountForTest(inviteId: string): Promise<number> {
  const row = await fixtureDb()
    .prepare("select count(*) as n from matches where reading_a = ?")
    .bind(inviteId)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

/**
 * 초대 화면과 같은 Key 의 `BirthForm` 을 `InviteFormClient` 로 감싼 한국어 요소를 돌려준다.
 * 부르는 순간 전역 `location` 을 `assign` 인자를 `navigations` 에 쌓고 이동하지 않는 대역으로 바꾼다.
 * 대역은 `vi.stubGlobal` 로 달았으니 시험이 끝날 때 `vi.unstubAllGlobals()` 로 되돌린다.
 */
export function inviteClientElementForTest(input: {
  role: "guest";
  submit: (form: FormData) => Promise<InviteSubmitResult>;
}): { element: ReactElement; navigations: string[] } {
  const navigations: string[] = [];
  const current = (globalThis as { location?: Location }).location;
  vi.stubGlobal("location", {
    href: current?.href ?? "",
    origin: current?.origin ?? "",
    pathname: current?.pathname ?? "",
    search: current?.search ?? "",
    hash: current?.hash ?? "",
    assign: (url: string | URL) => {
      navigations.push(String(url));
    },
    replace: (url: string | URL) => {
      navigations.push(String(url));
    },
    reload: () => {},
  });

  const messages = getInviteFormMessages("ko");
  const form = createElement(BirthForm, {
    submitLabel: messages.submit,
    defaultCountry: "KR",
    // 초대 페이지처럼 저장 실패 문구를 넘긴다.
    storeErrorText: getMessages("ko").ui.invite.submitStoreError,
    uxKeys: {
      form: formUxKey("06", "invite_form"),
      field: formUxKey("06", "birth_field"),
      date: uxKeyGL("03", "partner_birth_input"),
      submit: formUxKey("06", "submit_button"),
      submitText: uxKeyGL("03", "partner_submit"),
      error: uxKeyGL("03", "partner_error"),
    },
  });
  // children 은 createElement 셋째 인자로 넘긴다. props 타입이 children 을 필수로 적어 그 칸만 선택으로 본다.
  const Client = InviteFormClient as (props: Omit<InviteFormClientProps, "children"> & { children?: ReactNode }) => ReactElement;
  const element = withI18nProvider("ko", createElement(Client, { role: input.role, submit: input.submit }, form));
  return { element, navigations };
}
