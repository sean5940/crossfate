// @vitest-environment jsdom

/**
 * 초대 폼 제출 뒤 브라우저가 무엇을 하는지 확인한다.
 * 맞는 제출이면 `invite_submit` 을 넘긴 다음에야 궁합 주소로 옮겨 가고, 틀린 입력이나 저장소 오류면 옮겨 가지 않는다.
 * 폼 대신 시험용 컴포넌트가 `useInjectedFormAction()` 으로 제출 동작을 받아 직접 부른다.
 * 대체한 것은 분석 전송 모듈(`trackEventThen`)과 전역 `location` 둘이다. 제출 처리기는 prop 으로 넘기는 입력이다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";

import { InviteFormClient, useInjectedFormAction, type InviteFormClientProps } from "../InviteFormClient";

const order = vi.hoisted((): string[] => []);

vi.mock("@/lib/analytics/client", () => ({
  trackEventThen: (name: string, params: { role: string }, next: () => void) => {
    order.push(`${name}:${params.role}`);
    next();
  },
}));

beforeEach(() => {
  vi.stubGlobal("location", { assign: (url: string) => order.push(`assign:${url}`) });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  order.length = 0;
});

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

/** 초대 폼 자리에 시험용 컴포넌트를 그려 건네받은 제출 동작을 돌려준다. */
function renderInjected(role: InviteFormClientProps["role"], submit: InviteFormClientProps["submit"]): Action {
  let injected: Action | null = null;
  function Probe() {
    injected = useInjectedFormAction();
    return null;
  }
  render(
    <InviteFormClient role={role} submit={submit}>
      <Probe />
    </InviteFormClient>,
  );
  if (injected === null) throw new Error("제출 동작을 건네받지 못했습니다");
  return injected;
}

describe("초대 폼 제출", () => {
  it("맞는 제출이면 invite_submit 을 역할과 함께 넘긴 뒤 돌려받은 궁합 주소로 옮겨 간다", async () => {
    const action = renderInjected("owner", async () => ({ ok: true, matchPath: "/ko/match/m1" }));

    void action({}, new FormData());

    await vi.waitFor(() => expect(order).toEqual(["invite_submit:owner", "assign:/ko/match/m1"]));
  });

  it("입력이 틀린 제출이면 옮겨 가지 않고 처리기가 준 오류 상태를 폼에 돌려준다", async () => {
    const state: FormState = { error: "날짜를 확인해 주세요", errorField: "date" };
    const action = renderInjected("guest", async () => ({ ok: false, state }));

    await expect(action({}, new FormData())).resolves.toEqual(state);
    expect(order).toEqual([]);
  });

  it("저장소 오류로 처리기가 던지면 옮겨 가지 않고 같은 오류가 폼 밖으로 던져진다", async () => {
    const action = renderInjected("guest", async () => {
      throw new Error("저장소 쓰기 실패");
    });

    await expect(action({}, new FormData())).rejects.toThrow("저장소 쓰기 실패");
    expect(order).toEqual([]);
  });
});
