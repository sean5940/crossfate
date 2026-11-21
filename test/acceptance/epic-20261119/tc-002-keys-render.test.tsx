// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 세 화면의 레지스트리 Key 인수 시험이다. TC-epic-20261119-002 를 다룬다(oracle: widget).
 * 뽑기 패널·결과 화면·결과별 공유 페이지를 그려 레지스트리 Key 요소가 정해진 개수로 있고 레지스트리 밖 Key 가 없는지 본다.
 * 세 화면 모두 영상 요소·px 고정 너비 인라인 스타일·`role="alert"` 가 없는지도 본다.
 *
 * 패널 단독 렌더는 라우트 틀을 쓰지 않아 `data-calm` 단언(원문이 건너뛰게 한 항목)을 하지 않는다. TC-001 이 소스로 본다.
 * 관측 항목 (1)(2)(3) 은 `runSteps` 로 차례로 돌아 앞 항목이 실패해도 뒤 항목이 돈다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";

import { REGISTRY, REGISTRY_DRAW, REGISTRY_RESULT, REGISTRY_SHARE, T0, DAY0 } from "./support/constants";
import {
  PROD_ORIGIN,
  TOKEN_A,
  allByKey,
  expectOk,
  flushMount,
  installIntersectionObserver,
  installMotion,
  installNavigation,
  makeWorld,
  pd,
  renderPanel,
  renderResult,
  resetWidgetWorld,
  runSteps,
  seed,
  sid,
} from "./support/kit";

vi.mock("server-only", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("./support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installIntersectionObserver();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

/** 화면 번호별 Key 머리와, 그 화면에서 정확히 하나씩 있어야 하는 Key 다. */
const PREFIX_DRAW = "ux.epic_20261119_i2.01.";
const PREFIX_RESULT = "ux.epic_20261119_i2.02.";
const PREFIX_SHARE = "ux.epic_20261119_i2.03.";
const ANY_PREFIX = "ux.epic_20261119_i2.";

const DRAW_ONCE = ["remaining", "sound_toggle", "bucket", "gauge", "shake_start", "hold_draw"].map((name) => `${PREFIX_DRAW}${name}`);

const RESULT_ONCE = [
  "grade_name",
  "result_art",
  "ink_art",
  "reading",
  "today_task",
  "save_image",
  "save_status",
  "share_button",
  "copy_link",
  "redraw",
].map((name) => `${PREFIX_RESULT}${name}`);
const SHARE_ONCE = ["shared_date", "grade_name", "ink_art", "reading_summary", "join_draw"].map((name) => `${PREFIX_SHARE}${name}`);

const INLINE_WIDTH_PX = /(^|;)\s*(min-|max-)?width\s*:\s*[0-9.]+px/;

/** 화면 안 모든 `data-ux-key` 값이다. */
function keysIn(root: ParentNode): string[] {
  return [...root.querySelectorAll("[data-ux-key]")].map((element) => element.getAttribute("data-ux-key") ?? "");
}

/** 한 화면의 Key 를 견준다. 모자란 요소와 레지스트리 밖 Key 를 모아 한 번에 단언한다. */
function expectKeys(root: ParentNode, input: { once: readonly string[]; label: string }): void {
  const missing = input.once.filter((key) => allByKey(root, key).length !== 1).map((key) => `${key}: ${allByKey(root, key).length}개`);
  expect(missing.length, `${input.label} 정확히 1개여야 하는데 아닌 Key ${missing.length}건: ${missing.join(", ")}`).toBe(0);
  const outside = keysIn(root).filter((key) => key.startsWith(ANY_PREFIX) && !REGISTRY.includes(key));
  expect(outside.length, `${input.label} 레지스트리 밖 ${ANY_PREFIX} Key: ${outside.join(", ")}`).toBe(0);
}

/** 영상 요소·px 고정 너비 인라인 스타일·`role="alert"` 가 없는지 본다. */
function expectPlain(root: ParentNode, label: string): void {
  expect(root.querySelectorAll("video"), `${label} video 요소 수`).toHaveLength(0);
  const widthed = [...root.querySelectorAll("[style]")].filter((element) => INLINE_WIDTH_PX.test(element.getAttribute("style") ?? ""));
  expect(widthed, `${label} px 고정 너비 인라인 스타일을 가진 요소 수`).toHaveLength(0);
  expect(root.querySelectorAll('[role="alert"]'), `${label} role="alert" 요소 수`).toHaveLength(0);
}

describe("TC-epic-20261119-002 세 화면의 레지스트리 Key", () => {
  it("TC-epic-20261119-002 뽑기·결과·공유 세 화면이 레지스트리 Key 로 그려지고 틀에 data-calm 표시가 있으며 px 고정 너비 인라인 스타일과 영상 요소가 없다", async () => {
    // 머리: 레지스트리 값 개수와 중복
    expect(REGISTRY, "머리: 레지스트리 길이").toHaveLength(32);
    expect(new Set(REGISTRY).size, "머리: 레지스트리 중복 없는 개수").toBe(32);
    expect([REGISTRY_DRAW.length, REGISTRY_RESULT.length, REGISTRY_SHARE.length], "머리: 화면별 개수").toEqual([12, 13, 7]);

    const world = makeWorld("memory", T0);
    const rec = await seed(world, { grade: "sohyung", token: TOKEN_A });
    const shareId = await sid(world, rec);

    await runSteps(
      [
        [
          "(1) 뽑기 화면",
          async () => {
            installMotion("available-android");
            installNavigation();
            const panel = await renderPanel({ remaining: 3 });
            await flushMount();
            expectKeys(panel.container, { once: DRAW_ONCE, label: "(1) 뽑기 화면" });
            expect(allByKey(panel.container, `${PREFIX_DRAW}pulled_stick`), "(1) 기본 상태의 pulled_stick 개수").toHaveLength(0);
            expectPlain(document.body, "(1) 뽑기 화면");
          },
        ],
        [
          "(2) 결과 화면",
          async () => {
            const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
            expectKeys(view.container, { once: RESULT_ONCE, label: "(2) 결과 화면" });
            expect(allByKey(view.container, `${PREFIX_RESULT}main_path`), "(2) 소흉 결과 화면의 main_path 개수").toHaveLength(0);
            expectPlain(document.body, "(2) 결과 화면");
          },
        ],
        [
          "(3) 공유 페이지",
          async () => {
            const element = await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null)), "(3) 공유 페이지 진입점");
            const view = render(element);
            expectKeys(view.container, { once: SHARE_ONCE, label: "(3) 공유 페이지" });
            expectPlain(document.body, "(3) 공유 페이지");
          },
        ],
      ],
      () => cleanup(),
    );
  });
});
