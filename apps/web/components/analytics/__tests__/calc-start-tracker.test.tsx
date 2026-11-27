// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AnalyticsConsent } from "@/lib/analytics/consent";

const consent = vi.hoisted(() => ({ value: null as AnalyticsConsent }));
const trackEvent = vi.hoisted(() => vi.fn());

vi.mock("@/lib/analytics/client", () => ({ trackEvent }));
vi.mock("@/lib/analytics/consent-client", () => ({ getConsent: () => consent.value }));

import { CalcStartTracker } from "../CalcStartTracker";

afterEach(() => {
  cleanup();
  trackEvent.mockReset();
  consent.value = null;
});

describe("CalcStartTracker", () => {
  it("동의한 상태에서 입력 화면을 열면 calc_start 가 빈 매개변수로 한 번 나간다", () => {
    consent.value = "granted";
    render(<CalcStartTracker />);
    expect(trackEvent.mock.calls).toEqual([["calc_start", {}]]);
  });

  it("거부한 상태에서 입력 화면을 열면 calc_start 가 나가지 않는다", () => {
    consent.value = "denied";
    render(<CalcStartTracker />);
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("고르기 전에 열고 화면이 열린 채 허용으로 바뀌어도 calc_start 가 나가지 않는다", () => {
    const view = render(<CalcStartTracker />);
    consent.value = "granted";
    view.rerender(<CalcStartTracker />);
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it("동의한 상태에서 StrictMode 로 효과가 두 번 돌아도 calc_start 는 한 번만 나간다", () => {
    consent.value = "granted";
    render(
      <StrictMode>
        <CalcStartTracker />
      </StrictMode>,
    );
    expect(trackEvent).toHaveBeenCalledTimes(1);
  });

  it("입력 화면에 놓은 표지 요소는 hidden 이고 글자가 없다", () => {
    const { container } = render(<CalcStartTracker />);
    const mark = container.querySelector('[data-ux-key="ux.epic_20261116_i3.03.calc_start_mark"]');
    expect(mark?.hasAttribute("hidden")).toBe(true);
    expect(mark?.textContent).toBe("");
  });
});
