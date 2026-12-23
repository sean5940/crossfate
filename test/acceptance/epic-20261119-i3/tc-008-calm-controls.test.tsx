// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 세 화면 컨트롤의 존재와 글 인수 시험이다. TC-epic-20261119-i3-008 을 다룬다(oracle: widget).
 * 뽑기·결과·공유 세 화면의 상태 열한 개를 새로 그려 상태마다 있어야 하는 컨트롤과 그 글, 알약 낱말 0개를 본다.
 *
 * 반경·높이·종류(calm 상수 꼴)는 에픽 crossfate-s3-design-md 가 공통 부품으로 바꿔 더 보지 않는다.
 * calm 부품 0개는 TC-crossfate-s3-design-md-010 이 본다.
 * 반경과 실제로 그려진 높이, 소리 토글을 켜도 모양이 같은지는 TC-crossfate-s3-design-md-009 가 브라우저에서 잰다.
 * 응답 대기·실패·소진·지난 날짜·없는 주소 상태도 009 가 연다(`crossfate-s3-design-md/support/draw-states.ts`).
 *
 * Key 는 레지스트리 값(ux/keys.md 2절)을 글자째 둔다. 지난 날짜의 「오늘의 운세 뽑으러 가기」 는 Key 가 아니라 글로 찾는다.
 * 상태 열한 개는 `runSteps` 로 차례로 돌아 한 상태가 틀려도 나머지를 본다. 한 상태 안의 단언 묶음도 `softChecks` 로 이어서 본다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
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
const E_OPEN_RETRY = "ux.epic_20261220_i2.02.open_retry";
const E_BACK_TO_DRAW = "ux.epic_20261220_i2.02.back_to_draw";
const E_JOIN = "ux.epic_20261119_i2.03.join_draw";
const E_SHARED_NOT_FOUND = "ux.epic_20261119_i2.03.not_found_link";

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

/** 범위는 렌더한 것 안의 `main` 이고 없으면 렌더 컨테이너다. */
function scopeOf(container: HTMLElement): ParentNode {
  return container.querySelector("main") ?? container;
}

interface ControlWant {
  key: string;
  text?: string;
  pattern?: RegExp;
  tag?: "a";
}

/** Key 로 찾은 컨트롤이 정확히 1개이고 요소 이름과 글이 명세와 같은가. */
function expectControls(scope: ParentNode, soft: SoftChecks, label: string, wants: readonly ControlWant[]): void {
  for (const want of wants) {
    soft.check(`${label} ${want.key}`, () => {
      const element = one(scope, want.key, label);
      if (want.tag !== undefined) expect(element.tagName.toLowerCase(), `${label} ${want.key} 요소 이름`).toBe(want.tag);
      if (want.text !== undefined) expect(textOf(element), `${label} ${want.key} 글`).toBe(want.text);
      if (want.pattern !== undefined) expect(textOf(element), `${label} ${want.key} 글`).toMatch(want.pattern);
    });
  }
}

/** 알약 낱말(`rounded-full`)을 가진 요소가 없는가. 변형 접두(`md:` 등)는 떼고 본다. */
function expectNoPill(scope: ParentNode, soft: SoftChecks, label: string): void {
  soft.check(`${label} 알약`, () => {
    const pills = [...scope.querySelectorAll("*")]
      .map((element) => element.getAttribute("class") ?? "")
      .filter((words) => words.split(/\s+/).some((word) => word.slice(word.lastIndexOf(":") + 1) === "rounded-full"));
    expect(pills, `${label} rounded-full 낱말을 가진 요소의 class`).toEqual([]);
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

describe("TC-epic-20261119-i3-008 세 화면의 상태별 컨트롤", () => {
  it("TC-epic-20261119-i3-008 뽑기·결과·공유 세 화면의 상태마다 있어야 하는 컨트롤이 하나씩 있고 글이 명세와 같으며 알약 낱말이 없다", async () => {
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
            const soft = softChecks();
            soft.check("(1) 소리 토글 aria-pressed", () => {
              expect(one(scope, E_SOUND, "(1) 소리 토글").getAttribute("aria-pressed"), "(1) 소리 토글 aria-pressed").toBe("false");
            });
            expectControls(scope, soft, "(1)", [
              { key: E_SOUND, text: TOGGLE_TEXT },
              { key: E_SHAKE, text: SHAKE_TEXT },
              { key: E_HOLD, text: HOLD_TEXT },
            ]);
            expectNoPill(scope, soft, "(1)");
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
            expectNoPill(scope, soft, "(2)");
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
            // 응답을 기다리는 동안 두 버튼 가운데 화면에 남아 있는 것만 본다. 남은 것은 막혀 있어야 한다.
            for (const key of [E_SHAKE, E_HOLD]) {
              soft.check(`(3) ${key} 남아 있다면`, () => {
                const found = allByKey(scope, key);
                expect(found.length, `(3) ${key} 개수는 0 이나 1`).toBeLessThanOrEqual(1);
                const element = found[0];
                if (element === undefined) return;
                expect((element as HTMLButtonElement).disabled, `(3) ${key} disabled`).toBe(true);
              });
            }
            expectNoPill(scope, soft, "(3)");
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
            const soft = softChecks();
            expectControls(scopeOf(panel.container), soft, "(4)", [{ key: E_RETRY, text: RETRY_TEXT }, { key: E_SOUND }]);
            expectNoPill(scopeOf(panel.container), soft, "(4)");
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
            const soft = softChecks();
            expectControls(scopeOf(panel.container), soft, "(5)", [{ key: E_LAST, text: LAST_TEXT, tag: "a" }]);
            expectNoPill(scopeOf(panel.container), soft, "(5)");
            soft.done();
          },
        ],
        ...(["daeun", "sohyung"] as const).map((grade, index): [string, () => Promise<void>] => [
          `(${6 + index}) 같은 날의 ${grade} 결과 화면`,
          async () => {
            fresh();
            const world = makeWorld("memory", T0);
            await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
            const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
            await flush();
            const soft = softChecks();
            expectControls(scopeOf(view.container), soft, `(${6 + index})`, [
              { key: E_SAVE, text: SAVE_TEXT },
              { key: E_SHARE, text: SHARE_TEXT },
              { key: E_COPY, text: COPY_TEXT },
              { key: E_REDRAW, pattern: REDRAW_RE, tag: "a" },
            ]);
            expectNoPill(scopeOf(view.container), soft, `(${6 + index})`);
            soft.done();
          },
        ]),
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
            soft.check("(8) 오늘의 운세 뽑으러 가기 링크", () => {
              const links = [...scope.querySelectorAll("a")].filter((link) => norm(link.textContent ?? "") === GO_TEXT);
              expect(links.length, `(8) 글이 「${GO_TEXT}」 인 a 개수`).toBe(1);
            });
            expectNoPill(scope, soft, "(8)");
            soft.done();
          },
        ],
        [
          "(9) 결과 화면의 찾을 수 없음 화면",
          async () => {
            fresh();
            const view = render(omikujiNotFoundElement("result"));
            await flush();
            const soft = softChecks();
            // 주 행동과 보조 행동은 UX-epic-20261220-i2-02 의 error 상태가 정한다.
            expectControls(scopeOf(view.container), soft, "(9)", [
              { key: E_OPEN_RETRY, text: "다시 열기" },
              { key: E_BACK_TO_DRAW, text: "뽑기 화면으로 가기", tag: "a" },
            ]);
            expectNoPill(scopeOf(view.container), soft, "(9)");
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
            const soft = softChecks();
            expectControls(scopeOf(view.container), soft, "(10)", [{ key: E_JOIN, text: JOIN_TEXT, tag: "a" }]);
            expectNoPill(scopeOf(view.container), soft, "(10)");
            soft.done();
          },
        ],
        [
          "(11) 공유 페이지의 찾을 수 없음 화면",
          async () => {
            fresh();
            const view = render(omikujiNotFoundElement("shared"));
            await flush();
            const soft = softChecks();
            expectControls(scopeOf(view.container), soft, "(11)", [{ key: E_SHARED_NOT_FOUND, text: GO_TEXT, tag: "a" }]);
            expectNoPill(scopeOf(view.container), soft, "(11)");
            soft.done();
          },
        ],
      ],
      () => cleanup(),
    );
  });
});
