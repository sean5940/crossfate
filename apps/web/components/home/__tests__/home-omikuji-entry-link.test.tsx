// @vitest-environment jsdom
/** 첫 화면 뽑기 입구가 보내는 값과 가는 곳을 본다 (ADR-0055 2.2). 누름을 세고 옮기는 일은 `EventLink` 시험이 본다. */
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { recordLinkMoves } from "@/test-support/link-moves";
import { HomeOmikujiEntryLink } from "../HomeOmikujiEntryLink";

let probe: ReturnType<typeof installGtagProbe>;
let moves: string[] = [];
let stopMoves: () => void;

beforeEach(() => {
  moves = [];
  stopMoves = recordLinkMoves((href) => moves.push(href));
  probe = installGtagProbe({ consent: "granted" });
});

afterEach(() => {
  cleanup();
  stopMoves();
  probe.restore();
  resetAnalyticsForTest();
  resetConsentForTest();
});

function renderLink() {
  const view = render(<HomeOmikujiEntryLink href="/santong">흔들어 오늘의 운세 뽑기</HomeOmikujiEntryLink>);
  return view.getByRole("link");
}

describe("HomeOmikujiEntryLink", () => {
  it("누르면 omikuji_entry_click 을 placement=home 으로 한 번 보내고 /santong 로 옮긴다", () => {
    fireEvent.click(renderLink());
    const clicks = probe.calls.filter((call) => call.name === "omikuji_entry_click");
    expect(clicks.map((call) => call.params?.placement)).toEqual(["home"]);
    expect(probe.calls.filter((call) => call.name === "home_card_click")).toHaveLength(0);
    expect(moves).toEqual(["/santong"]);
  });

  it.each([
    ["Ctrl", { ctrlKey: true }],
    ["가운데 단추", { button: 1 }],
  ])("새 탭으로 여는 누름(%s)은 세지도 가로채지도 않는다", (_label, init) => {
    expect(fireEvent.click(renderLink(), init), "기본 동작을 막지 않는다").toBe(true);
    expect(probe.calls).toHaveLength(0);
    expect(moves).toEqual([]);
  });
});
