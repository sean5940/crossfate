// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { TypeCtaLink } from "@/components/type-pages/TypeCtaLink";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { recordLinkMoves } from "@/test-support/link-moves";

const TYPE_KEY = "발산-순환-속전-확장-만기";
const GA4_DEFAULT_KEYS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"];

let probe: ReturnType<typeof installGtagProbe>;
let moves: string[] = [];
let stopMoves: () => void;

beforeEach(() => {
  moves = [];
  stopMoves = recordLinkMoves((href) => moves.push(`${href} 뒤 이벤트 ${clickEvents().length}건`));
  probe = installGtagProbe({ consent: "granted" });
});

afterEach(() => {
  cleanup();
  stopMoves();
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
});

function clickEvents() {
  return probe.calls.filter((call) => call.command === "event" && call.name === "type_cta_click");
}

/** GA4 기본 칸을 뺀 이벤트 매개변수다. */
function userParams(params: Record<string, unknown> | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(params ?? {}).filter(([key]) => !GA4_DEFAULT_KEYS.includes(key)));
}

function renderLink() {
  const view = render(
    <TypeCtaLink typeKey={TYPE_KEY} position="systems" href="/birth" variant="outline">
      내 유형 확인하기
    </TypeCtaLink>,
  );
  return view.getByRole("link");
}

describe("유형 페이지 버튼 클릭", () => {
  it("일반 클릭하면 유형 키와 버튼 위치를 담은 클릭 이벤트 1건을 보낸 뒤 생년월일 입력으로 이동한다", () => {
    fireEvent.click(renderLink());
    expect(clickEvents()).toHaveLength(1);
    expect(userParams(clickEvents()[0]?.params)).toEqual({ type_key: TYPE_KEY, cta_position: "systems" });
    expect(moves).toEqual(["/birth 뒤 이벤트 1건"]);
  });

  it("새 탭으로 여는 누름은 클릭 이벤트만 보내고 이동은 브라우저에 맡긴다", () => {
    expect(fireEvent.click(renderLink(), { metaKey: true })).toBe(true);
    expect(clickEvents()).toHaveLength(1);
    expect(moves).toEqual([]);
  });

  it("GA4 호출이 던져도 일반 클릭하면 생년월일 입력으로 이동한다", () => {
    const link = renderLink();
    (window as unknown as { gtag: () => void }).gtag = () => {
      throw new Error("GA4 가 막혔다");
    };
    expect(() => fireEvent.click(link)).not.toThrow();
    expect(moves).toEqual(["/birth 뒤 이벤트 0건"]);
  });
});
