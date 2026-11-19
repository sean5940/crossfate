// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 반응 저장 응답을 기다리는 동안의 표시와 저장소 오류 뒤의 표시를 본다(TC-014, TC-015).
 * 화면의 `fetch` 는 반응 다리(`createReactionBridge`)가 실제 `handleReactionRequest` 로 이어 준다.
 * 다리는 응답을 따로 기록하지 않으므로 이 파일이 `fetch` 를 한 번 더 감싸 상태 코드와 본문을 모은다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { reactionItemReducer } from "@/components/reactions/reaction-state";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectReactionMessages,
  loadRepresentatives,
} from "../../../integration_test/acceptance/result-expectation-gap/head-checks";

import { REACTION_KO, React, createReactionBridge, creatorCookieHeaderFor, diffCopy, loadReadings, restoreOwnerSecret, uxKey, useOwnerSecret } from "./support/shared";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture")).readingSourceModule);
vi.setConfig({ testTimeout: 60_000 });

const WAIT = { timeout: 1500 };
const live: Array<ReturnType<typeof createReactionBridge>> = [];

beforeEach(useOwnerSecret);
afterEach(() => {
  cleanup();
  for (const bridge of live.splice(0)) bridge.uninstall();
  restoreOwnerSecret();
});

/** 공통 머리 단언이다. Key 레지스트리와 반응 문구가 계획 값과 같은지 먼저 본다. */
async function head() {
  await expectKeysMatchRegistry();
  await expectReactionMessages("ko");
  expect(diffCopy(REACTION_KO, REACTION_MESSAGES_KO)).toEqual([]);
}

/** 대표 결과 R_MAIN 과 그 반응 항목을 만든다. 입력 목록이 비면 여기서 assertion 으로 멈춘다. */
async function prepare() {
  await expectFixturesReady();
  const { R_MAIN, k1, k2 } = await loadRepresentatives();
  const entries = await loadReadings(["ko"]);
  const { selectReactionItems } = await import("@/server/result-view/reaction-items");
  const features = entries.find((entry) => entry.id === R_MAIN)?.readings.ko?.personality.features ?? [];
  const items = selectReactionItems(features).map(({ itemKey, text }) => ({ itemKey, text }));
  return { resultId: R_MAIN as string, k1: k1 as string, k2: k2 as string, items };
}

type Prepared = Awaited<ReturnType<typeof prepare>>;

function mount(prepared: Prepared) {
  const store = createMemoryReactionStore();
  const bridge = createReactionBridge({ store, cookie: () => creatorCookieHeaderFor([prepared.resultId]) });
  bridge.install();
  live.push(bridge);
  // 다리 위에 한 겹 더 씌워 응답의 상태 코드와 본문을 모은다
  const responses: Array<{ status: number; body: unknown }> = [];
  const inner = globalThis.fetch;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const response = await inner(url, init);
    responses.push({ status: response.status, body: await response.clone().json() });
    return response;
  });
  const view = render(<ReactionList resultId={prepared.resultId} items={prepared.items} saved={{}} messages={REACTION_MESSAGES_KO} />);
  return { store, bridge, responses, container: view.container };
}

const selector = (name: string) => `[data-ux-key="${uxKey(name)}"]`;
const itemAt = (container: HTMLElement, index: number) => container.querySelectorAll(selector("03.reaction_item"))[index] ?? null;
const partOf = (item: Element | null, name: string) => item?.querySelector(selector(name)) ?? null;
const pressedOf = (element: Element | null) => element?.getAttribute("aria-pressed");
const isDisabled = (element: Element | null) => (element as HTMLButtonElement | null)?.disabled;
const press = (element: Element | null) => {
  expect(element, "누를 버튼").not.toBeNull();
  if (element !== null) {
    (element as HTMLElement).focus();
    fireEvent.click(element);
  }
};

it("TC-result-expectation-gap-014 저장 응답을 기다리는 동안 진행 중 표시가 보이고 요청이 하나만 나간다", async () => {
  await head();
  const prepared = await prepare();
  const { container, bridge } = mount(prepared);
  const buttons = (index: number) => ({ yes: partOf(itemAt(container, index), "03.reaction_yes"), no: partOf(itemAt(container, index), "03.reaction_no") });
  expect([buttons(0).yes, buttons(0).no, buttons(1).yes].map((button) => button !== null), "k1·k2 버튼 존재").toEqual([true, true, true]);

  bridge.hold();
  press(buttons(0).yes);
  await waitFor(() => expect(itemAt(container, 0)?.getAttribute("aria-busy"), "k1 항목 aria-busy").toBe("true"), WAIT);
  // 기다리는 동안 같은 항목의 다른 선택지를 번갈아 누르고 다른 항목도 누른다
  press(buttons(0).no);
  press(buttons(0).yes);
  press(buttons(0).no);
  press(buttons(1).yes);
  await waitFor(() => expect(bridge.received[prepared.k2] ?? 0, "k2 요청 수").toBe(1), WAIT);

  const progress = partOf(itemAt(container, 0), "03.reaction_progress");
  expect(progress?.textContent?.trim(), "진행 중 표시 글").toBe(REACTION_KO.processing);
  expect(progress?.getAttribute("role"), "진행 중 표시 role").toBe("status");
  expect([isDisabled(buttons(0).yes), isDisabled(buttons(0).no)], "k1 두 버튼 disabled").toEqual([true, true]);
  expect(bridge.received[prepared.k1], "응답 전 k1 요청 수").toBe(1);

  bridge.release();
  await waitFor(() => expect(pressedOf(partOf(itemAt(container, 0), "03.reaction_yes")), "응답 뒤 k1 맞다").toBe("true"), WAIT);
  expect(partOf(itemAt(container, 0), "03.reaction_progress"), "응답 뒤 진행 중 표시").toBeNull();
  expect(bridge.received[prepared.k1], "응답 뒤 k1 요청 수").toBe(1);

  // 리듀서도 같은 규칙이다. idle 에서 누르면 loading 으로 가고 loading 에서 누르면 그대로다
  expect(reactionItemReducer({ saved: null, phase: "idle" }, { type: "press", value: "yes" }), "idle 에서 누름").toEqual({ saved: null, phase: "loading" });
  expect(reactionItemReducer({ saved: null, phase: "loading" }, { type: "press", value: "no" }), "loading 에서 누름").toEqual({ saved: null, phase: "loading" });
});

it("TC-result-expectation-gap-015 저장소 오류면 저장됨이 보이지 않고 다시 눌러 저장할 수 있다", async () => {
  await head();
  const prepared = await prepare();
  const { container, store, bridge, responses } = mount(prepared);
  const yes = () => partOf(itemAt(container, 0), "03.reaction_yes");
  const no = () => partOf(itemAt(container, 0), "03.reaction_no");
  expect([yes(), no()].map((button) => button !== null), "k1 버튼 둘").toEqual([true, true]);

  store.failNext("saveReaction");
  press(yes());
  await waitFor(() => expect(partOf(itemAt(container, 0), "03.reaction_error"), "오류 문구").not.toBeNull(), WAIT);

  expect(responses[0], "첫 응답").toEqual({ status: 500, body: { status: "error", code: "store_failed" } });
  expect(store.snapshot().length, "저장소 기록 수").toBe(0);
  expect(partOf(itemAt(container, 0), "03.reaction_saved"), "저장됨").toBeNull();
  const error = partOf(itemAt(container, 0), "03.reaction_error");
  expect(error?.textContent?.trim(), "오류 문구 글").toBe(REACTION_KO.errorServer);
  expect(error?.getAttribute("role"), "오류 문구 role").toBe("alert");
  expect([pressedOf(yes()), pressedOf(no())], "눌림").toEqual(["false", "false"]);
  expect([isDisabled(yes()), isDisabled(no())], "disabled").toEqual([false, false]);
  expect(document.activeElement, "초점").toBe(yes());

  press(yes());
  await waitFor(() => expect(store.snapshot().length, "다시 누른 뒤 저장소 기록 수").toBe(1), WAIT);
  await waitFor(() => expect(partOf(itemAt(container, 0), "03.reaction_saved"), "다시 누른 뒤 저장됨").not.toBeNull(), WAIT);
  expect(store.snapshot()[0], "저장소 기록").toMatchObject({ resultId: prepared.resultId, itemKey: prepared.k1, value: "yes" });
  expect(partOf(itemAt(container, 0), "03.reaction_error"), "다시 누른 뒤 오류 문구").toBeNull();
  expect(bridge.received[prepared.k1], "다리가 받은 k1 요청 수").toBe(2);
});
