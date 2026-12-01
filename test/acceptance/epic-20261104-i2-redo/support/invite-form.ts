/**
 * 초대 폼 widget TC(006·009)가 함께 쓰는 폼 채우기·이벤트 기록 도움이다.
 * 폼 채우기는 앞 에픽 `task2-invite-events.test.tsx` 의 `fillForm` 과 같은 방식이다(이벤트로 값을 넣고 라디오·체크 상자는 누른다).
 */

import { fireEvent } from "@testing-library/react";
import { expect } from "vitest";

import { BIRTH_FIELD, byKey, INVITE_FORM, must, SUBMIT_BUTTON } from "./widget";

/** 브라우저처럼 그린 폼에 이벤트로 값을 넣는다. */
export function fillForm(form: HTMLFormElement, values: Readonly<Record<string, string>>): void {
  for (const [name, value] of Object.entries(values)) {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`));
    expect(fields.length, `폼 칸 ${name}`).toBeGreaterThan(0);
    for (const field of fields) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else if (field.type === "checkbox") {
        if (field.checked !== (value === "on")) fireEvent.click(field);
      } else {
        fireEvent.change(field, { target: { value } });
      }
    }
  }
}

export type InviteFormParts = { form: HTMLFormElement; birth: HTMLInputElement; submit: HTMLButtonElement };

/** 초대 폼의 세 Key 요소를 찾는다. `06.birth_field` 가 input 이 아니면 그 안의 `input[name="date"]` 를 쓴다. */
export function inviteFormParts(root: ParentNode, what: string): InviteFormParts {
  const formKey = byKey(root, INVITE_FORM);
  const form = must(formKey instanceof HTMLFormElement ? formKey : (formKey?.closest("form") ?? formKey?.querySelector("form") ?? root.querySelector("form")), `${what} 초대 폼`);
  const field = must(byKey(root, BIRTH_FIELD), `${what} 06.birth_field`);
  const birth = must(field instanceof HTMLInputElement ? field : field.querySelector<HTMLInputElement>('input[name="date"]'), `${what} 생년월일 입력`);
  const submitKey = must(byKey(root, SUBMIT_BUTTON), `${what} 06.submit_button`);
  const submit = must(
    submitKey instanceof HTMLButtonElement ? submitKey : submitKey.querySelector<HTMLButtonElement>("button") ?? submitKey.closest("button"),
    `${what} 제출 버튼`,
  );
  return { form: form as HTMLFormElement, birth, submit };
}

type Gtag = (...args: unknown[]) => void;

/** `window.gtag` 를 감싸 이벤트 이름과 그때의 이동 수를 쌓는다. */
export function logGtagEvents(navigations: () => number): { name: string; navigationsBefore: number }[] {
  const entries: { name: string; navigationsBefore: number }[] = [];
  const host = window as unknown as { gtag: Gtag };
  const inner = host.gtag;
  host.gtag = (...args) => {
    if (args[0] === "event") entries.push({ name: String(args[1]), navigationsBefore: navigations() });
    inner(...args);
  };
  return entries;
}
