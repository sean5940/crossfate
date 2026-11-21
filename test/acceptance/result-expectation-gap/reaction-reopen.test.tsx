// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 저장한 선택지를 다시 눌러 지운 뒤 결과를 다시 열어도 고르지 않은 상태인지 본다(TC-034).
 * 화면의 `fetch` 는 반응 다리(`createReactionBridge`)가 실제 `handleReactionRequest` 로 이어 주고
 * 다시 열기는 `resultPageElement` 를 창작자 문맥으로 서버 렌더한 HTML 과, 그 페이지가 넘기는 값과 같은
 * `saved = await store.listReactions(R_MAIN)` 로 `ReactionList` 를 새로 마운트해서 본다.
 * 서버 렌더에 필요한 모듈 대체는 page-render.ts 머리 주석의 줄을 그대로 복사했다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectReactionMessages,
  loadRepresentatives,
} from "../../../integration_test/acceptance/result-expectation-gap/head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "../../../integration_test/acceptance/result-expectation-gap/page-render";

import {
  REACTION_KO,
  React,
  createReactionBridge,
  creatorContext,
  creatorCookieHeaderFor,
  diffCopy,
  findAllByKey,
  loadReadings,
  parseHtml,
  purchaseStoreFor,
  restoreOwnerSecret,
  uxKey,
  useOwnerSecret,
  useReactionStore,
  useStore,
} from "./support/shared";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "en";
});
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).reactionStoreModule(await importOriginal()));
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).holderPurchaseStoreModule);
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/report-source-ids")).reportContentSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/result-expectation-gap/page-render")).pageLibDbModule,
}));
vi.setConfig({ testTimeout: 60_000 });

const WAIT = { timeout: 1500 };
const live: Array<ReturnType<typeof createReactionBridge>> = [];

beforeEach(useOwnerSecret);
afterEach(() => {
  cleanup();
  for (const bridge of live.splice(0)) bridge.uninstall();
  resetRenderContext();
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

const selector = (name: string) => `[data-ux-key="${uxKey(name)}"]`;
const itemAt = (container: ParentNode, index: number) => container.querySelectorAll(selector("03.reaction_item"))[index] ?? null;
const partOf = (item: Element | null, name: string) => item?.querySelector(selector(name)) ?? null;
const pressedOf = (element: Element | null) => element?.getAttribute("aria-pressed");
const press = (element: Element | null) => {
  expect(element, "누를 버튼").not.toBeNull();
  if (element !== null) fireEvent.click(element);
};

it("TC-result-expectation-gap-034 저장된 선택지를 다시 누르면 기록이 지워지고 다시 열어도 고르지 않은 상태다", async () => {
  await head();
  const { resultId, k1, items } = await prepare();
  const store = createMemoryReactionStore();
  useReactionStore(store);
  const bridge = createReactionBridge({ store, cookie: () => creatorCookieHeaderFor([resultId]) });
  bridge.install();
  live.push(bridge);
  const first = render(<ReactionList resultId={resultId} items={items} saved={{}} messages={REACTION_MESSAGES_KO} />);
  const yes = () => partOf(itemAt(first.container, 0), "03.reaction_yes");
  const no = () => partOf(itemAt(first.container, 0), "03.reaction_no");
  expect([yes(), no()].map((button) => button !== null), "k1 버튼 둘").toEqual([true, true]);

  press(yes());
  await waitFor(() => expect(partOf(itemAt(first.container, 0), "03.reaction_saved"), "첫 응답 뒤 저장됨").not.toBeNull(), WAIT);
  press(yes());
  await waitFor(() => expect(store.snapshot().length, "취소 뒤 저장소 기록 수").toBe(0), WAIT);
  await waitFor(() => expect(partOf(itemAt(first.container, 0), "03.reaction_saved"), "취소 뒤 저장됨").toBeNull(), WAIT);

  expect(bridge.bodies[1], "둘째 요청 본문").toMatchObject({ op: "clear" });
  expect([pressedOf(yes()), pressedOf(no())], "취소 뒤 눌림").toEqual(["false", "false"]);

  // 새로 열기: 창작자 문맥으로 서버 렌더한 HTML 에서 k1 항목의 두 버튼이 고르지 않은 모양이다
  useStore(purchaseStoreFor("none", resultId));
  useRenderContext(creatorContext(resultId), resultId);
  const rendered = await settle(() => renderResultHtml("ko", resultId));
  expect(rendered.ok, `서버 렌더 (${rendered.ok ? "" : describeError(rendered.error)})`).toBe(true);
  const { document, close } = parseHtml(rendered.ok ? rendered.value : "");
  const serverItem = findAllByKey(document, uxKey("03.reaction_item"))[0] ?? null;
  const serverPressed = [pressedOf(partOf(serverItem, "03.reaction_yes")), pressedOf(partOf(serverItem, "03.reaction_no"))];
  close();
  expect(serverPressed, "서버 렌더 k1 항목의 두 버튼 aria-pressed").toEqual(["false", "false"]);

  // 같은 저장소 값으로 새로 마운트해 아니다를 누른다
  cleanup();
  const saved = await store.listReactions(resultId);
  const second = render(<ReactionList resultId={resultId} items={items} saved={saved} messages={REACTION_MESSAGES_KO} />);
  const no2 = () => partOf(itemAt(second.container, 0), "03.reaction_no");
  press(no2());
  await waitFor(() => expect(store.snapshot().length, "새 마운트에서 누른 뒤 저장소 기록 수").toBe(1), WAIT);
  await waitFor(() => expect(pressedOf(no2()), "새 마운트에서 아니다 눌림").toBe("true"), WAIT);
  expect(store.snapshot()[0], "저장소 기록").toMatchObject({ resultId, itemKey: k1, value: "no" });
});
