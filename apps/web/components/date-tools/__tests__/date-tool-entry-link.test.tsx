// @vitest-environment jsdom
/**
 * 날짜 도구 입구가 보내는 값과 가는 곳을 본다. 누름을 세고 옮기는 일은 `EventLink` 시험이 본다.
 */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { recordLinkMoves } from "@/test-support/link-moves";

import { DateToolEntryList } from "../DateToolEntryList";

let probe: ReturnType<typeof installGtagProbe>;
/** 이동할 때마다 그 주소와 그때까지 보낸 누름 이벤트 수를 적는다. */
let moves: Array<{ url: string; clicksBefore: number }> = [];
let stopMoves: () => void;

const clicks = () => probe.calls.filter((call) => call.name === "date_tool_entry_click");

function reinstallProbe(consent: "granted" | "denied"): void {
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
  probe = installGtagProbe({ consent });
}

beforeEach(() => {
  moves = [];
  stopMoves = recordLinkMoves((url) => moves.push({ url, clicksBefore: clicks().length }));
  probe = installGtagProbe({ consent: "granted" });
});

afterEach(() => {
  cleanup();
  stopMoves();
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
});

function entry(tool: string, place: "home" | "result" = "result"): HTMLElement {
  const { container } = render(<DateToolEntryList locale="ko" place={place} />);
  const link = container.querySelector<HTMLElement>(`[data-date-tool-entry="${tool}"]`);
  if (!link) throw new Error(`${tool} 입구가 없다`);
  return link;
}

describe("날짜 도구 입구 누름", () => {
  it.each([
    ["home", "manse"],
    ["result", "iljin"],
    ["result", "taekil"],
  ] as const)("%s 자리의 %s 를 누르면 이벤트를 한 번 보낸 뒤 그 도구로 옮긴다", (place, tool) => {
    fireEvent.click(entry(tool, place));
    expect(clicks()).toHaveLength(1);
    expect(clicks()[0]?.params).toMatchObject({ place, tool });
    expect(moves).toEqual([{ url: `/${tool}`, clicksBefore: 1 }]);
    expect(probe.calls.filter((call) => call.name === "home_card_click")).toHaveLength(0);
  });

  it("새 탭으로 여는 누름은 기본 동작을 두고 이벤트만 보낸다", () => {
    expect(fireEvent.click(entry("iljin"), { metaKey: true }), "기본 동작을 막지 않는다").toBe(true);
    expect(clicks().map((call) => call.params?.tool)).toEqual(["iljin"]);
    expect(moves).toEqual([]);
  });

  it("분석을 거부했으면 이벤트 없이 이동한다", () => {
    reinstallProbe("denied");
    fireEvent.click(entry("manse"));
    expect(clicks()).toHaveLength(0);
    expect(moves.map(({ url }) => url)).toEqual(["/manse"]);
  });
});
