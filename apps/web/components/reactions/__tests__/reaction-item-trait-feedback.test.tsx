// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 반응 항목에서 저장한 뒤 나가는 `trait_feedback` 수와 `variant` 를 본다. 인수 시험 TC-026 이 보지 않는 경우만 둔다.
 * 서버는 저장 요청에 그 값을 답하는 가짜 fetch 하나로 대신한다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ReactionItem } from "@/components/reactions/ReactionItem";
import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { resetConsentForTest } from "@/lib/analytics/consent-client";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import type { ReactionValue } from "@/server/reactions/reaction-store";
import { SUBTYPE_SENTENCE_CODES } from "@/server/result-view/subtypes";
import type { TraitAxis } from "@/server/result-view/timing-item";

const YES = '[data-ux-key="ux.result_expectation_gap.03.reaction_yes"]';

let probe: ReturnType<typeof installGtagProbe> | null = null;

const feedbacks = () => (probe?.calls ?? []).filter((call) => call.name === "trait_feedback");

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  probe?.restore();
  probe = null;
  resetAnalyticsForTest();
  resetConsentForTest();
});

function stubSaveFetch(): void {
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)) as { value?: ReactionValue };
    return new Response(JSON.stringify({ status: "saved", value: body.value }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });
}

function item(axis?: TraitAxis): React.ReactElement {
  return <ReactionItem resultId="r1" itemKey="axis_e1:high:0" text="특징 문장" saved={null} messages={REACTION_MESSAGES_KO} axis={axis} />;
}

async function pressYesAndWaitSaved(container: HTMLElement): Promise<void> {
  const button = container.querySelector(YES);
  expect(button, "맞다 버튼").not.toBeNull();
  if (button !== null) fireEvent.click(button);
  await waitFor(() => expect(container.querySelector(YES)?.getAttribute("aria-pressed")).toBe("true"));
}

describe("반응 저장 뒤 trait_feedback", () => {
  it("StrictMode 로 그린 항목에서 맞다를 눌러 저장되면 trait_feedback 이 그 소축과 맞다 값으로 한 번만 나간다", async () => {
    probe = installGtagProbe({ consent: "granted" });
    stubSaveFetch();
    const { container } = render(<React.StrictMode>{item("E1")}</React.StrictMode>);

    await pressYesAndWaitSaved(container);

    await waitFor(() => expect(feedbacks()).toHaveLength(1));
    expect(feedbacks()[0]?.params).toMatchObject({ axis: "E1", value: "yes" });
  });

  it("세부형 코드가 붙은 반응 목록 항목에서 맞다를 눌러 저장되면 trait_feedback 이 그 코드를 variant 로 담아 한 번만 나간다", async () => {
    probe = installGtagProbe({ consent: "granted" });
    stubSaveFetch();
    const code = SUBTYPE_SENTENCE_CODES[0];
    expect(code, "세부형 문장 코드").toBeDefined();
    const { container } = render(
      <React.StrictMode>
        <ReactionList
          resultId="r1"
          items={[{ itemKey: `subtype32:${code}:2`, text: "세부형 문장", axis: "E1", variant: code }]}
          saved={{}}
          messages={REACTION_MESSAGES_KO}
        />
      </React.StrictMode>,
    );

    await pressYesAndWaitSaved(container);

    await waitFor(() => expect(feedbacks()).toHaveLength(1));
    expect(feedbacks()[0]?.params).toMatchObject({ axis: "E1", value: "yes", variant: code });
  });

  it("소축을 받지 않은 항목에서 맞다를 눌러 저장돼도 trait_feedback 이 나가지 않는다", async () => {
    probe = installGtagProbe({ consent: "granted" });
    stubSaveFetch();
    const { container } = render(item());

    await pressYesAndWaitSaved(container);

    expect(feedbacks()).toHaveLength(0);
  });
});
