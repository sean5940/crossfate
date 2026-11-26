// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 세 화면의 레지스트리 Key 와 넘침 방지 클래스 인수 시험이다. TC-epic-20261119-i2-002 를 다룬다(oracle: widget).
 * 뽑기 패널·결과 화면·결과별 공유 페이지를 그려 레지스트리 Key 요소가 정해진 개수로 있는지 본다.
 * 저장 이미지 화면 밖 틀이 0×0 틀 하나인지, `whitespace-nowrap` 이 주소 한 줄 묶음에만 걸리는지 본다.
 * 앞 증분 Key 는 글자째 적지 않고 `OLD_PREFIX` 조각을 이어 붙여 만든다.
 *
 * 관측 항목 (1)(2)(3) 은 `runSteps` 로 차례로 돌아 앞 항목이 실패해도 뒤 항목이 돈다. 항목 사이에 렌더를 지운다.
 * 클래스 포함 판정은 상수를 공백으로 나눈 낱말이 요소의 `class` 낱말에 모두 있는 것이다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { CALM_CAPTURE_HOLDER, CALM_URL_LINE, CALM_WRAP } from "@/components/omikuji/calm";

import { DAY0, T0 } from "../epic-20261119/support/constants";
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
  softChecks,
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
  installIntersectionObserver();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
});

const NEW_PREFIX = "ux.epic_20261119_i2.";
const OLD_PREFIX = "ux.epic_" + "20261119.";
const PREFIX_DRAW = "ux.epic_20261119_i2.01.";
const PREFIX_RESULT = "ux.epic_20261119_i2.02.";
const PREFIX_SHARE = "ux.epic_20261119_i2.03.";

/** 레지스트리 32개다(ux/keys.md 2절, `uxkey:` 를 뗀 값). 화면 01 열둘, 02 열셋, 03 일곱. */
const REGISTRY: readonly string[] = [
  "ux.epic_20261119_i2.01.remaining",
  "ux.epic_20261119_i2.01.sound_toggle",
  "ux.epic_20261119_i2.01.bucket",
  "ux.epic_20261119_i2.01.pulled_stick",
  "ux.epic_20261119_i2.01.gauge",
  "ux.epic_20261119_i2.01.shake_start",
  "ux.epic_20261119_i2.01.hold_draw",
  "ux.epic_20261119_i2.01.waiting_message",
  "ux.epic_20261119_i2.01.fail_message",
  "ux.epic_20261119_i2.01.retry_button",
  "ux.epic_20261119_i2.01.sold_out_message",
  "ux.epic_20261119_i2.01.last_result_link",
  "ux.epic_20261119_i2.02.grade_name",
  "ux.epic_20261119_i2.02.result_art",
  "ux.epic_20261119_i2.02.ink_art",
  "ux.epic_20261119_i2.02.reading",
  "ux.epic_20261119_i2.02.today_task",
  "ux.epic_20261119_i2.02.save_image",
  "ux.epic_20261119_i2.02.save_status",
  "ux.epic_20261119_i2.02.share_button",
  "ux.epic_20261119_i2.02.copy_link",
  "ux.epic_20261119_i2.02.redraw",
  "ux.epic_20261119_i2.02.main_path",
  "ux.epic_20261119_i2.02.not_found_title",
  "ux.epic_20261119_i2.02.not_found_link",
  "ux.epic_20261119_i2.03.shared_date",
  "ux.epic_20261119_i2.03.grade_name",
  "ux.epic_20261119_i2.03.ink_art",
  "ux.epic_20261119_i2.03.reading_summary",
  "ux.epic_20261119_i2.03.join_draw",
  "ux.epic_20261119_i2.03.not_found_title",
  "ux.epic_20261119_i2.03.not_found_link",
];

/** 레지스트리 32개의 옛 짝이다. 옛 접두에 같은 화면·요소 이름을 잇는다. */
const OLD_REGISTRY: readonly string[] = REGISTRY.map((key) => OLD_PREFIX + key.slice(NEW_PREFIX.length));

const DRAW_ONCE = ["remaining", "sound_toggle", "bucket", "gauge", "shake_start", "hold_draw"].map((name) => PREFIX_DRAW + name);
const RESULT_ONCE = ["grade_name", "result_art", "ink_art", "reading", "today_task", "save_image", "save_status", "share_button", "copy_link", "redraw"].map(
  (name) => PREFIX_RESULT + name,
);
const SHARE_ONCE = ["shared_date", "grade_name", "ink_art", "reading_summary", "join_draw"].map((name) => PREFIX_SHARE + name);

const E_BUCKET = "ux.epic_20261119_i2.01.bucket";
const E_STICK = "ux.epic_20261119_i2.01.pulled_stick";
const E_RESULT_GRADE = "ux.epic_20261119_i2.02.grade_name";
const E_RESULT_READING = "ux.epic_20261119_i2.02.reading";
const E_SHARE_GRADE = "ux.epic_20261119_i2.03.grade_name";

const INLINE_WIDTH_PX = /(^|;)\s*(min-|max-)?width\s*:\s*[0-9.]+px/;
/** CALM_WRAP 낱말 가운데 원문이 「적어도」 로 요구하는 둘이다. */
const WRAP_AT_LEAST = ["min-w-0", "break-keep"] as const;

/** 목록이 비어 있어야 한다. 실패하면 목록 전체를 메시지 글로 낸다(배열 요약으로 잘리지 않게). */
function expectNone(list: readonly string[], label: string): void {
  expect(list.length, `${label} ${list.length}건: ${list.join(" | ")}`).toBe(0);
}

/** 상수를 공백으로 나눈 낱말이다. 문자열이 아니면 빈 목록이다. */
function wordsOf(value: unknown): string[] {
  return typeof value === "string" ? value.split(/\s+/).filter((word) => word !== "") : [];
}

/** 요소의 `class` 낱말이다. SVG 요소도 같게 읽으려고 속성으로 읽는다. */
function classWords(element: Element): string[] {
  return (element.getAttribute("class") ?? "").split(/\s+/).filter((word) => word !== "");
}

/** 요소가 `words` 낱말을 모두 가졌는가. `words` 가 비면 거짓이다(빈 상수로 참이 되지 않게). */
function hasAll(element: Element, words: readonly string[]): boolean {
  if (words.length === 0) return false;
  const own = classWords(element);
  return words.every((word) => own.includes(word));
}

/** 요소를 짧게 적는다. 실패 메시지용이다. */
function describeElement(element: Element): string {
  const key = element.getAttribute("data-ux-key");
  return `<${element.tagName.toLowerCase()}${key === null ? "" : ` data-ux-key="${key}"`} class="${element.getAttribute("class") ?? ""}">`;
}

/** 화면 안 모든 `data-ux-key` 값이다. */
function keysIn(root: ParentNode): string[] {
  return [...root.querySelectorAll("[data-ux-key]")].map((element) => element.getAttribute("data-ux-key") ?? "");
}

/** 한 화면의 Key 를 견준다. 그 화면 머리의 Key 가 모두 레지스트리 안이고 `once` 가 각 정확히 1개다. */
function expectKeys(root: ParentNode, input: { prefix: string; once: readonly string[]; label: string }): void {
  const outside = keysIn(root).filter((key) => key.startsWith(input.prefix) && !REGISTRY.includes(key));
  expectNone(outside, `${input.label} 레지스트리 밖 ${input.prefix} Key`);
  const wrong = input.once.filter((key) => allByKey(root, key).length !== 1).map((key) => `${key}: ${allByKey(root, key).length}개`);
  expectNone(wrong, `${input.label} 정확히 1개여야 하는데 아닌 Key`);
}

/** 영상 요소·px 고정 너비 인라인 스타일·`role="alert"` 가 없고 레지스트리의 옛 짝 Key 가 0개인지 본다. */
function expectPlain(root: ParentNode, label: string): void {
  expect(root.querySelectorAll("video").length, `${label} video 요소 수`).toBe(0);
  const widthed = [...root.querySelectorAll("[style]")].filter((element) => INLINE_WIDTH_PX.test(element.getAttribute("style") ?? ""));
  expectNone(widthed.map(describeElement), `${label} px 고정 너비 인라인 스타일을 가진 요소`);
  expect(root.querySelectorAll('[role="alert"]').length, `${label} role="alert" 요소 수`).toBe(0);
  const old = OLD_REGISTRY.filter((key) => root.querySelectorAll(`[data-ux-key="${key}"]`).length > 0).map((key) => key.slice(OLD_PREFIX.length));
  expectNone(old, `${label} 남아 있는 옛 Key(화면·요소 이름)`);
}

/** Key 요소가 CALM_WRAP 의 「적어도」 낱말 둘을 가지는지 본다. 요소가 없으면 단언 실패다. */
function expectWrap(root: ParentNode, key: string, label: string): void {
  const found = allByKey(root, key);
  expect(found.length, `${label} ${key} 개수`).toBe(1);
  const element = found[0] as Element;
  expectNone(
    WRAP_AT_LEAST.filter((word) => !classWords(element).includes(word)),
    `${label} ${key} 에 빠진 CALM_WRAP 낱말`,
  );
}

/** `bucket` 안 그림 요소(`img`·바깥 `svg`)다. `bucket` 자신이 그림 요소면 넣는다. 다른 `svg` 안의 `svg` 는 뺀다. */
function picturesIn(bucket: Element): Element[] {
  const all = [bucket, ...bucket.querySelectorAll("img, svg")].filter((element) => /^(img|svg)$/i.test(element.tagName));
  return all.filter((element) => (element.parentElement?.closest("svg") ?? null) === null);
}

describe("TC-epic-20261119-i2-002 세 화면의 레지스트리 Key 와 넘침 방지 클래스", () => {
  it("TC-epic-20261119-i2-002 뽑기·결과·공유 세 화면이 레지스트리 Key 로 그려지고 저장 틀은 0×0 이며 주소 한 줄에만 말줄임이 걸린다", async () => {
    // 머리: 레지스트리와 calm 상수 셋
    expect(REGISTRY, "머리: 레지스트리 길이").toHaveLength(32);
    expect(new Set(REGISTRY).size, "머리: 레지스트리 중복 없는 개수").toBe(32);
    for (const [name, value] of [
      ["CALM_WRAP", CALM_WRAP as unknown],
      ["CALM_URL_LINE", CALM_URL_LINE as unknown],
      ["CALM_CAPTURE_HOLDER", CALM_CAPTURE_HOLDER as unknown],
    ] as const) {
      expect(typeof value, `머리: ${name} 의 형`).toBe("string");
      expect(String(value).trim().length, `머리: ${name} 길이`).toBeGreaterThan(0);
    }
    const holderWords = wordsOf(CALM_CAPTURE_HOLDER);
    const urlLineWords = wordsOf(CALM_URL_LINE);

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
            await renderPanel({ remaining: 3 });
            await flushMount();
            const body = document.body;
            // 한 화면 안의 단언 묶음은 앞 묶음이 실패해도 뒤 묶음을 본다.
            const soft = softChecks();
            soft.check("(1) Key", () => expectKeys(body, { prefix: PREFIX_DRAW, once: DRAW_ONCE, label: "(1) 뽑기 화면" }));
            soft.check("(1) pulled_stick", () => expect(allByKey(body, E_STICK).length, "(1) 기본 상태의 pulled_stick 개수").toBe(0));
            soft.check("(1) bucket 둘레", () => {
              const bucket = allByKey(body, E_BUCKET)[0];
              expect(bucket, "(1) bucket 요소").toBeDefined();
              if (bucket === undefined) return;
              expect(bucket.parentElement?.closest(".overflow-x-clip") ?? null, "(1) bucket 의 조상 가운데 overflow-x-clip 요소").not.toBeNull();
              const pictures = picturesIn(bucket);
              expect(pictures.length, "(1) bucket 안 그림 요소(img·svg) 수").toBeGreaterThan(0);
              expectNone(pictures.filter((element) => !classWords(element).includes("max-w-full")).map(describeElement), "(1) max-w-full 이 없는 그림 요소");
            });
            soft.check("(1) CALM_WRAP", () => expectWrap(body, E_BUCKET, "(1)"));
            soft.check("(1) 공통", () => expectPlain(body, "(1) 뽑기 화면"));
            soft.done();
          },
        ],
        [
          "(2) 결과 화면",
          async () => {
            await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
            const body = document.body;
            const soft = softChecks();
            soft.check("(2) Key", () => expectKeys(body, { prefix: PREFIX_RESULT, once: RESULT_ONCE, label: "(2) 결과 화면" }));
            soft.check("(2) 저장 틀", () => {
              const holders = [...body.querySelectorAll("*")].filter((element) => hasAll(element, holderWords));
              expect(holders.length, `(2) CALM_CAPTURE_HOLDER 낱말을 모두 가진 요소 수: ${holders.map(describeElement).join(" | ")}`).toBe(1);
              expect(holders[0]?.getAttribute("aria-hidden") ?? null, "(2) 저장 이미지 화면 밖 틀의 aria-hidden").toBe("true");
            });
            soft.check("(2) 말줄임", () => {
              // 같은 요소인지를 문서 안 순번으로 견준다.
              const all = [...body.querySelectorAll("*")];
              const tag = (element: Element): string => `${all.indexOf(element)} ${describeElement(element)}`;
              const nowrap = all.filter((element) => classWords(element).includes("whitespace-nowrap")).map(tag);
              const urlLines = all.filter((element) => hasAll(element, urlLineWords)).map(tag);
              expect(nowrap.join(" | "), "(2) whitespace-nowrap 요소 집합이 CALM_URL_LINE 요소 집합과 같다").toBe(urlLines.join(" | "));
            });
            soft.check("(2) CALM_WRAP", () => {
              expectWrap(body, E_RESULT_GRADE, "(2)");
              expectWrap(body, E_RESULT_READING, "(2)");
            });
            soft.check("(2) 공통", () => expectPlain(body, "(2) 결과 화면"));
            soft.done();
          },
        ],
        [
          "(3) 공유 페이지",
          async () => {
            const element = await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null)), "(3) 공유 페이지 진입점");
            render(element);
            const body = document.body;
            const soft = softChecks();
            soft.check("(3) Key", () => expectKeys(body, { prefix: PREFIX_SHARE, once: SHARE_ONCE, label: "(3) 공유 페이지" }));
            soft.check("(3) CALM_WRAP", () => expectWrap(body, E_SHARE_GRADE, "(3)"));
            soft.check("(3) 공통", () => expectPlain(body, "(3) 공유 페이지"));
            soft.done();
          },
        ],
      ],
      () => cleanup(),
    );
  });
});
