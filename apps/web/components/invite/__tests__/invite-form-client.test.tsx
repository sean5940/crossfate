// @vitest-environment jsdom

/**
 * 초대 폼 제출 뒤 브라우저가 무엇을 하는지 확인한다.
 * 맞는 제출이면 `invite_submit` 을 넘긴 다음에야 궁합 주소로 옮겨 가고, 틀린 입력이나 저장소 오류면 옮겨 가지 않는다.
 * 폼 대신 시험용 컴포넌트가 `useInjectedFormAction()` 으로 제출 동작을 받아 직접 부른다.
 * 대체한 것은 분석 전송 모듈(`trackEvent`)과 앱 라우터와 `location.assign` 이다. 제출 처리기는 prop 으로 넘기는 입력이다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";

import { InviteFormClient, useInjectedFormAction, type InviteFormClientProps } from "../InviteFormClient";

const order = vi.hoisted((): string[] => []);

vi.mock("@/lib/analytics/client", () => ({
  trackEvent: (name: string, params: { role: string }) => order.push(`${name}:${params.role}`),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: (href: string) => order.push(`push:${href}`) }),
}));

afterEach(() => {
  cleanup();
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
  // 폼 동작을 이동 뒤에도 붙들면 React 가 새 화면을 그만큼 늦게 그린다. 옮긴 뒤에는 바로 끝나야 한다.
  it("맞는 제출이면 invite_submit 을 역할과 함께 넘긴 뒤 돌려받은 궁합 주소로 앱 안에서 옮겨 가고 바로 끝난다", async () => {
    const action = renderInjected("owner", async () => ({ ok: true, matchPath: "/ko/match/m1" }));

    const done = await Promise.race([action({}, new FormData()), new Promise((resolve) => setTimeout(resolve, 200, "아직"))]);

    expect(done).toEqual({});
    expect(order).toEqual(["invite_submit:owner", "push:/ko/match/m1"]);
  });

  // 서버 액션이 쿠키를 바꾸면 Next 는 답을 돌려준 뒤 마이크로태스크 몇 번을 더 써서 그 액션을 마친다. 그 전에 옮기면 궁합 화면을 두 번 받는다.
  it("라우터가 서버 액션을 다 마친 뒤에 옮겨 간다", async () => {
    const action = renderInjected("guest", async () => {
      void (async () => {
        for (let turn = 0; turn < 20; turn += 1) await null;
        order.push("액션 마침");
      })();
      return { ok: true, matchPath: "/ko/match/m1" };
    });

    await action({}, new FormData());

    expect(order).toEqual(["invite_submit:guest", "액션 마침", "push:/ko/match/m1"]);
  });

  describe("옮기는 동안", () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.stubGlobal("location", { assign: (href: string) => order.push(`문서로:${href}`) });
    });
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.useRealTimers();
    });

    it("연결이 멎어 8초가 지나도 화면이 그대로면 궁합을 문서로 연다", async () => {
      const action = renderInjected("guest", async () => ({ ok: true, matchPath: "/ko/match/m1" }));
      void action({}, new FormData());

      await vi.advanceTimersByTimeAsync(7_999);
      expect(order).toEqual(["invite_submit:guest", "push:/ko/match/m1"]);
      await vi.advanceTimersByTimeAsync(1);
      expect(order).toEqual(["invite_submit:guest", "push:/ko/match/m1", "문서로:/ko/match/m1"]);
    });

    it("궁합 화면으로 옮겨 간 뒤에는 8초가 지나도 다시 옮기지 않는다", async () => {
      const action = renderInjected("guest", async () => ({ ok: true, matchPath: "/ko/match/m1" }));
      void action({}, new FormData());
      await vi.advanceTimersByTimeAsync(2_000);
      cleanup();

      await vi.advanceTimersByTimeAsync(20_000);
      expect(order).toEqual(["invite_submit:guest", "push:/ko/match/m1"]);
    });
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
