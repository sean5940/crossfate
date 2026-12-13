// @vitest-environment jsdom

/**
 * 초대 폼 제출 뒤 브라우저가 무엇을 하는지 확인한다.
 * 맞는 제출이면 `invite_submit` 을 넘긴 다음에야 궁합 주소로 옮겨 가고, 틀린 입력이나 저장소 오류면 옮겨 가지 않는다.
 * 폼 대신 시험용 컴포넌트가 `useInviteFormBinding()` 으로 제출 동작과 이동 중 표시를 받아 직접 본다.
 * 대체한 것은 분석 전송 모듈(`trackEventThen`)과 전역 `location` 둘이다. 제출 처리기는 prop 으로 넘기는 입력이다.
 */

import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { FormState } from "@/app/actions";

import { InviteFormClient, useInviteFormBinding, type InviteFormBinding, type InviteFormClientProps } from "../InviteFormClient";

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

/** 초대 폼 자리에 시험용 컴포넌트를 그려 건네받은 값을 늘 최신으로 읽는 함수를 돌려준다. */
function renderBinding(role: InviteFormClientProps["role"], submit: InviteFormClientProps["submit"]): () => InviteFormBinding {
  let latest: InviteFormBinding | null = null;
  function Probe() {
    latest = useInviteFormBinding();
    return null;
  }
  render(
    <InviteFormClient role={role} submit={submit}>
      <Probe />
    </InviteFormClient>,
  );
  return () => {
    if (latest === null) throw new Error("제출 동작을 건네받지 못했습니다");
    return latest;
  };
}

describe("초대 폼 제출", () => {
  it("맞는 제출이면 invite_submit 을 역할과 함께 넘긴 뒤 돌려받은 궁합 주소로 옮겨 간다", async () => {
    const binding = renderBinding("owner", async () => ({ ok: true, matchPath: "/ko/match/m1" }));

    await act(async () => {
      await binding().action({}, new FormData());
    });

    expect(order).toEqual(["invite_submit:owner", "assign:/ko/match/m1"]);
  });

  it("입력이 틀린 제출이면 옮겨 가지 않고 처리기가 준 오류 상태를 폼에 돌려준다", async () => {
    const state: FormState = { error: "날짜를 확인해 주세요", errorField: "date" };
    const binding = renderBinding("guest", async () => ({ ok: false, state }));

    await expect(binding().action({}, new FormData())).resolves.toEqual(state);
    expect(order).toEqual([]);
    expect(binding().navigating).toBe(false);
  });

  it("처리기가 거부되면(연결 끊김) 옮겨 가지 않고 저장 실패 상태를 폼에 돌려준다", async () => {
    const binding = renderBinding("guest", async () => {
      throw new Error("연결 끊김");
    });

    await expect(binding().action({}, new FormData())).resolves.toEqual({ storeError: true });
    expect(order).toEqual([]);
    expect(binding().navigating).toBe(false);
  });

  it("처리기가 저장소 오류 상태를 주면 옮겨 가지 않고 그 상태를 그대로 돌려준다", async () => {
    const binding = renderBinding("guest", async () => ({ ok: false, state: { storeError: true } }));

    await expect(binding().action({}, new FormData())).resolves.toEqual({ storeError: true });
    expect(order).toEqual([]);
  });

  it("이미 만든 궁합(created: false)이면 이벤트 없이 그 궁합 주소로 옮겨 간다", async () => {
    const binding = renderBinding("guest", async () => ({ ok: true, matchPath: "/ko/match/m1", created: false }));

    await act(async () => {
      await binding().action({}, new FormData());
    });

    expect(order).toEqual(["assign:/ko/match/m1"]);
  });

  it("성공한 제출 뒤에는 이동 중 표시가 켜져 폼이 다시 켜지지 않는다", async () => {
    const binding = renderBinding("guest", async () => ({ ok: true, matchPath: "/ko/match/m1" }));
    expect(binding().navigating).toBe(false);

    await act(async () => {
      await binding().action({}, new FormData());
    });

    expect(binding().navigating).toBe(true);
  });

  it("뒤로가기로 화면이 그대로 되살아나면 이동 중 표시가 꺼진다", async () => {
    const binding = renderBinding("guest", async () => ({ ok: true, matchPath: "/ko/match/m1" }));
    await act(async () => {
      await binding().action({}, new FormData());
    });

    act(() => {
      const event = new Event("pageshow") as PageTransitionEvent;
      Object.defineProperty(event, "persisted", { value: true });
      window.dispatchEvent(event);
    });

    expect(binding().navigating).toBe(false);
  });
});
