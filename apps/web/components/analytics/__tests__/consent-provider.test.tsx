// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest, trackEvent } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { ConsentProvider } from "../ConsentProvider";

const route = vi.hoisted(() => ({ path: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.path }));

afterEach(() => {
  cleanup();
  resetAnalyticsForTest();
  resetConsentForTest();
  document.cookie = "analytics_consent_2=; Max-Age=0; Path=/";
});

function renderPage() {
  return render(
    <ConsentProvider initialConsent={null} measurementId={null} siteOrigin="https://crossfate.app" locale="ko">
      <main>
        <h1 tabIndex={-1}>시작 제목</h1>
      </main>
    </ConsentProvider>,
  );
}

function banner(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-ux-key="ux.epic_20261102.05.banner"]');
}

function button(kind: "accept" | "reject"): HTMLElement {
  return document.querySelector<HTMLElement>(`[data-sdlc-consent=${kind}]`) as HTMLElement;
}

describe("동의 배너가 닫힐 때의 포커스", () => {
  it("본문 제목에 포커스가 있을 때 허용을 누르면 포커스가 제목에 그대로 남는다", () => {
    renderPage();
    const heading = document.querySelector("h1") as HTMLElement;
    heading.focus();

    fireEvent.click(button("accept"));

    expect(banner()).toBeNull();
    expect(document.activeElement).toBe(heading);
  });

  it("배너 안 거부 단추에 포커스가 있을 때 누르면 포커스가 본문 main 으로 간다", () => {
    renderPage();
    button("reject").focus();

    fireEvent.click(button("reject"));

    expect(banner()).toBeNull();
    expect(document.activeElement).toBe(document.querySelector("main"));
  });
});

describe("동의를 고르기 전에 문서를 새로 열지 않고 화면을 옮긴 때", () => {
  it("앞 화면으로 돌아와 허용해도 앞서 떠난 방문의 기록은 나가지 않는다", () => {
    const probe = installGtagProbe({});
    const page = () => (
      <ConsentProvider initialConsent={null} measurementId="G-TEST0000" siteOrigin="https://crossfate.app" locale="ko">
        <main />
      </ConsentProvider>
    );
    route.path = "/ko";
    window.history.replaceState(null, "", "/ko");
    const view = render(page());
    const move = (path: string) => {
      window.history.pushState(null, "", path);
      route.path = path;
      view.rerender(page());
    };

    trackEvent("home_card_click", { card: "personal" });
    // 이 화면은 허용하기 전에 아무것도 쌓지 않는다.
    move("/birth");
    move("/ko");
    trackEvent("home_view", { layout: "dashboard" });
    fireEvent.click(button("accept"));

    expect(probe.calls.filter((call) => call.command === "event").map((call) => call.name)).toEqual(["home_view"]);
    probe.restore();
    route.path = "/";
    window.history.replaceState(null, "", "/");
  });
});

describe("예전 이름의 동의 쿠키가 있는 브라우저", () => {
  afterEach(() => {
    document.cookie = "analytics_consent=; Max-Age=0; Path=/";
  });

  it("허용했던 브라우저에는 띠가 다시 뜨고 고르면 닫힌 채로 남는다", () => {
    document.cookie = "analytics_consent=granted; Path=/";
    renderPage();
    expect(banner()).not.toBeNull();

    fireEvent.click(button("reject"));
    cleanup();
    renderPage();

    expect(banner()).toBeNull();
  });

  it("거부했던 브라우저에는 다시 묻지 않는다", () => {
    document.cookie = "analytics_consent=denied; Path=/";
    renderPage();
    expect(banner()).toBeNull();
  });
});

describe("동의 배너는 모달이 아니다", () => {
  it("ESC 와 배너 바깥 클릭에는 닫히지 않고 대화상자 표시도 없다", () => {
    renderPage();
    const section = banner() as HTMLElement;

    fireEvent.keyDown(document.body, { key: "Escape" });
    fireEvent.click(document.querySelector("main") as HTMLElement);

    expect(banner()).toBe(section);
    expect(section.getAttribute("role")).not.toBe("dialog");
    expect(section.getAttribute("aria-modal")).toBeNull();
  });
});
