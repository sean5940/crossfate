// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * TASK-7 의 TC-022·023·025·026: 결과 보기·처음 보임·반응 저장 이벤트가 정해진 때에 정해진 값으로만 나간다.
 *
 * 머리 단언은 GA4 대역이 이벤트를 잡는지(HA)와 시기 문장(HS)·지원하는 언어 판(HL)·진입 문구(HE)·Key 상수(HK)다.
 * GA4 대역은 `installGa4Probe` 가 놓고 이벤트는 `window.gtag` 를 감싼 기록기가 적는다.
 * 반응을 누르는 TC 는 반응 요청 대역(`createReactionDouble`)을 쓰고 결과 읽기는 `buildResultReading` 이 만든 것을 그대로 넘긴다.
 * 결과를 저장소에 만들지 않아서 파일 저장소 샌드박스가 필요 없다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TypeKey } from "@crossfate/axes";

import { ReactionList } from "@/components/reactions/ReactionList";
import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { ResultViewTracker } from "@/components/analytics/ResultViewTracker";
import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { ANALYTICS_PARAM_VALUES } from "@/lib/analytics/events";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { assertEntryLabels, assertSupportedLocales, assertTimingSentences, once } from "../../../integration_test/acceptance/e2-e3-54-23/support/headers";
import { REACTION_ITEM_KEY } from "../../../integration_test/acceptance/e2-e3-54-23/support/keys";
import {
  MEASUREMENT_ID,
  REACTION_COPY_EXPECTED,
  React,
  TIMING_SENTENCES_EXPECTED,
  assertProbeAlive,
  assertTimingUxKeysMatch,
  createReactionDouble,
  customParams,
  epicKey,
  eventCalls,
  installGa4Probe,
  installIntersectionObserverStub,
  loadNarrate,
  resetIntersectionObserverStub,
  type Ga4Probe,
  type ReactionDouble,
} from "./support/shared";
import { firstFixtureWithSubAxisItem, flush, memoryTypeSeenStore, recordEvents, switchableReactionStore } from "./support/task7-support";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const headers = once(async () => {
  // 머리: result_section_view 1건(TASK-7)
  assertProbeAlive();
  // 머리: TIMING_SENTENCES·지원 언어 판(TASK-3), getTimingMessages 진입 문구(TASK-6)
  await assertSupportedLocales();
  await assertTimingSentences();
  await assertEntryLabels();
  await assertTimingUxKeysMatch();
});

beforeEach(() => headers());

const probes: Ga4Probe[] = [];
const doubles: ReactionDouble[] = [];

afterEach(() => {
  cleanup();
  resetIntersectionObserverStub();
  for (const probe of probes.splice(0)) probe.restore();
  for (const double of doubles.splice(0)) double.uninstall();
  resetAnalyticsForTest();
  window.history.replaceState({}, "", "/");
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.resetModules();
});

const keyed = (key: string): Element | null => document.querySelector(`[data-ux-key="${key}"]`);
const reactionNoKey = "ux.result_expectation_gap.03.reaction_no";

const NOW_2026_11_10 = () => new Date("2026-11-10T12:00:00+09:00");

describe("TASK-7 이벤트 컴포넌트", () => {
  it("TC-e2-e3-54-23-022 결과 보기 추적은 마운트마다 result_view 를 유형 키와 함께 1건 보낸다", async () => {
    const { TYPE_KEYS } = await loadNarrate();
    const key = TYPE_KEYS[0] as TypeKey;
    window.history.replaceState({}, "", "/result/r-1");
    const probe = installGa4Probe();
    probes.push(probe);
    const seen = memoryTypeSeenStore({});
    const tracker = <ResultViewTracker typeKey={key} store={seen.store} now={NOW_2026_11_10} />;
    const resultViews = () => eventCalls(probe).filter((call) => call.name === "result_view");

    const first = render(tracker);
    await flush();
    expect(resultViews(), "첫 렌더 뒤 result_view 수").toHaveLength(1);
    expect(customParams(resultViews()[0] as NonNullable<ReturnType<typeof resultViews>[number]>), "첫 result_view 의 매개변수").toEqual({ type_key: key, type_changed: "false" });

    first.rerender(tracker);
    await flush();
    expect(resultViews(), "같은 props 로 다시 렌더한 뒤 result_view 수").toHaveLength(1);

    first.unmount();
    render(tracker);
    await flush();
    expect(resultViews(), "새로 마운트한 뒤 result_view 수").toHaveLength(2);
    expect(JSON.stringify(eventCalls(probe).map((call) => call.params)), "이벤트 매개변수에 든 결과 아이디").not.toContain("r-1");
  });

  it("TC-e2-e3-54-23-023 type_changed 는 같은 결과 경로를 앞선 KST 해에 다른 유형으로 본 때만 true 다", async () => {
    const { typeChangeFlag, resultPathKey, TYPE_SEEN_MAX_ENTRIES, TYPE_SEEN_STORAGE_KEY } = await import("@/lib/analytics/type-change");
    const { TYPE_KEYS } = await loadNarrate();
    const k1 = TYPE_KEYS[0] as TypeKey;
    const k2 = TYPE_KEYS[1] as TypeKey;
    const problems: string[] = [];
    const same = (label: string, actual: unknown, expected: unknown) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) problems.push(`${label}: 기대 ${JSON.stringify(expected)} / 실제 ${JSON.stringify(actual)}`);
    };
    const flagOf = (label: string, input: Parameters<typeof typeChangeFlag>[0]): string => {
      try {
        return typeChangeFlag(input);
      } catch (error) {
        problems.push(`${label}: 던졌다 ${String(error)}`);
        return "던짐";
      }
    };

    const p = resultPathKey("/result/abc");
    same("resultPathKey('/result/abc')", p, "/result/abc");
    same("resultPathKey('/en/result/abc')", resultPathKey("/en/result/abc"), "/result/abc");
    same("resultPathKey('/result/abc?x=1')", resultPathKey("/result/abc?x=1"), "/result/abc");

    const s1 = memoryTypeSeenStore({});
    same("(1) 빈 기록 K1 2026-12-31 23:59:59 KST", flagOf("(1)", { pathKey: p, typeKey: k1, now: new Date("2026-12-31T23:59:59+09:00"), store: s1.store }), "false");
    same("(1) 뒤 기록", s1.records()?.[p], { typeKey: k1, kstYear: 2026 });
    same("(2) 이어서 K1 2027-01-01 0시 KST", flagOf("(2)", { pathKey: p, typeKey: k1, now: new Date("2027-01-01T00:00:00+09:00"), store: s1.store }), "false");

    const s3 = memoryTypeSeenStore({ [p]: { typeKey: k1, kstYear: 2026 } });
    same("(3) 기록 K1 2026 에 K2 2026-12-31T15:00Z", flagOf("(3)", { pathKey: p, typeKey: k2, now: new Date("2026-12-31T15:00:00Z"), store: s3.store }), "true");
    same("(3) 뒤 기록", s3.records()?.[p], { typeKey: k2, kstYear: 2027 });

    const s4 = memoryTypeSeenStore({ [p]: { typeKey: k1, kstYear: 2027 } });
    same("(4) 기록 K1 2027 에 K2 2027-03-01", flagOf("(4)", { pathKey: p, typeKey: k2, now: new Date("2027-03-01T00:00:00+09:00"), store: s4.store }), "false");
    const s5 = memoryTypeSeenStore({ [p]: { typeKey: k1, kstYear: 2028 } });
    same("(5) 기록 K1 2028 에 K2 2027-03-01", flagOf("(5)", { pathKey: p, typeKey: k2, now: new Date("2027-03-01T00:00:00+09:00"), store: s5.store }), "false");

    const when = new Date("2027-03-01T00:00:00+09:00");
    same("(6) 읽기가 null", flagOf("(6)", { pathKey: p, typeKey: k2, now: when, store: { read: () => null, write: () => {} } }), "false");
    same(
      "(7) 쓰기가 던짐",
      flagOf("(7)", {
        pathKey: p,
        typeKey: k2,
        now: when,
        store: {
          read: () => ({}),
          write: () => {
            throw new Error("쓰기 실패");
          },
        },
      }),
      "false",
    );

    const bulk = memoryTypeSeenStore({});
    for (let i = 0; i < 201; i += 1) flagOf(`경로 ${i}`, { pathKey: `/result/p${i}`, typeKey: k1, now: when, store: bulk.store });
    same("경로 201개 뒤 기록 수", Object.keys(bulk.records() ?? {}).length, TYPE_SEEN_MAX_ENTRIES);
    same("처음 넣은 경로가 빠졌는지", Object.keys(bulk.records() ?? {}).includes("/result/p0"), false);
    same("TYPE_SEEN_MAX_ENTRIES", TYPE_SEEN_MAX_ENTRIES, 200);
    same("TYPE_SEEN_STORAGE_KEY", TYPE_SEEN_STORAGE_KEY, "cf.resultTypeSeen");

    // 동의 문맥 셋: 거부는 저장소를 건드리지 않고 이벤트도 없다. 고르기 전은 허용 전까지 저장소를 쓰지 않고 허용 뒤 정확히 1건이다.
    window.history.replaceState({}, "", "/result/abc");

    resetAnalyticsForTest();
    const denied = installGtagProbe({ consent: "denied", measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    probes.push(denied);
    const deniedStore = memoryTypeSeenStore({});
    render(<ResultViewTracker typeKey={k1} store={deniedStore.store} now={NOW_2026_11_10} />);
    await flush();
    same("거부 문맥의 result_view 수", eventCalls(denied).filter((call) => call.name === "result_view").length, 0);
    same("거부 문맥의 저장소 읽기·쓰기", [deniedStore.reads(), deniedStore.writes()], [0, 0]);
    cleanup();
    denied.restore();

    resetAnalyticsForTest();
    const before = installGtagProbe({ measurementId: MEASUREMENT_ID, callbackDelayMs: 0 });
    probes.push(before);
    const beforeStore = memoryTypeSeenStore({});
    render(<ResultViewTracker typeKey={k1} store={beforeStore.store} now={NOW_2026_11_10} />);
    await flush();
    same("고르기 전의 result_view 수", eventCalls(before).filter((call) => call.name === "result_view").length, 0);
    same("고르기 전의 저장소 읽기·쓰기", [beforeStore.reads(), beforeStore.writes()], [0, 0]);
    before.grantConsent();
    await flush();
    same("허용 뒤 result_view 수", eventCalls(before).filter((call) => call.name === "result_view").length, 1);
    cleanup();
    before.restore();

    resetAnalyticsForTest();
    const granted = installGa4Probe();
    probes.push(granted);
    const seenStore = memoryTypeSeenStore({ [p]: { typeKey: k1, kstYear: 2026 } });
    render(<ResultViewTracker typeKey={k2} store={seenStore.store} now={() => new Date("2027-03-01T00:00:00+09:00")} />);
    await flush();
    const views = eventCalls(granted).filter((call) => call.name === "result_view");
    same("해가 바뀐 허용 문맥의 result_view 수", views.length, 1);
    same("해가 바뀐 허용 문맥의 매개변수", views[0] === undefined ? null : customParams(views[0]), { type_key: k2, type_changed: "true" });
    const wire = JSON.stringify(eventCalls(granted).map((call) => call.params));
    for (const leaked of ["abc", "/result/abc", k1, "2026"]) {
      if (wire.includes(leaked)) problems.push(`이벤트 매개변수에 ${JSON.stringify(leaked)} 가 실렸다`);
    }

    expect(problems, "type_changed 판정이 어긋난 곳").toEqual([]);
  });

  it("TC-e2-e3-54-23-025 시기 특징 문장이 처음 절반 이상 보일 때만 result_section_view 가 1건 나간다", async () => {
    const stub = installIntersectionObserverStub();
    const probe = installGa4Probe();
    probes.push(probe);
    const sentence = TIMING_SENTENCES_EXPECTED.ko.early;
    const sectionViews = () => eventCalls(probe).filter((call) => call.name === "result_section_view");
    const view = () => (
      <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
        <p data-ux-key={epicKey("01.timing_text")}>{sentence}</p>
      </TrackOnFirstView>
    );
    const fire = (target: Element | undefined, isIntersecting: boolean, intersectionRatio: number) => {
      expect(target, "관찰 중인 대상").toBeDefined();
      if (target !== undefined) stub.fire(target, { isIntersecting, intersectionRatio });
    };

    const first = render(view());
    await flush();
    expect(stub.instances, "만들어진 관찰자 수").toHaveLength(1);
    expect(stub.instances[0]?.threshold, "관찰자의 threshold").toBe(0.5);
    const text = keyed(epicKey("01.timing_text"));
    expect(text, "문장 요소").not.toBeNull();
    const target = stub.observed.find((element) => element === text || element.contains(text));
    expect(target, "문장 요소 또는 그것을 감싼 요소를 관찰한다").toBeDefined();

    expect(sectionViews(), "렌더 직후 result_section_view 수").toHaveLength(0);
    fire(target, false, 0);
    expect(sectionViews(), "화면 밖 신호 뒤 수").toHaveLength(0);
    fire(target, true, 0.3);
    expect(sectionViews(), "비율 0.3 뒤 수").toHaveLength(0);
    fire(target, true, 0.6);
    await flush();
    expect(sectionViews(), "비율 0.6 뒤 수").toHaveLength(1);
    expect(customParams(sectionViews()[0] as NonNullable<ReturnType<typeof sectionViews>[number]>), "첫 result_section_view 의 매개변수").toEqual({ section: "timing" });
    fire(target, false, 0);
    fire(target, true, 0.9);
    await flush();
    expect(sectionViews(), "나갔다 다시 들어온 뒤 수").toHaveLength(1);

    first.unmount();
    render(view());
    await flush();
    const second = stub.observed.at(-1);
    fire(second, true, 1);
    await flush();
    expect(sectionViews(), "새로 마운트한 뒤 수").toHaveLength(2);

    // 관찰자가 없는 브라우저다. 던지지 않고 문장이 보이며 이벤트는 새로 나가지 않는다.
    cleanup();
    resetIntersectionObserverStub();
    expect(typeof window.IntersectionObserver, "관찰자를 지운 상태").toBe("undefined");
    const countBefore = sectionViews().length;
    expect(() => render(view()), "관찰자가 없는 렌더").not.toThrow();
    await flush();
    expect(keyed(epicKey("01.timing_text"))?.textContent, "관찰자가 없을 때 문장").toBe(sentence);
    expect(sectionViews().length - countBefore, "관찰자가 없을 때 새 이벤트 수").toBe(0);
  });

  it("TC-e2-e3-54-23-026 반응 저장이 끝나면 trait_feedback 이 1건 나가고 실패·지우기에는 나가지 않는다", async () => {
    const fixture = await firstFixtureWithSubAxisItem();
    const { TRAIT_AXES } = await import("@/server/result-view/timing-item");
    const resultId = "r-026";
    const probe = installGa4Probe();
    probes.push(probe);
    const events = recordEvents();

    const memory = createMemoryReactionStore();
    const switchable = switchableReactionStore(memory);
    const double = createReactionDouble({
      store: switchable.store,
      cookie: () => null,
      creators: { isCreator: async () => true },
      readings: { reading: async () => ({ ...fixture.reading, resultId }) },
    });
    doubles.push(double);

    // 대역이 응답을 기록하지 않아서 대역이 끼운 fetch 를 감싸 응답 본문의 status 를 모은다. 되돌리기는 대역의 uninstall 이 맡는다.
    const bridgeFetch = globalThis.fetch;
    const responseStatuses: unknown[] = [];
    globalThis.fetch = async (...args: Parameters<typeof fetch>) => {
      const response = await bridgeFetch(...args);
      responseStatuses.push(((await response.clone().json()) as { status?: unknown }).status);
      return response;
    };

    render(<ReactionList resultId={resultId} items={fixture.items} saved={{}} messages={REACTION_MESSAGES_KO} timingItem={fixture.timingItem} />);

    const timingKey = (name: "02.timing_yes" | "02.timing_no" | "02.timing_saved" | "02.timing_error" | "02.timing_progress") => keyed(epicKey(name));
    const press = async (element: Element | null, what: string) => {
      expect(element, `${what} 버튼`).not.toBeNull();
      if (element !== null) fireEvent.click(element);
      await flush();
      await waitFor(() => expect(timingKey("02.timing_progress"), `${what} 뒤 진행 표시`).toBeNull(), { timeout: 3000 });
      await flush();
    };
    const problems: string[] = [];
    const sinceMark = (mark: number) => events.slice(mark);

    // (1) 시기 항목 맞다
    let mark = events.length;
    await press(timingKey("02.timing_yes"), "(1) 02.timing_yes");
    const step1 = sinceMark(mark);
    if (step1.length !== 1) problems.push(`(1) 새 이벤트 수 ${step1.length}`);
    if (JSON.stringify(step1[0]?.params) !== JSON.stringify({ axis: "E2", value: "yes" })) problems.push(`(1) 매개변수 ${JSON.stringify(step1[0]?.params)}`);
    if (!(step1[0]?.pressedKeys ?? []).includes(epicKey("02.timing_yes"))) problems.push("(1) 이벤트가 나간 순간 02.timing_yes 가 눌린 상태가 아니었다");

    // (2) 소축 항목 아니다
    mark = events.length;
    const noButton = document.querySelectorAll(`[data-ux-key="${REACTION_ITEM_KEY}"]`)[fixture.chosen.at]?.querySelector(`[data-ux-key="${reactionNoKey}"]`) ?? null;
    await press(noButton, "(2) 소축 항목 아니다");
    const step2 = sinceMark(mark);
    if (step2.length !== 1) problems.push(`(2) 새 이벤트 수 ${step2.length}`);
    const expectedParams2 = { axis: fixture.chosen.item.axis, value: "no", ...(fixture.chosen.item.variant === undefined ? {} : { variant: fixture.chosen.item.variant }) };
    if (JSON.stringify(step2[0]?.params) !== JSON.stringify(expectedParams2)) problems.push(`(2) 매개변수 ${JSON.stringify(step2[0]?.params)}`);
    if (fixture.chosen.item.axis === "E2" || fixture.chosen.item.axis === "E3") problems.push(`(2) 소축이 ${fixture.chosen.item.axis} 이다`);
    if (!(TRAIT_AXES as readonly string[]).includes(fixture.chosen.item.axis)) problems.push(`(2) ${fixture.chosen.item.axis} 가 TRAIT_AXES 밖이다`);

    // (3) 시기 항목 아니다(값 바꾸기)
    mark = events.length;
    await press(timingKey("02.timing_no"), "(3) 02.timing_no");
    const step3 = sinceMark(mark);
    if (step3.length !== 1) problems.push(`(3) 새 이벤트 수 ${step3.length}`);
    if (JSON.stringify(step3[0]?.params) !== JSON.stringify({ axis: "E2", value: "no" })) problems.push(`(3) 매개변수 ${JSON.stringify(step3[0]?.params)}`);

    // (4) 같은 답을 다시 눌러 지우기
    mark = events.length;
    const clearsBefore = double.bodies.length;
    const statusesBefore = responseStatuses.length;
    await press(timingKey("02.timing_no"), "(4) 02.timing_no 다시");
    if (JSON.stringify(responseStatuses.slice(statusesBefore)) !== JSON.stringify(["cleared"])) {
      problems.push(`(4) 지우기 응답 status ${JSON.stringify(responseStatuses.slice(statusesBefore))} (기대 ["cleared"])`);
    }
    if (sinceMark(mark).length !== 0) problems.push(`(4) 지우기 뒤 새 이벤트 수 ${sinceMark(mark).length}`);
    if (JSON.stringify(double.bodies.slice(clearsBefore).map((body) => (body as { op?: string }).op)) !== JSON.stringify(["clear"])) {
      problems.push(`(4) 지우기 요청이 가지 않았다 ${JSON.stringify(double.bodies.slice(clearsBefore))}`);
    }
    if (timingKey("02.timing_saved") !== null) problems.push("(4) 지운 뒤에도 02.timing_saved 가 보인다");

    // (5) 저장소 오류
    mark = events.length;
    switchable.failWrites();
    await press(timingKey("02.timing_yes"), "(5) 저장소 오류에서 02.timing_yes");
    if (timingKey("02.timing_error") === null) problems.push("(5) 02.timing_error 가 안 보인다");
    if (sinceMark(mark).length !== 0) problems.push(`(5) 저장소 오류 뒤 새 이벤트 수 ${sinceMark(mark).length}`);
    switchable.restoreWrites();

    // (6) 오프라인
    mark = events.length;
    double.offline();
    await press(timingKey("02.timing_yes"), "(6) 오프라인에서 02.timing_yes");
    if (timingKey("02.timing_error")?.textContent?.trim() !== REACTION_COPY_EXPECTED.ko.errorOffline) {
      problems.push(`(6) 02.timing_error 글 ${JSON.stringify(timingKey("02.timing_error")?.textContent?.trim())}`);
    }
    if (sinceMark(mark).length !== 0) problems.push(`(6) 오프라인 뒤 새 이벤트 수 ${sinceMark(mark).length}`);

    const allowedAxes = ANALYTICS_PARAM_VALUES.axis as readonly string[];
    for (const event of events) {
      if (event.name !== "trait_feedback") problems.push(`trait_feedback 밖 이벤트 ${event.name}`);
      if (!allowedAxes.includes(String(event.params.axis))) problems.push(`허용 밖 axis ${String(event.params.axis)}`);
      if (!["yes", "no"].includes(String(event.params.value))) problems.push(`허용 밖 value ${String(event.params.value)}`);
    }
    if (events.length !== 3) problems.push(`trait_feedback 총 ${events.length}건 (기대 3건)`);

    expect(problems, "반응 저장 뒤 trait_feedback 이 어긋난 곳").toEqual([]);
  });
});
