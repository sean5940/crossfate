// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 저장 영역 구조 인수 시험이다. TC-omikuji-draw-i6-001 을 다룬다(oracle: widget).
 * 저장 버튼 → 저장 상태 문단 → 저장 안내 순서로 놓인 세 요소를 본다.
 * - 세 요소 사이에 부모 간격 규칙과 음수 여백이 없다.
 * - 저장 상태 문단은 늘 DOM 에 있다. 비면 여백과 자식이 0 이고 차면 위 여백이 8px 이다.
 * - 저장 안내는 위 여백 8px 로 놓인다.
 * jsdom 은 픽셀을 재지 못해 클래스로 계산한다. 실제 픽셀은 S5 폭 측정이 본다.
 *
 * 한 `it` 안에서 단계 (1)~(4) 의 관측을 항목별로 차례로 돌린다. 앞 항목이 실패해도 뒤 항목이 돈다(plan-qa-07).
 * 요소 조회는 단언 안에서 하고 그 뒤 접근은 `?.` 로 한다. 저장 안내 Key 가 아직 DOM 에 없어도 TypeError 가 아니라 개수 단언으로 실패한다.
 * 저장 실패 진입점은 앞 증분 TC-004 와 같다(캔버스 `toBlob` 이 `null`). 「만드는 중」 을 보려고 `toBlob` 의 답만 붙잡는다(`holdToBlob`).
 * 머리 단언은 `uxKeyI6` 한 가지뿐이다(TASK-0a 가 채운 값).
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { uxKeyI6 } from "@/components/omikuji/ux-key";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, GAP, PROD_ORIGIN, SAVE_BTN_KEYS, SAVE_BUSY, SAVE_BUTTON, SAVE_DONE, SAVE_FAIL, SAVE_NOTE, SAVE_NOTE_KEY, ST_KEYS, TOKEN_A } from "./support/constants";
import { clearAllCookies, freshDocument, installGa4, resetAnalyticsDoubles } from "./support/ga4";
import { norm, runSteps } from "./support/helpers";
import { installIntersectionObserver, installNavigation, resetWidgetWorld, seedPrivateTexts } from "./support/browser";
import { classesOf, findByKeys, matching, NEGATIVE_MARGIN_RE, PARAGRAPH_BOX_RE, PARENT_GAP_RE, parentGapPx, precedes, spacingPx } from "./support/keys";
import { holdToBlob, type HeldToBlob } from "./support/tc-helpers";
import { pause, placeResultDoubles, press, renderResult, until } from "./support/ui";
import { makeWorld, seed } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  seedPrivateTexts();
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

const T001 =
  "TC-omikuji-draw-i6-001 저장 영역은 세 요소 사이에 부모 간격 규칙도 음수 여백도 없고 저장 상태 문단은 늘 DOM 에 있으며 비면 여백·자식이 0 이고 차면 위 여백 8px 이며 저장 안내가 위 여백 8px 로 놓인다";

/** 세 요소를 문서 전체에서 찾는다. 후보 Key 가운데 하나가 달린 요소 목록이다. */
function trio(): { btn: HTMLElement[]; st: HTMLElement[]; note: HTMLElement[] } {
  return { btn: findByKeys(document, SAVE_BTN_KEYS), st: findByKeys(document, ST_KEYS), note: findByKeys(document, [SAVE_NOTE_KEY]) };
}

/** 저장 상태 문단의 글이다. 문단이 없으면 빈 글이다. */
function statusText(): string {
  return norm(trio().st[0]?.textContent ?? "");
}

/** 저장 버튼의 글이다. 버튼이 없으면 빈 글이다. */
function buttonText(): string {
  return norm(trio().btn[0]?.textContent ?? "");
}

/** 저장 버튼을 지금 누를 수 있는가: 막는 속성이 없다. 버튼이 없으면 거짓이다. */
function buttonPressable(): boolean {
  const button = trio().btn[0] as HTMLButtonElement | undefined;
  if (button === undefined) return false;
  return button.disabled !== true && button.getAttribute("aria-disabled") !== "true";
}

/** 화면 전체 글에서 `needle` 이 나온 횟수다. */
function textCount(needle: string): number {
  return norm(document.body.textContent ?? "").split(needle).length - 1;
}

/** 부모와 세 요소 어디에도 음수 여백 클래스가 없다고 단언한다. */
function expectNoNegativeMargin(label: string): void {
  const { btn, st, note } = trio();
  const parent = btn[0]?.parentElement;
  const found = [parent, btn[0], st[0], note[0]].flatMap((el) => matching(el, NEGATIVE_MARGIN_RE));
  expect(found, `${label} 부모와 세 요소의 음수 여백 클래스`).toEqual([]);
}

/** 화면 전체에 role=alert 요소가 없다고 단언한다. */
function expectNoAlert(label: string): void {
  expect(document.querySelectorAll('[role="alert"]').length, `${label} role=alert 요소 수`).toBe(0);
}

describe("TC-omikuji-draw-i6-001 저장 영역 구조", () => {
  it(T001, async () => {
    const ga4 = installGa4();
    installIntersectionObserver();
    installNavigation();
    placeResultDoubles({ clipboard: "allow", share: "none", toBlobNull: true });
    const blob: HeldToBlob = holdToBlob();
    const world = makeWorld("memory");
    await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });

    // 렌더 직후에 잡은 문단 요소다. 뒤 단계가 같은 노드인지 견주는 기준이다.
    const st0 = trio().st[0];

    await runSteps([
      [
        "머리",
        () => {
          expect(uxKeyI6("02", "save_note"), "머리: uxKeyI6('02', 'save_note')").toBe(SAVE_NOTE_KEY);
        },
      ],
      [
        "(1) 개수",
        () => {
          const { btn, st, note } = trio();
          expect(btn, "(1) 저장 버튼 개수").toHaveLength(1);
          expect(st, "(1) 저장 상태 문단 개수").toHaveLength(1);
          expect(note, "(1) 저장 안내(save_note) 개수").toHaveLength(1);
        },
      ],
      [
        "(1) 한 부모의 직계 자식과 문서 순서",
        () => {
          const { btn, st, note } = trio();
          const parent = btn[0]?.parentElement;
          expect(parent, "(1) 저장 버튼의 부모").not.toBeNull();
          expect([btn[0], st[0], note[0]].map((el) => el?.parentElement === parent), "(1) 세 요소가 한 부모의 직계 자식이다").toEqual([true, true, true]);
          expect(precedes(btn[0], st[0]), "(1) 문서 순서 저장 버튼 → 저장 상태 문단").toBe(true);
          expect(precedes(st[0], note[0]), "(1) 문서 순서 저장 상태 문단 → 저장 안내").toBe(true);
        },
      ],
      [
        "(1) 저장 상태 문단 속성",
        () => {
          const st = trio().st[0];
          expect(st?.tagName.toLowerCase(), "(1) 저장 상태 문단 요소 종류").toBe("p");
          expect(st?.getAttribute("aria-live"), "(1) 문단 aria-live").toBe("polite");
          expect(st?.hasAttribute("role"), "(1) 문단에 role 속성이 없다").toBe(false);
          expect(st?.hasAttribute("hidden"), "(1) 문단에 hidden 속성이 없다").toBe(false);
          expect(st?.style.display, "(1) 문단 style.display").not.toBe("none");
        },
      ],
      [
        "(1) 비어 있는 문단",
        () => {
          const st = trio().st[0];
          expect(st?.childNodes.length, "(1) 비어 있는 문단의 자식 노드 수").toBe(0);
          expect(matching(st, PARAGRAPH_BOX_RE), "(1) 비어 있는 문단의 크기·간격 클래스").toEqual([]);
        },
      ],
      [
        "(1) 저장 안내",
        () => {
          const note = trio().note[0];
          expect(classesOf(note), "(1) 저장 안내 클래스").toContain("mt-2");
          expect(norm(note?.textContent ?? ""), "(1) 저장 안내 글").toBe(SAVE_NOTE);
        },
      ],
      [
        "(1) 부모 간격 규칙과 음수 여백",
        () => {
          const { btn } = trio();
          const parent = btn[0]?.parentElement;
          expect(matching(parent, PARENT_GAP_RE), "(1) 부모의 부모 간격 규칙 클래스").toEqual([]);
          expect(classesOf(btn[0]).filter((name) => /^(mb|my)-/.test(name)), "(1) 저장 버튼의 mb-·my- 클래스").toEqual([]);
          expectNoNegativeMargin("(1)");
        },
      ],
      [
        "(1) 클래스로 계산한 간격",
        () => {
          const { btn, st, note } = trio();
          expect(note, "(1) 간격을 계산할 저장 안내").toHaveLength(1);
          const g = parentGapPx(btn[0]?.parentElement);
          // 버튼 아래 → (문단 위 여백, 문단 크기 0, 문단 아래 여백) → 안내 위 여백. 부모 간격은 자식 사이마다 한 번씩 두 번이다.
          const between = spacingPx(btn[0], "mb") + g + spacingPx(st[0], "mt") + spacingPx(st[0], "mb") + g + spacingPx(note[0], "mt");
          expect(between, "(1) 버튼 아래 가장자리와 안내 위 가장자리 사이(클래스 계산 px)").toBe(GAP);
        },
      ],
      [
        "(1) 알림 없음",
        () => {
          expectNoAlert("(1)");
        },
      ],
      [
        "(2) 만드는 중",
        async () => {
          const btn = trio().btn[0];
          expect(btn, "(2) 누를 저장 버튼").toBeDefined();
          await press(btn as Element);
          expect(trio().st[0] === st0, "(2) 문단이 처음과 같은 노드다").toBe(true);
          expect(statusText(), "(2) 만드는 중 저장 상태 문단 글").toBe("");
          expect(buttonText(), "(2) 만드는 중 저장 버튼 글").toBe(SAVE_BUSY);
          expect(buttonPressable(), "(2) 만드는 중 저장 버튼을 누를 수 있다").toBe(false);
          expectNoNegativeMargin("(2)");
          expectNoAlert("(2)");
        },
      ],
      [
        "(3) 저장 실패",
        async () => {
          expect(await until(() => blob.waiting() >= 1), "(3) 붙잡은 toBlob 호출이 있다").toBe(true);
          const requestsBefore = ga4.probe.calls.length;
          blob.answer("null");
          await until(() => statusText() !== "");
          await pause(60);
          const { st, note } = trio();
          expect(st[0] === st0, "(3) 문단이 처음과 같은 노드다").toBe(true);
          expect(statusText(), "(3) 실패 뒤 저장 상태 문단 글").toBe(SAVE_FAIL);
          expect(st[0]?.getAttribute("aria-live"), "(3) 실패 뒤 문단 aria-live").toBe("polite");
          expect(classesOf(st[0]), "(3) 글이 있는 문단 클래스").toContain("mt-2");
          expect(note, "(3) 저장 안내 개수").toHaveLength(1);
          expect(classesOf(note[0]), "(3) 문단이 차도 저장 안내 클래스").toContain("mt-2");
          expect(textCount(SAVE_FAIL), "(3) 화면 전체에서 실패 안내가 나온 횟수").toBe(1);
          expect(buttonText(), "(3) 실패 뒤 저장 버튼 글").toBe(SAVE_BUTTON);
          expect(buttonPressable(), "(3) 실패 뒤 저장 버튼을 다시 누를 수 있다").toBe(true);
          expect(ga4.probe.calls.length - requestsBefore, "(3) 저장 실패 뒤 늘어난 GA4 요청 수").toBe(0);
          expectNoNegativeMargin("(3)");
          expectNoAlert("(3)");
        },
      ],
      [
        "(3) 문단이 찼을 때 앞뒤 간격",
        () => {
          const { btn, st, note } = trio();
          const g = parentGapPx(btn[0]?.parentElement);
          const above = spacingPx(btn[0], "mb") + g + spacingPx(st[0], "mt");
          const below = spacingPx(st[0], "mb") + g + spacingPx(note[0], "mt");
          expect([above, below], "(3) 문단 앞 간격과 문단 뒤 간격(클래스 계산 px)").toEqual([GAP, GAP]);
        },
      ],
      [
        "(4) 다시 눌러 마침",
        async () => {
          blob.hold();
          const btn = trio().btn[0];
          expect(btn, "(4) 다시 누를 저장 버튼").toBeDefined();
          await press(btn as Element);
          expect(statusText(), "(4) 다시 누른 직후 저장 상태 문단 글").toBe("");
          expect(await until(() => blob.waiting() >= 1), "(4) 다시 누른 뒤 붙잡은 toBlob 호출이 있다").toBe(true);
          blob.answer("blob");
          await until(() => statusText() !== "");
          await pause(60);
          expect(trio().st[0] === st0, "(4) 문단이 처음과 같은 노드다").toBe(true);
          expect(statusText(), "(4) 저장을 마친 뒤 저장 상태 문단 글").toBe(SAVE_DONE);
          expectNoNegativeMargin("(4)");
          expectNoAlert("(4)");
          cleanup();
        },
      ],
    ]);
  });
});
