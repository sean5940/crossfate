// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 세 화면 컨트롤의 calm 상수 꼴 인수 시험이다. TC-epic-20261119-i3-008 을 다룬다(oracle: widget).
 * 뽑기·결과·공유 세 화면의 상태 열한 개를 새로 그려 본문의 버튼·버튼 꼴 링크·토글이 모두 calm 상수 꼴인지 본다.
 * 반경은 8, 주 버튼 최소 높이는 52, 알약 낱말(`rounded-full`)은 없어야 한다.
 *
 * 기대 px 는 이 파일 안 독립 상수(`RADIUS`·`H`)다. 구현 상수는 머리에서 `CALM_CONTROL_PX` 값만 견주고 기대값을 거기서 읽지 않는다.
 * 낱말은 요소 `class` 를 공백으로 나눈 것이다. 변형 접두(`md:` 등)는 `:` 앞까지다.
 * Key 는 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. 지난 날짜의 「오늘의 운세 뽑으러 가기」 는 Key 가 아니라 글로 찾는다.
 *
 * 상태 열한 개는 `runSteps` 로 차례로 돌아 한 상태가 틀려도 나머지를 본다. 한 상태 안의 단언 묶음도 `softChecks` 로 이어서 본다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { CALM_CONTROL_PX, calmControlKind } from "@/components/omikuji/calm";
import { HOLD_ADVANCE_MS, omikujiNotFoundElement } from "@/test-support/omikuji";

import { DAY0, T0, T1 } from "../epic-20261119/support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  allByKey,
  captureT0,
  expectOk,
  fakeServer,
  flush,
  flushMount,
  holdUntilIssued,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  makeWorld,
  norm,
  one,
  pd,
  press,
  renderPanel,
  renderResult,
  resetWidgetWorld,
  runSteps,
  scriptedFetch,
  seed,
  sid,
  softChecks,
  textOf,
  useFakeClock,
  type SoftChecks,
} from "../epic-20261119/support/kit";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

/** 레지스트리 값이다. `e.01.x` 는 `ux.epic_20261119_i2.01.x` 로 글자째 둔다. */
const E_SOUND = "ux.epic_20261119_i2.01.sound_toggle";
const E_SHAKE = "ux.epic_20261119_i2.01.shake_start";
const E_HOLD = "ux.epic_20261119_i2.01.hold_draw";
const E_RETRY = "ux.epic_20261119_i2.01.retry_button";
const E_LAST = "ux.epic_20261119_i2.01.last_result_link";
const E_SAVE = "ux.epic_20261119_i2.02.save_image";
const E_SHARE = "ux.epic_20261119_i2.02.share_button";
const E_COPY = "ux.epic_20261119_i2.02.copy_link";
const E_REDRAW = "ux.epic_20261119_i2.02.redraw";
const E_MAIN = "ux.epic_20261119_i2.02.main_path";
const E_OPEN_RETRY = "ux.epic_20261220_i2.02.open_retry";
const E_BACK_TO_DRAW = "ux.epic_20261220_i2.02.back_to_draw";
const E_JOIN = "ux.epic_20261119_i2.03.join_draw";
const E_SHARED_NOT_FOUND = "ux.epic_20261119_i2.03.not_found_link";

/** 기대 px 다(테스트 안 독립 상수). */
const RADIUS = 8;
const H = { primary: 52, outline: 44, toggle: 44 } as const;
type Kind = keyof typeof H;

/** 화면 명세의 컨트롤 표·문구 표 값이다. */
const TOGGLE_TEXT = "소리·진동 켜기";
const SHAKE_TEXT = "흔들기 시작";
const HOLD_TEXT = "꾹 눌러서 뽑기";
const RETRY_TEXT = "다시 시도";
const LAST_TEXT = "오늘 마지막 결과 다시 보기";
const SAVE_TEXT = "이미지로 저장";
const SHARE_TEXT = "공유";
const COPY_TEXT = "링크 복사";
const REDRAW_RE = /^다시 뽑기\(오늘 [0-9]번 남음\)$/;
const GO_TEXT = "오늘의 운세 뽑으러 가기";
const JOIN_TEXT = "나도 뽑아 보기";
const LAST_PATH = "/omikuji/result/2026-12-01/3";

/** 요소의 `class` 낱말이다. SVG 요소도 같게 읽으려고 속성으로 읽는다. */
function classWords(element: Element): string[] {
  return (element.getAttribute("class") ?? "").split(/\s+/).filter((word) => word !== "");
}

/** 변형 접두(`md:` `hover:` 등)를 뗀 낱말이다. */
function bare(word: string): string {
  return word.slice(word.lastIndexOf(":") + 1);
}

/** 요소를 짧게 적는다. 실패 메시지용이다. */
function describeElement(element: Element): string {
  const key = element.getAttribute("data-ux-key");
  return `<${element.tagName.toLowerCase()}${key === null ? "" : ` data-ux-key="${key}"`} class="${element.getAttribute("class") ?? ""}">${textOf(element).slice(0, 30)}`;
}

/** 목록이 비어 있어야 한다. 실패하면 목록 전체를 메시지 글로 낸다. */
function expectNone(list: readonly string[], label: string): void {
  expect(list.length, `${label} ${list.length}건: ${list.join(" | ")}`).toBe(0);
}

/** `a` 가운데 변형 접두가 없는 낱말에 `bg-` 로 시작하는 것이나 `border`·`border-` 로 시작하는 것이 있는 것이다(버튼 꼴 링크). */
function isButtonLikeLink(link: Element): boolean {
  return classWords(link)
    .filter((word) => !word.includes(":"))
    .some((word) => word.startsWith("bg-") || word === "border" || word.startsWith("border-"));
}

/** 범위 안 대상이다. 버튼 전부, `role="button"` 요소 전부, 버튼 꼴 링크 전부다. 본편 길은 뺀다. */
function targetsIn(scope: ParentNode): Element[] {
  const found = new Set<Element>();
  for (const element of scope.querySelectorAll('button, [role="button"]')) found.add(element);
  for (const link of scope.querySelectorAll("a")) if (isButtonLikeLink(link)) found.add(link);
  return [...found].filter((element) => element.getAttribute("data-ux-key") !== E_MAIN);
}

/** 범위는 렌더한 것 안의 `main` 이고 없으면 렌더 컨테이너다. */
function scopeOf(container: HTMLElement): ParentNode {
  return container.querySelector("main") ?? container;
}

/** 요소의 종류다. 상수가 모르는 꼴이면 null 이다. */
function kindOf(element: Element): Kind | null {
  return calmControlKind(element.getAttribute("class") ?? "");
}

/** (ㄱ)(ㄴ)(ㄷ) 상태의 컨트롤 전체를 calm 상수 꼴로 견준다. */
function expectCalmShape(scope: ParentNode, soft: SoftChecks, label: string): void {
  soft.check(`${label} (ㄱ) 대상과 종류`, () => {
    const targets = targetsIn(scope);
    expect(targets.length, `${label} (ㄱ) 대상 수`).toBeGreaterThanOrEqual(1);
    expectNone(
      targets.filter((element) => kindOf(element) === null).map(describeElement),
      `${label} (ㄱ) calmControlKind 가 null 인 대상`,
    );
    for (const main of allByKey(scope, E_MAIN)) {
      expect(kindOf(main), `${label} (ㄱ) 본편 길 e.02.main_path 의 종류`).toBeNull();
    }
  });
  soft.check(`${label} (ㄴ) 반경·높이`, () => {
    const problems: string[] = [];
    for (const element of targetsIn(scope)) {
      const words = classWords(element);
      const kind = kindOf(element);
      const rounded = words.filter((word) => bare(word).startsWith("rounded"));
      if (rounded.length !== 1) problems.push(`${describeElement(element)} rounded 낱말 ${rounded.length}개(${rounded.join(", ")})`);
      else {
        const px = /^rounded-\[([0-9]+)px\]$/.exec(rounded[0] as string);
        if (px === null || Number(px[1]) !== RADIUS) problems.push(`${describeElement(element)} rounded 낱말 ${rounded[0]} 가 rounded-[${RADIUS}px] 가 아니다`);
      }
      const minH = words.filter((word) => /^min-h-\[[0-9]+px\]$/.test(word));
      if (minH.length !== 1) problems.push(`${describeElement(element)} min-h-[<n>px] 낱말 ${minH.length}개`);
      else if (kind !== null && minH[0] !== `min-h-[${H[kind]}px]`) problems.push(`${describeElement(element)} ${kind} 인데 ${minH[0]}`);
      const fixed = words.filter((word) => word.startsWith("h-"));
      if (fixed.length > 0) problems.push(`${describeElement(element)} h- 낱말 ${fixed.join(", ")}`);
    }
    expectNone(problems, `${label} (ㄴ) 반경·높이가 어긋난 대상`);
  });
  soft.check(`${label} (ㄷ) 알약`, () => {
    const pills = [...scope.querySelectorAll("*")].filter((element) => classWords(element).some((word) => bare(word) === "rounded-full"));
    expectNone(pills.map(describeElement), `${label} (ㄷ) rounded-full 낱말을 가진 요소`);
  });
}

interface ControlWant {
  key: string;
  kind: Kind;
  text?: string;
  pattern?: RegExp;
  tag?: "a";
}

/** (ㄹ) Key 로 찾은 컨트롤이 정확히 1개이고 종류와 글이 명세와 같은가. 구조와 종류를 따로 견줘 어느 쪽이 틀렸는지 보이게 한다. */
function expectControls(scope: ParentNode, soft: SoftChecks, label: string, wants: readonly ControlWant[]): void {
  for (const want of wants) {
    soft.check(`${label} (ㄹ) ${want.key} 구조`, () => {
      const element = one(scope, want.key, `${label} (ㄹ)`);
      if (want.tag !== undefined) expect(element.tagName.toLowerCase(), `${label} (ㄹ) ${want.key} 요소 이름`).toBe(want.tag);
      if (want.text !== undefined) expect(textOf(element), `${label} (ㄹ) ${want.key} 글`).toBe(want.text);
      if (want.pattern !== undefined) expect(textOf(element), `${label} (ㄹ) ${want.key} 글`).toMatch(want.pattern);
    });
    soft.check(`${label} (ㄹ) ${want.key} 종류`, () => {
      const element = one(scope, want.key, `${label} (ㄹ)`);
      expect(kindOf(element), `${label} (ㄹ) ${want.key} 종류`).toBe(want.kind);
    });
  }
}

/** 주 버튼의 최소 높이 낱말이 `min-h-[52px]` 인가. */
function expectPrimaryHeight(scope: ParentNode, soft: SoftChecks, label: string, key: string): void {
  soft.check(`${label} ${key} 주 버튼 높이`, () => {
    const element = one(scope, key, `${label} 주 버튼`);
    expect(classWords(element), `${label} ${key} 의 class 낱말`).toContain(`min-h-[${H.primary}px]`);
  });
}

/** 상태 하나를 새 문서에서 시작한다. */
function fresh(): void {
  resetWidgetWorld();
  installIntersectionObserver();
}

/** 뽑기 패널을 놓기 전에 센서·이동 대역을 놓는다. 흔들기 버튼과 꾹 누르기 버튼이 함께 그려지는 안드로이드 문맥이다. */
function prepareDrawScreen(): void {
  installMotion("available-android");
  installNavigation();
}

/** 확정한 뒤 응답 처리까지 기다린다. 가짜 서버·가짜 시계를 놓은 패널 하나를 꾹 눌러 첫 발급 요청이 나가게 한다. */
async function confirmDraw(root: HTMLElement, clock: ReturnType<typeof captureT0>): Promise<void> {
  await holdUntilIssued(one(root, E_HOLD, "꾹 눌러서 뽑기 버튼"), clock, HOLD_ADVANCE_MS - 200);
  await flush();
}

describe("TC-epic-20261119-i3-008 세 화면 컨트롤의 calm 상수 꼴", () => {
  it("TC-epic-20261119-i3-008 뽑기·결과·공유 세 화면의 상태마다 버튼·버튼 꼴 링크·토글이 calm 상수 꼴이고 반경 8·주 버튼 높이 52이며 알약 낱말이 없다", async () => {
    // 머리: calm 상수 값과 종류 판정의 빈 입력
    expect(CALM_CONTROL_PX, "머리: CALM_CONTROL_PX").toEqual({ radius: 8, primaryMinHeight: 52, outlineMinHeight: 44, toggleMinHeight: 44 });
    expect(calmControlKind(""), "머리: calmControlKind('')").toBeNull();
    expect(calmControlKind("rounded-full"), "머리: calmControlKind('rounded-full')").toBeNull();
    expect(RADIUS, "머리: RADIUS").toBe(CALM_CONTROL_PX.radius);
    expect(H, "머리: H").toEqual({
      primary: CALM_CONTROL_PX.primaryMinHeight,
      outline: CALM_CONTROL_PX.outlineMinHeight,
      toggle: CALM_CONTROL_PX.toggleMinHeight,
    });

    /** (1) 에서 읽은 소리 토글 낱말이다. (2) 가 같은지 견준다. */
    const state1: { toggleWords: string[] | null } = { toggleWords: null };

    await runSteps(
      [
        [
          "(1) 처음 연 뽑기 화면",
          async () => {
            fresh();
            prepareDrawScreen();
            const panel = await renderPanel({ remaining: 3 });
            await flushMount();
            const scope = scopeOf(panel.container);
            const toggle = allByKey(scope, E_SOUND)[0];
            if (toggle !== undefined) state1.toggleWords = classWords(toggle);
            const soft = softChecks();
            soft.check("(1) 소리 토글 aria-pressed", () => {
              expect(one(scope, E_SOUND, "(1) 소리 토글").getAttribute("aria-pressed"), "(1) 소리 토글 aria-pressed").toBe("false");
            });
            expectCalmShape(scope, soft, "(1)");
            expectControls(scope, soft, "(1)", [
              { key: E_SOUND, kind: "toggle", text: TOGGLE_TEXT },
              { key: E_SHAKE, kind: "primary", text: SHAKE_TEXT },
              { key: E_HOLD, kind: "outline", text: HOLD_TEXT },
            ]);
            expectPrimaryHeight(scope, soft, "(1)", E_SHAKE);
            soft.done();
          },
        ],
        [
          "(2) 소리 켜기를 켠 뽑기 화면",
          async () => {
            fresh();
            prepareDrawScreen();
            const panel = await renderPanel({ remaining: 3 });
            await flushMount();
            const scope = scopeOf(panel.container);
            await press(one(scope, E_SOUND, "(2) 소리 토글"));
            const soft = softChecks();
            soft.check("(2) 소리 토글 aria-pressed", () => {
              expect(one(scope, E_SOUND, "(2) 소리 토글").getAttribute("aria-pressed"), "(2) 소리 토글 aria-pressed").toBe("true");
            });
            soft.check("(2) 소리 토글 낱말이 (1) 과 같다", () => {
              expect(state1.toggleWords, "(2) (1) 에서 읽은 소리 토글 낱말").not.toBeNull();
              const now = classWords(one(scope, E_SOUND, "(2) 소리 토글")).sort();
              expect(now, "(2) 소리 토글 낱말 집합").toEqual([...(state1.toggleWords ?? [])].sort());
            });
            expectCalmShape(scope, soft, "(2)");
            expectControls(scope, soft, "(2)", [{ key: E_SOUND, kind: "toggle" }]);
            soft.done();
          },
        ],
        [
          "(3) 확정하고 응답을 붙잡아 둔 뽑기 화면",
          async () => {
            fresh();
            prepareDrawScreen();
            useFakeClock();
            const world = makeWorld("memory", T0);
            const server = fakeServer({ world });
            server.net = "hold";
            const clock = captureT0();
            const panel = await renderPanel({ remaining: 3 });
            await flushMount();
            await confirmDraw(panel.container, clock);
            const scope = scopeOf(panel.container);
            const soft = softChecks();
            soft.check("(3) 붙잡힌 요청", () => {
              expect(server.pending(), "(3) 가짜 서버가 붙잡고 있는 요청 수").toBe(1);
            });
            // 응답을 기다리는 동안 두 버튼 가운데 화면에 남아 있는 것만 본다. 남은 것은 막혀 있고 (1) 과 같은 종류여야 한다.
            const remaining: Array<{ key: string; kind: Kind }> = [
              { key: E_SHAKE, kind: "primary" },
              { key: E_HOLD, kind: "outline" },
            ];
            for (const { key, kind } of remaining) {
              soft.check(`(3) ${key} 남아 있다면`, () => {
                const found = allByKey(scope, key);
                expect(found.length, `(3) ${key} 개수는 0 이나 1`).toBeLessThanOrEqual(1);
                const element = found[0];
                if (element === undefined) return;
                expect((element as HTMLButtonElement).disabled, `(3) ${key} disabled`).toBe(true);
                expect(kindOf(element), `(3) ${key} 종류`).toBe(kind);
              });
            }
            expectCalmShape(scope, soft, "(3)");
            soft.done();
          },
        ],
        [
          "(4) 서버가 500 을 낸 뽑기 화면",
          async () => {
            fresh();
            prepareDrawScreen();
            useFakeClock();
            const world = makeWorld("memory", T0);
            fakeServer({ world });
            scriptedFetch(["server_error"]);
            const clock = captureT0();
            const panel = await renderPanel({ remaining: 3 });
            await flushMount();
            await confirmDraw(panel.container, clock);
            const scope = scopeOf(panel.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(4)");
            expectControls(scope, soft, "(4)", [
              { key: E_RETRY, kind: "primary", text: RETRY_TEXT },
              { key: E_SOUND, kind: "toggle" },
            ]);
            soft.done();
          },
        ],
        [
          "(5) 남은 뽑기 0번과 마지막 결과 주소로 연 뽑기 화면",
          async () => {
            fresh();
            prepareDrawScreen();
            const panel = await renderPanel({ remaining: 0, lastResultPath: LAST_PATH });
            await flushMount();
            const scope = scopeOf(panel.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(5)");
            expectControls(scope, soft, "(5)", [{ key: E_LAST, kind: "primary", text: LAST_TEXT, tag: "a" }]);
            soft.done();
          },
        ],
        [
          "(6) 같은 날의 daeun 결과 화면",
          async () => {
            fresh();
            const world = makeWorld("memory", T0);
            await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
            const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
            await flush();
            const scope = scopeOf(view.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(6)");
            expectControls(scope, soft, "(6)", [
              { key: E_SAVE, kind: "primary", text: SAVE_TEXT },
              { key: E_SHARE, kind: "outline", text: SHARE_TEXT },
              { key: E_COPY, kind: "outline", text: COPY_TEXT },
              { key: E_REDRAW, kind: "outline", pattern: REDRAW_RE, tag: "a" },
            ]);
            expectPrimaryHeight(scope, soft, "(6)", E_SAVE);
            soft.done();
          },
        ],
        [
          "(7) 같은 날의 sohyung 결과 화면",
          async () => {
            fresh();
            const world = makeWorld("memory", T0);
            await seed(world, { grade: "sohyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
            const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
            await flush();
            const scope = scopeOf(view.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(7)");
            expectControls(scope, soft, "(7)", [
              { key: E_SAVE, kind: "primary", text: SAVE_TEXT },
              { key: E_SHARE, kind: "outline", text: SHARE_TEXT },
              { key: E_COPY, kind: "outline", text: COPY_TEXT },
              { key: E_REDRAW, kind: "outline", pattern: REDRAW_RE, tag: "a" },
            ]);
            expectPrimaryHeight(scope, soft, "(7)", E_SAVE);
            soft.done();
          },
        ],
        [
          "(8) DAY0 에 뽑은 daeun 을 T1 에서 연 지난 날짜 결과 화면",
          async () => {
            fresh();
            const world = makeWorld("memory", T1);
            await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
            const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
            await flush();
            const scope = scopeOf(view.container);
            const soft = softChecks();
            soft.check("(8) 다시 뽑기 링크가 없다", () => {
              expect(allByKey(scope, E_REDRAW).length, "(8) e.02.redraw 개수").toBe(0);
            });
            soft.check("(8) 오늘의 운세 뽑으러 가기 링크 구조", () => {
              const links = [...scope.querySelectorAll("a")].filter((link) => norm(link.textContent ?? "") === GO_TEXT);
              expect(links.length, `(8) 글이 「${GO_TEXT}」 인 a 개수`).toBe(1);
            });
            soft.check("(8) 오늘의 운세 뽑으러 가기 링크 종류", () => {
              const links = [...scope.querySelectorAll("a")].filter((link) => norm(link.textContent ?? "") === GO_TEXT);
              expect(links.length, `(8) 글이 「${GO_TEXT}」 인 a 개수`).toBe(1);
              expect(kindOf(links[0] as Element), "(8) 오늘의 운세 뽑으러 가기 링크 종류").toBe("outline");
            });
            expectCalmShape(scope, soft, "(8)");
            soft.done();
          },
        ],
        [
          "(9) 결과 화면의 찾을 수 없음 화면",
          async () => {
            fresh();
            const view = render(omikujiNotFoundElement("result"));
            await flush();
            const scope = scopeOf(view.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(9)");
            // 주 행동과 보조 행동은 UX-epic-20261220-i2-02 의 error 상태가 정한다.
            expectControls(scope, soft, "(9)", [
              { key: E_OPEN_RETRY, kind: "primary", text: "다시 열기" },
              { key: E_BACK_TO_DRAW, kind: "outline", text: "뽑기 화면으로 가기", tag: "a" },
            ]);
            soft.done();
          },
        ],
        [
          "(10) 공유 페이지의 junghyung",
          async () => {
            fresh();
            const world = makeWorld("memory", T0);
            const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
            const shareId = await sid(world, rec);
            const element = await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null)), "(10) 공유 페이지 진입점");
            const view = render(element);
            await flush();
            const scope = scopeOf(view.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(10)");
            expectControls(scope, soft, "(10)", [{ key: E_JOIN, kind: "primary", text: JOIN_TEXT, tag: "a" }]);
            expectPrimaryHeight(scope, soft, "(10)", E_JOIN);
            soft.done();
          },
        ],
        [
          "(11) 공유 페이지의 찾을 수 없음 화면",
          async () => {
            fresh();
            const view = render(omikujiNotFoundElement("shared"));
            await flush();
            const scope = scopeOf(view.container);
            const soft = softChecks();
            expectCalmShape(scope, soft, "(11)");
            expectControls(scope, soft, "(11)", [{ key: E_SHARED_NOT_FOUND, kind: "primary", text: GO_TEXT, tag: "a" }]);
            soft.done();
          },
        ],
      ],
      () => cleanup(),
    );
  });
});
