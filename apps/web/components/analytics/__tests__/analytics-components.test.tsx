// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { AnalyticsLoader } from "../AnalyticsLoader";
import { TrackOnMount } from "../TrackOnMount";

const ORIGIN = "https://crossfate.app";
const w = window as unknown as { gtag?: unknown; dataLayer?: unknown[] };
let probe: ReturnType<typeof installGtagProbe> | null = null;

afterEach(() => {
  cleanup();
  probe?.restore();
  probe = null;
  resetAnalyticsForTest();
  resetConsentForTest();
  document.head.querySelectorAll("script").forEach((s) => s.remove());
  delete w.gtag;
  delete w.dataLayer;
});

function gtagScripts() {
  return document.head.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]');
}

describe("AnalyticsLoader", () => {
  it.each([null, "denied"] as const)("동의가 %s 이면 script 도 gtag 도 dataLayer 도 만들지 않는다", (consent) => {
    render(<AnalyticsLoader measurementId="G-TEST0000" siteOrigin={ORIGIN} consent={consent} />);
    expect(gtagScripts()).toHaveLength(0);
    expect(w.gtag).toBeUndefined();
    expect(w.dataLayer).toBeUndefined();
  });

  it("측정 ID 가 없으면 동의했어도 script 를 만들지 않는다", () => {
    render(<AnalyticsLoader measurementId={null} siteOrigin={ORIGIN} consent="granted" />);
    expect(gtagScripts()).toHaveLength(0);
  });

  it("동의로 바뀌면 async script 를 한 번 넣고 config 를 개인정보 옵션과 함께 부른다", () => {
    const view = render(<AnalyticsLoader measurementId="G-TEST0000" siteOrigin={ORIGIN} consent={null} />);
    view.rerender(<AnalyticsLoader measurementId="G-TEST0000" siteOrigin={ORIGIN} consent="granted" />);
    view.rerender(<AnalyticsLoader measurementId="G-TEST0000" siteOrigin={ORIGIN} consent="granted" />);
    const scripts = gtagScripts();
    expect(scripts).toHaveLength(1);
    expect((scripts[0] as HTMLScriptElement).async).toBe(true);
    expect((scripts[0] as HTMLScriptElement).src).toContain("id=G-TEST0000");
    const config = (w.dataLayer ?? []).map((e) => Array.from(e as ArrayLike<unknown>)).find((c) => c[0] === "config");
    expect(config?.[2]).toMatchObject({
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  });
});

describe("TrackOnMount", () => {
  it("StrictMode 로 효과가 두 번 돌아도 이벤트는 한 번만 나간다", () => {
    probe = installGtagProbe({ consent: "granted" });
    render(
      <StrictMode>
        <TrackOnMount event="home_view" params={{ layout: "dashboard" }} />
      </StrictMode>,
    );
    expect(probe.calls.filter((c) => c.name === "home_view")).toHaveLength(1);
  });
});
