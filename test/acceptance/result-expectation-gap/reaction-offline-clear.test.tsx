// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 네트워크가 끊겼을 때의 저장 시도와 반응 취소 실패 뒤의 표시를 본다(TC-016, TC-017).
 * 화면의 `fetch` 는 반응 다리(`createReactionBridge`)가 실제 `handleReactionRequest` 로 이어 준다.
 * 다리의 `offline()` 은 처리기를 부르지 않고 `Failed to fetch` 로 reject 하며 `navigator.onLine` 을 false 로 둔다.
 * 다리는 응답을 따로 기록하지 않으므로 이 파일이 `fetch` 를 한 번 더 감싸 상태 코드와 본문을 모은다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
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
  const { R_MAIN, k1 } = await loadRepresentatives();
  const entries = await loadReadings(["ko"]);
  const { selectReactionItems } = await import("@/server/result-view/reaction-items");
  const features = entries.find((entry) => entry.id === R_MAIN)?.readings.ko?.personality.features ?? [];
  const items = selectReactionItems(features).map(({ itemKey, text }) => ({ itemKey, text }));
  return { resultId: R_MAIN as string, k1: k1 as string, items };
}

type Prepared = Awaited<ReturnType<typeof prepare>>;

/** seed 가 있으면 그 기록을 저장소에 넣고 화면의 saved 에도 같은 값을 넘긴다(페이지가 넘기는 값과 같다). */
function mount(prepared: Prepared, seeded: "none" | "k1-yes") {
  const seed = seeded === "k1-yes" ? [{ resultId: prepared.resultId, itemKey: prepared.k1, value: "yes" as const, reactedAt: new Date("2026-11-02T10:00:00+09:00") }] : [];
  const store = createMemoryReactionStore(seed);
  const bridge = createReactionBridge({ store, cookie: () => creatorCookieHeaderFor([prepared.resultId]) });
  bridge.install();
  live.push(bridge);
  // 다리 위에 한 겹 더 씌워 응답의 상태 코드와 본문을 모은다. 오프라인으로 reject 하면 기록하지 않는다
  const responses: Array<{ status: number; body: unknown }> = [];
  const inner = globalThis.fetch;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const response = await inner(url, init);
    responses.push({ status: response.status, body: await response.clone().json() });
    return response;
  });
  const saved = seeded === "k1-yes" ? { [prepared.k1]: "yes" as const } : {};
  const view = render(<ReactionList resultId={prepared.resultId} items={prepared.items} saved={saved} messages={REACTION_MESSAGES_KO} />);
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
const settleMs = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

it("TC-result-expectation-gap-016 네트워크가 끊긴 채 고르면 저장됨이 보이지 않고 다시 눌러 저장할 수 있다", async () => {
  await head();
  const prepared = await prepare();
  const { container, store, bridge } = mount(prepared, "none");
  const yes = () => partOf(itemAt(container, 0), "03.reaction_yes");
  const no = () => partOf(itemAt(container, 0), "03.reaction_no");
  expect([yes(), no()].map((button) => button !== null), "k1 버튼 둘").toEqual([true, true]);

  bridge.offline();
  press(yes());
  await waitFor(() => expect(partOf(itemAt(container, 0), "03.reaction_error"), "오류 문구").not.toBeNull(), WAIT);

  expect(bridge.handled[prepared.k1] ?? 0, "오프라인 동안 처리기 호출 수").toBe(0);
  expect(store.snapshot().length, "저장소 기록 수").toBe(0);
  expect(partOf(itemAt(container, 0), "03.reaction_saved"), "저장됨").toBeNull();
  expect(partOf(itemAt(container, 0), "03.reaction_error")?.textContent?.trim(), "오류 문구 글").toBe(REACTION_KO.errorOffline);
  expect([isDisabled(yes()), isDisabled(no())], "두 버튼 disabled").toEqual([false, false]);

  // 온라인으로 돌려도 누르기 전에는 요청이 다시 나가지 않는다
  bridge.online();
  window.dispatchEvent(new Event("online"));
  await settleMs(100);
  expect(bridge.received[prepared.k1], "온라인으로 돌린 뒤 다리가 받은 요청 수").toBe(1);

  press(yes());
  await waitFor(() => expect(store.snapshot().length, "다시 누른 뒤 저장소 기록 수").toBe(1), WAIT);
  await waitFor(() => expect(partOf(itemAt(container, 0), "03.reaction_saved"), "다시 누른 뒤 저장됨").not.toBeNull(), WAIT);
  expect(store.snapshot()[0], "저장소 기록").toMatchObject({ resultId: prepared.resultId, itemKey: prepared.k1, value: "yes" });
});

it("TC-result-expectation-gap-017 반응 취소에 실패하면 저장된 값이 그대로 보이고 다시 눌러 지울 수 있다", async () => {
  await head();
  const prepared = await prepare();
  const first = mount(prepared, "k1-yes");
  const yes = () => partOf(itemAt(first.container, 0), "03.reaction_yes");
  const no = () => partOf(itemAt(first.container, 0), "03.reaction_no");
  expect(pressedOf(yes()), "처음 맞다 눌림").toBe("true");

  first.store.failNext("clearReaction");
  press(yes());
  await waitFor(() => expect(partOf(itemAt(first.container, 0), "03.reaction_error"), "오류 문구").not.toBeNull(), WAIT);

  expect(first.bridge.bodies[0], "첫 요청 본문").toMatchObject({ op: "clear" });
  expect(first.responses[0], "첫 응답").toEqual({ status: 500, body: { status: "error", code: "store_failed" } });
  expect(first.store.snapshot().length, "취소 실패 뒤 저장소 기록 수").toBe(1);
  expect(first.store.snapshot()[0], "취소 실패 뒤 저장소 기록").toMatchObject({ itemKey: prepared.k1, value: "yes" });
  expect(pressedOf(yes()), "취소 실패 뒤 맞다 눌림").toBe("true");
  expect(partOf(itemAt(first.container, 0), "03.reaction_saved"), "취소 실패 뒤 저장됨").not.toBeNull();
  expect(partOf(itemAt(first.container, 0), "03.reaction_error")?.textContent?.trim(), "오류 문구 글").toBe(REACTION_KO.errorServer);
  expect([isDisabled(yes()), isDisabled(no())], "두 버튼 disabled").toEqual([false, false]);

  press(yes());
  await waitFor(() => expect(first.store.snapshot().length, "다시 누른 뒤 저장소 기록 수").toBe(0), WAIT);
  await waitFor(() => expect(partOf(itemAt(first.container, 0), "03.reaction_saved"), "다시 누른 뒤 저장됨").toBeNull(), WAIT);
  expect([pressedOf(yes()), pressedOf(no())], "다시 누른 뒤 눌림").toEqual(["false", "false"]);
  expect(partOf(itemAt(first.container, 0), "03.reaction_error"), "다시 누른 뒤 오류 문구").toBeNull();

  // 새 seed 로 같은 전제를 만들고 오프라인으로 누른다
  cleanup();
  first.bridge.uninstall();
  const second = mount(prepared, "k1-yes");
  const yes2 = () => partOf(itemAt(second.container, 0), "03.reaction_yes");
  const no2 = () => partOf(itemAt(second.container, 0), "03.reaction_no");
  second.bridge.offline();
  press(yes2());
  await waitFor(() => expect(partOf(itemAt(second.container, 0), "03.reaction_error"), "오프라인 오류 문구").not.toBeNull(), WAIT);

  expect(second.store.snapshot().length, "오프라인 저장소 기록 수").toBe(1);
  expect(pressedOf(yes2()), "오프라인 맞다 눌림").toBe("true");
  expect(partOf(itemAt(second.container, 0), "03.reaction_saved"), "오프라인 저장됨").not.toBeNull();
  expect(partOf(itemAt(second.container, 0), "03.reaction_error")?.textContent?.trim(), "오프라인 오류 문구 글").toBe(REACTION_KO.errorOffline);
  expect([isDisabled(yes2()), isDisabled(no2())], "오프라인 두 버튼 disabled").toEqual([false, false]);
});
