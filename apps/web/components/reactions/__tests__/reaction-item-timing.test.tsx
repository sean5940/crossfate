// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 시기 항목(`variant="timing"`)의 맞다·아니다를 누른 뒤 나가는 요청과 응답 뒤 모양을 본다.
 * 서버는 가짜 fetch 하나로 대신한다. 저장 요청이면 그 값을, 지우기 요청이면 cleared 를 답한다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ReactionItem } from "@/components/reactions/ReactionItem";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import type { ReactionValue } from "@/server/reactions/reaction-store";

const ITEM_KEY = "axis_e2:mid:0";
const key = (element: string) => `[data-ux-key="ux.e2_e3_54_23.02.${element}"]`;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** 요청 본문을 모으는 가짜 fetch 를 건다. */
function stubFetch(): unknown[] {
  const bodies: unknown[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as { op: string; value?: ReactionValue };
    bodies.push(body);
    const reply = body.op === "save" ? { status: "saved", value: body.value } : { status: "cleared" };
    return new Response(JSON.stringify(reply), { status: 200, headers: { "content-type": "application/json" } });
  });
  return bodies;
}

function mount(saved: ReactionValue | null): HTMLElement {
  return render(
    <ReactionItem variant="timing" resultId="r1" itemKey={ITEM_KEY} text="시기 문장" saved={saved} messages={REACTION_MESSAGES_KO} />,
  ).container;
}

function press(container: HTMLElement, element: string): void {
  const button = container.querySelector(key(element));
  expect(button, element).not.toBeNull();
  if (button !== null) fireEvent.click(button);
}

const pressed = (container: HTMLElement) =>
  ["timing_yes", "timing_no"].map((element) => container.querySelector(key(element))?.getAttribute("aria-pressed"));

describe("시기 항목 누르기", () => {
  it("고르지 않은 시기 항목에서 맞다를 누르면 응답 뒤 맞다가 눌리고 저장됨과 지우기 안내가 보인다", async () => {
    const bodies = stubFetch();
    const container = mount(null);

    press(container, "timing_yes");

    await waitFor(() => expect(pressed(container)).toEqual(["true", "false"]));
    expect(bodies).toEqual([{ resultId: "r1", itemKey: ITEM_KEY, op: "save", value: "yes" }]);
    expect(container.querySelector(key("timing_saved"))?.textContent).toBe(REACTION_MESSAGES_KO.saved);
    expect(container.querySelector(key("timing_clear_hint"))).not.toBeNull();
  });

  it("맞다가 저장된 시기 항목에서 아니다를 누르면 아니다 값으로 저장 요청이 나가고 아니다만 눌린다", async () => {
    const bodies = stubFetch();
    const container = mount("yes");

    press(container, "timing_no");

    await waitFor(() => expect(pressed(container)).toEqual(["false", "true"]));
    expect(bodies).toEqual([{ resultId: "r1", itemKey: ITEM_KEY, op: "save", value: "no" }]);
  });

  it("맞다가 저장된 시기 항목에서 맞다를 다시 누르면 지우기 요청이 나가고 저장됨 표시가 사라진다", async () => {
    const bodies = stubFetch();
    const container = mount("yes");

    press(container, "timing_yes");

    await waitFor(() => expect(container.querySelector(key("timing_saved"))).toBeNull());
    expect(bodies).toEqual([{ resultId: "r1", itemKey: ITEM_KEY, op: "clear" }]);
    expect(pressed(container)).toEqual(["false", "false"]);
  });
});
