// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 반응 항목의 선택지를 눌러 저장하고 덮어쓰는 흐름을 본다(TC-010, TC-011).
 * 화면의 `fetch` 는 반응 다리(`createReactionBridge`)가 실제 `handleReactionRequest` 로 이어 주고
 * 저장소는 메모리 구현이다. 항목은 대표 결과 R_MAIN 의 읽기에서 `selectReactionItems` 로 만든다.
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

function mount(prepared: Prepared) {
  const store = createMemoryReactionStore();
  const bridge = createReactionBridge({ store, cookie: () => creatorCookieHeaderFor([prepared.resultId]) });
  bridge.install();
  live.push(bridge);
  const view = render(<ReactionList resultId={prepared.resultId} items={prepared.items} saved={{}} messages={REACTION_MESSAGES_KO} />);
  return { store, bridge, container: view.container };
}

const selector = (name: string) => `[data-ux-key="${uxKey(name)}"]`;
const itemAt = (container: HTMLElement, index: number) => container.querySelectorAll(selector("03.reaction_item"))[index] ?? null;
const partOf = (item: Element | null, name: string) => item?.querySelector(selector(name)) ?? null;
const pressedOf = (element: Element | null) => element?.getAttribute("aria-pressed");
const press = (element: Element | null) => {
  expect(element, "누를 버튼").not.toBeNull();
  if (element !== null) fireEvent.click(element);
};

it("TC-result-expectation-gap-010 맞다를 고르면 저장소에 반응 기록 1건이 남고 응답 뒤에 저장됨이 보인다", async () => {
  await head();
  const prepared = await prepare();

  for (const value of ["yes", "no"] as const) {
    const otherValue = value === "yes" ? "no" : "yes";
    const { container, store, bridge } = mount(prepared);
    const choice = partOf(itemAt(container, 0), `03.reaction_${value}`);
    expect(choice, `${value} 버튼`).not.toBeNull();

    // 응답을 미룬 동안에는 저장됨이 없고 두 버튼이 눌리지 않았다(낙관적 표시 없음)
    bridge.hold();
    const t0 = Date.now();
    press(choice);
    await waitFor(() => expect(bridge.received[prepared.k1] ?? 0).toBe(1), WAIT);
    expect(partOf(itemAt(container, 0), "03.reaction_saved"), `${value} 응답 전 저장됨`).toBeNull();
    expect([pressedOf(partOf(itemAt(container, 0), `03.reaction_${value}`)), pressedOf(partOf(itemAt(container, 0), `03.reaction_${otherValue}`))], `${value} 응답 전 눌림`).toEqual(["false", "false"]);

    bridge.release();
    await waitFor(() => expect(partOf(itemAt(container, 0), "03.reaction_saved"), "응답 뒤 저장됨").not.toBeNull(), WAIT);
    const t1 = Date.now();

    const records = store.snapshot();
    expect(records.length, `${value} 저장소 기록 수`).toBe(1);
    expect(records[0], `${value} 저장소 기록`).toMatchObject({ resultId: prepared.resultId, itemKey: prepared.k1, value });
    expect(records[0]?.reactedAt.getTime() ?? Number.NaN, `${value} reactedAt 은 t0 이상`).toBeGreaterThanOrEqual(t0);
    expect(records[0]?.reactedAt.getTime() ?? Number.NaN, `${value} reactedAt 은 t1 이하`).toBeLessThanOrEqual(t1);

    const item = itemAt(container, 0);
    expect([pressedOf(partOf(item, `03.reaction_${value}`)), pressedOf(partOf(item, `03.reaction_${otherValue}`))], `${value} 응답 뒤 눌림`).toEqual(["true", "false"]);
    expect(partOf(item, "03.reaction_saved")?.textContent?.trim(), "저장됨 글").toBe(REACTION_KO.saved);
    const describedBy = partOf(item, `03.reaction_${value}`)?.getAttribute("aria-describedby") ?? "";
    expect(describedBy, "aria-describedby 값").not.toBe("");
    expect(container.ownerDocument.getElementById(describedBy)?.getAttribute("data-ux-key"), "aria-describedby 가 가리키는 요소").toBe(uxKey("03.reaction_clear_hint"));
    expect(partOf(itemAt(container, 1), "03.reaction_saved"), "다른 항목의 저장됨").toBeNull();

    cleanup();
    bridge.uninstall();
    live.splice(0);
  }
});

it("TC-result-expectation-gap-011 같은 항목을 다시 고르면 기록이 1건인 채 값과 시각이 바뀐다", async () => {
  await head();
  const prepared = await prepare();
  const { container, store, bridge } = mount(prepared);
  const yes = () => partOf(itemAt(container, 0), "03.reaction_yes");
  const no = () => partOf(itemAt(container, 0), "03.reaction_no");
  expect([yes(), no()].map((button) => button !== null), "k1 버튼 둘").toEqual([true, true]);

  press(yes());
  await waitFor(() => expect(pressedOf(yes()), "첫 응답 뒤 맞다").toBe("true"), WAIT);

  const t2 = Date.now();
  press(no());
  await waitFor(() => expect(pressedOf(no()), "둘째 응답 뒤 아니다").toBe("true"), WAIT);
  const t3 = Date.now();

  const records = store.snapshot();
  expect(records.length, "저장소 기록 수").toBe(1);
  expect(records[0], "저장소 기록").toMatchObject({ resultId: prepared.resultId, itemKey: prepared.k1, value: "no" });
  expect(records[0]?.reactedAt.getTime() ?? Number.NaN, "reactedAt 은 t2 이상").toBeGreaterThanOrEqual(t2);
  expect(records[0]?.reactedAt.getTime() ?? Number.NaN, "reactedAt 은 t3 이하").toBeLessThanOrEqual(t3);
  expect([pressedOf(no()), pressedOf(yes())], "눌림").toEqual(["true", "false"]);
  expect(partOf(itemAt(container, 0), "03.reaction_saved"), "저장됨").not.toBeNull();
  expect(bridge.received[prepared.k1], "다리가 받은 k1 요청 수").toBe(2);
  expect(bridge.bodies[1], "둘째 요청 본문").toMatchObject({ op: "save", value: "no" });
});
