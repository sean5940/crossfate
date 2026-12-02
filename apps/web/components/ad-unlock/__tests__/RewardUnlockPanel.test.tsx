// @vitest-environment jsdom

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AdConsent } from "@/lib/analytics/ad-consent";

import { AD_UNLOCK_MESSAGES_KO } from "../messages";
import type { RewardedAdDriver, RewardedAdOutcome, RewardedAdUnavailable } from "../rewarded-ad";
import { RewardUnlockPanel } from "../RewardUnlockPanel";
import { AD_UNAVAILABLE_REASON_ATTR, uxKeyAd, uxKeyRedo, type AdUnlockScreen } from "../ux-key";

// 이동은 이 파일에서 단언하지 않는다. 앱 라우터 밖에서도 그려지게 useRouter 만 바꿔 둔다.
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));

afterEach(() => {
  cleanup();
});

/** 요청 발급은 늘 새 요청을 내주고 상태 조회는 늘 아직 확인 전이라고 답하는 대역이다. */
function answeringFetch() {
  return vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const body = init?.method === "POST" ? { status: "created", requestId: "req-1" } : { status: "pending" };
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  });
}

const offlineFetch = (async () => {
  throw new TypeError("Failed to fetch");
}) as typeof fetch;

/** 준비 결과를 늘 같게 내는 손 대역이다. 준비되면 띄운 광고는 `outcome` 으로 끝난다. */
function driverOf(outcome: RewardedAdOutcome | RewardedAdUnavailable) {
  const prepare = vi.fn<RewardedAdDriver["prepare"]>(async () =>
    outcome.kind === "unavailable" ? outcome : { kind: "prepared", show: async () => outcome, dispose: () => {} },
  );
  return { prepare };
}

function renderPanel(
  screen: AdUnlockScreen,
  options: { fetchImpl: typeof fetch; driver: RewardedAdDriver; adConsent?: () => AdConsent },
) {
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
      driver: options.driver,
      ...(options.adConsent === undefined ? {} : { adConsent: options.adConsent }),
    }),
  );
}

function byKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

describe("광고 열기 패널", () => {
  it.each([
    ["01", 0],
    ["02", 1],
  ] as const)("%s 화면을 열면 준비 중 안내 뒤 끝까지 보기 고지와 광고 버튼이 차례로 보이고 브라우저 안내는 %i개다", async (screen, expected) => {
    const { container } = renderPanel(screen, { fetchImpl: answeringFetch() as typeof fetch, driver: driverOf({ kind: "closed_after_grant" }) });

    expect(byKey(container, uxKeyRedo(screen, "preparing_message"))).toHaveLength(1);
    expect(byKey(container, uxKeyAd(screen, "watch_button"))).toHaveLength(0);

    await waitFor(() => expect(byKey(container, uxKeyAd(screen, "watch_button"))).toHaveLength(1));
    const [end] = byKey(container, uxKeyRedo(screen, "end_notice"));
    const [watch] = byKey(container, uxKeyAd(screen, "watch_button"));
    expect(end?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.endNotice);
    expect(Boolean((end as Element).compareDocumentPosition(watch as Element) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true);
    expect(byKey(container, uxKeyRedo(screen, "preparing_message"))).toHaveLength(0);
    expect(byKey(container, uxKeyAd(screen, "browser_note"))).toHaveLength(expected);
  });

  it("광고 재고가 비면 빈 재고 까닭을 단 안내와 다시 시도만 보이고 광고 버튼은 없다", async () => {
    const { container } = renderPanel("01", {
      fetchImpl: answeringFetch() as typeof fetch,
      driver: driverOf({ kind: "unavailable", reason: "no_fill" }),
    });

    await waitFor(() => expect(byKey(container, uxKeyAd("01", "unavailable_message"))).toHaveLength(1));
    const [notice] = byKey(container, uxKeyAd("01", "unavailable_message"));
    expect(notice?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.unavailable);
    expect(notice?.getAttribute(AD_UNAVAILABLE_REASON_ATTR)).toBe("no_fill");
    expect(byKey(container, uxKeyAd("01", "retry_button"))).toHaveLength(1);
    expect(byKey(container, uxKeyAd("01", "watch_button"))).toHaveLength(0);
  });

  it("광고 동의를 거절한 브라우저에서 열면 요청 없이 동의 바꾸기 버튼이 보인다", async () => {
    const fetchImpl = answeringFetch();
    const driver = driverOf({ kind: "closed_after_grant" });
    const { container } = renderPanel("02", { fetchImpl: fetchImpl as typeof fetch, driver, adConsent: () => "denied" });

    await waitFor(() => expect(byKey(container, uxKeyRedo("02", "consent_change"))).toHaveLength(1));
    expect(byKey(container, uxKeyAd("02", "unavailable_message"))[0]?.getAttribute(AD_UNAVAILABLE_REASON_ATTR)).toBe("no_consent");
    expect(byKey(container, uxKeyAd("02", "retry_button"))).toHaveLength(0);
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(driver.prepare).not.toHaveBeenCalled();
  });

  it("광고를 끝까지 보지 않고 닫으면 확인 실패 문구가 아니라 중간 이탈 안내와 다시 보기가 보인다", async () => {
    const { container } = renderPanel("02", { fetchImpl: answeringFetch() as typeof fetch, driver: driverOf({ kind: "closed_early" }) });

    await waitFor(() => expect(byKey(container, uxKeyAd("02", "watch_button"))).toHaveLength(1));
    fireEvent.click(byKey(container, uxKeyAd("02", "watch_button"))[0] as Element);

    await waitFor(() => expect(byKey(container, uxKeyRedo("02", "early_close_message"))).toHaveLength(1));
    expect(byKey(container, uxKeyRedo("02", "early_close_message"))[0]?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.earlyClose);
    expect(byKey(container, uxKeyRedo("02", "rewatch_button"))).toHaveLength(1);
    expect(byKey(container, uxKeyAd("02", "fail_message"))).toHaveLength(0);
    expect(container.textContent).not.toContain(AD_UNLOCK_MESSAGES_KO.failNotConfirmed);
  });

  it("준비하다 인터넷 연결이 끊기면 광고를 불러올 수 없다는 안내와 다시 시도가 보인다", async () => {
    const { container } = renderPanel("02", { fetchImpl: offlineFetch, driver: driverOf({ kind: "closed_after_grant" }) });

    await waitFor(() => expect(byKey(container, uxKeyAd("02", "unavailable_message"))).toHaveLength(1));
    const [notice] = byKey(container, uxKeyAd("02", "unavailable_message"));
    expect(notice?.textContent).toBe(AD_UNLOCK_MESSAGES_KO.unavailableUnsupported);
    expect(notice?.getAttribute(AD_UNAVAILABLE_REASON_ATTR)).toBe("unsupported");
    expect(byKey(container, uxKeyAd("02", "retry_button"))).toHaveLength(1);
  });
});
