// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AD_UNLOCK_MESSAGES_KO } from "../messages";
import type { RewardedAdDriver, RewardedAdOutcome } from "../rewarded-ad";
import { RewardUnlockPanel } from "../RewardUnlockPanel";
import { uxKeyAd, type AdUnlockElement, type AdUnlockScreen } from "../ux-key";

// 이동은 이 파일에서 단언하지 않는다. 앱 라우터 밖에서도 그려지게 useRouter 만 바꿔 둔다.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

afterEach(() => {
  cleanup();
});

/** 요청 발급은 늘 새 요청을 내주고 상태 조회는 늘 아직 확인 전이라고 답하는 대역이다. */
const answeringFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const body = init?.method === "POST" ? { status: "created", requestId: "req-1" } : { status: "pending" };
  return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
}) as typeof fetch;

const offlineFetch = (async () => {
  throw new TypeError("Failed to fetch");
}) as typeof fetch;

/** 지금 패널은 누를 때 옛 `show(input)` 만 부른다. `prepare` 는 같은 결과를 내는 자리 값이다. */
function driverOf(outcome: RewardedAdOutcome): RewardedAdDriver {
  return {
    prepare: async () =>
      outcome.kind === "unavailable" ? outcome : { kind: "prepared", show: async () => outcome, dispose: () => {} },
    show: async () => outcome,
  };
}

function renderPanel(screen: AdUnlockScreen, options: { fetchImpl: typeof fetch; driver?: RewardedAdDriver }) {
  return render(
    createElement(RewardUnlockPanel, {
      screen,
      product: "luck-deep",
      subjectId: "subject-1",
      locale: "ko",
      unitPath: "/1234567/test_rewarded",
      messages: AD_UNLOCK_MESSAGES_KO,
      detailHref: "/result/subject-1/checkout",
      fetchImpl: options.fetchImpl,
      ...(options.driver === undefined ? {} : { driver: options.driver }),
    }),
  );
}

function byKey(root: ParentNode, screen: AdUnlockScreen, element: AdUnlockElement): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${uxKeyAd(screen, element)}"]`)];
}

async function pressWatch(container: HTMLElement, screen: AdUnlockScreen): Promise<void> {
  const [button] = byKey(container, screen, "watch_button");
  expect(button, "누르기 전 광고 보고 열기 버튼").toBeDefined();
  await act(async () => {
    fireEvent.click(button as Element);
  });
}

describe("광고 열기 패널", () => {
  it.each([
    ["01", 0],
    ["02", 1],
  ] as const)("%s 화면을 처음 그리면 브라우저 안내가 %i개 보인다", (screen, expected) => {
    const { container } = renderPanel(screen, { fetchImpl: answeringFetch });

    expect(byKey(container, screen, "watch_button")).toHaveLength(1);
    expect(byKey(container, screen, "reward_notice")).toHaveLength(1);
    expect(byKey(container, screen, "browser_note")).toHaveLength(expected);
  });

  it("광고 보고 열기를 눌러 볼 광고가 없다고 나오면 대체 안내와 다시 시도만 보이고 가격·결제 버튼은 없다", async () => {
    const { container } = renderPanel("01", { fetchImpl: answeringFetch, driver: driverOf({ kind: "unavailable", reason: "no_fill" }) });

    await pressWatch(container, "01");

    await waitFor(() => expect(byKey(container, "01", "unavailable_message")).toHaveLength(1));
    expect(byKey(container, "01", "unavailable_message")[0]?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.unavailable);
    expect(byKey(container, "01", "retry_button")).toHaveLength(1);
    expect(byKey(container, "01", "watch_button")).toHaveLength(0);
    expect(container.textContent).not.toMatch(/\d[\d,]*\s*원|₩|\$\s?\d/);
    expect(container.querySelectorAll('[data-ux-key="ux.open_to_unlock.04.pay_button"]')).toHaveLength(0);
  });

  it("광고를 끝까지 보지 않고 닫으면 끝까지 보지 않았다는 실패 문구가 보인다", async () => {
    const { container } = renderPanel("02", { fetchImpl: answeringFetch, driver: driverOf({ kind: "closed_early" }) });

    await pressWatch(container, "02");

    await waitFor(() => expect(byKey(container, "02", "fail_message")).toHaveLength(1));
    expect(byKey(container, "02", "fail_message")[0]?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.failNotFinished);
    expect(byKey(container, "02", "retry_button")).toHaveLength(1);
  });

  it("광고 보고 열기를 눌렀는데 인터넷 연결이 끊겨 있으면 연결 끊김 문구와 다시 시도가 보인다", async () => {
    const { container } = renderPanel("02", { fetchImpl: offlineFetch });

    await pressWatch(container, "02");

    await waitFor(() => expect(byKey(container, "02", "fail_message")).toHaveLength(1));
    expect(byKey(container, "02", "fail_message")[0]?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.failOffline);
    expect(byKey(container, "02", "retry_button")).toHaveLength(1);
  });
});
