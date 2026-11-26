// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 흉 단계 결과 화면 인수 시험이다. TC-epic-20261119-017 을 다룬다(oracle: widget).
 * 소흉·중흉·대흉 결과 화면에 불태우기·가격·구매 길이 없고 풀이가 「오늘 해 볼 일」 한 줄로 끝나는지 본다.
 * 비교 기준으로 대운 결과 화면을 먼저 그려 본편 길 주소와 Key 집합을 읽는다.
 *
 * 관측 항목은 단계마다 `runSteps` 한 칸이고 앞 칸이 실패해도 뒤 칸이 돈다.
 * 「오늘 해 볼 일」 은 문구 풀(`verseFor`)에서 읽은 값과 견준다. 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { verseFor } from "@/server/omikuji/verses";

import { DAY0, GRADES, HYUNG, T0, type Grade } from "./support/constants";
import {
  GRADE_NAMES,
  PROD_ORIGIN,
  TOKEN_A,
  allByKey,
  installIntersectionObserver,
  makeWorld,
  norm,
  renderResult,
  resetWidgetWorld,
  runSteps,
  seed,
  textOf,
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

const E_TODAY = "ux.epic_20261119_i2.02.today_task";
const E_READING = "ux.epic_20261119_i2.02.reading";
const E_MAIN = "ux.epic_20261119_i2.02.main_path";
const E_GRADE_NAME = "ux.epic_20261119_i2.02.grade_name";
/** 본편 안내 문단 Key(epic-20261119-i3 UXDR-0045 결정 4). 본편 길 묶음이라 대운에만 있고 흉 결과에는 없다. */
const E_MAIN_GUIDE = "ux.epic_20261119_i3.02.main_path_guide";
/** 흉 결과에서 빠지는 본편 길 묶음 Key 다(UXDR-0045 결정 3). 대운 Key 집합에서 이것만 빼고 견준다. */
const MAIN_PATH_GROUP: readonly string[] = [E_MAIN, E_MAIN_GUIDE];

const BURN = "불태우기";
const PRICE = /[0-9][0-9,]*\s*원/;
const BUY_PARTS = ["/checkout", "/pay", "purchase", "/result/pay"];
const BUY_WORDS = /구매|결제|살래요/;

interface Screen {
  bodyText: string;
  hrefs: string[];
  controlTexts: string[];
  mainHref: string | null;
  mainCount: number;
  keys: string[];
  todayCount: number;
  todayText: string;
  readingText: string;
  gradeName: string;
  verseTodo: string;
}

/** 단계 `grade` 의 결과 화면을 새로 그려 읽은 값을 낸다. 그리기 전에 단계마다 새 시험 세계를 만든다. */
async function readScreen(grade: Grade): Promise<Screen> {
  const world = makeWorld("memory", T0);
  const rec = await seed(world, { grade, token: TOKEN_A });
  const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
  const root = view.container;
  const verse = verseFor(grade, rec.verseNo);
  const today = allByKey(root, E_TODAY);
  const links = [...root.querySelectorAll("a")];
  const controls = [...root.querySelectorAll("a, button")];
  const screen: Screen = {
    bodyText: document.body.textContent ?? "",
    hrefs: links.map((link) => link.getAttribute("href") ?? ""),
    controlTexts: controls.map((control) => norm(control.textContent ?? "")),
    mainHref: allByKey(root, E_MAIN)[0]?.getAttribute("href") ?? null,
    mainCount: allByKey(root, E_MAIN).length,
    keys: [...new Set([...root.querySelectorAll("[data-ux-key]")].map((element) => element.getAttribute("data-ux-key") ?? ""))].sort(),
    todayCount: today.length,
    todayText: textOf(today[0]),
    readingText: textOf(allByKey(root, E_READING)[0]),
    gradeName: textOf(allByKey(root, E_GRADE_NAME)[0]),
    verseTodo: norm(verse?.todo ?? ""),
  };
  cleanup();
  return screen;
}

describe("TC-epic-20261119-017 흉 결과 화면", () => {
  it("TC-epic-20261119-017 소흉·중흉·대흉 결과 화면에 불태우기·가격·구매 길이 없고 풀이가 오늘 해 볼 일 한 줄로 끝난다", async () => {
    expect([...HYUNG], "머리: 흉 단계 셋").toEqual(GRADES.filter((grade) => grade.includes("hyung")));
    const baseline: { screen: Screen | null } = { screen: null };

    await runSteps([
      [
        "(기준) 대운 결과 화면",
        async () => {
          const daeun = await readScreen("daeun");
          baseline.screen = daeun;
          expect(daeun.mainHref, "(기준) 대운 E_MAIN 의 href").not.toBeNull();
          expect(daeun.todayCount, "(기준) 대운 E_TODAY 개수").toBe(1);
        },
      ],
      ...HYUNG.map((grade) => [
        `(${grade})`,
        async () => {
          const screen = await readScreen(grade);
          const reference = baseline.screen;
          expect(reference, `(${grade}) 견줄 대운 결과 화면을 읽었는가`).not.toBeNull();
          expect(screen.bodyText.includes(BURN), `(${grade}) 화면 글에 ${BURN} 이 있는가`).toBe(false);
          expect(PRICE.test(screen.bodyText), `(${grade}) 가격 꼴 글이 있는가`).toBe(false);
          const buyHrefs = screen.hrefs.filter((href) => BUY_PARTS.some((part) => href.includes(part)));
          expect(buyHrefs, `(${grade}) 구매 길 주소 조각을 가진 a 의 href`).toEqual([]);
          const buyControls = screen.controlTexts.filter((text) => BUY_WORDS.test(text));
          expect(buyControls, `(${grade}) 구매·결제를 말하는 링크·버튼 글`).toEqual([]);
          expect(screen.mainCount, `(${grade}) E_MAIN 개수`).toBe(0);
          expect(screen.todayCount, `(${grade}) E_TODAY 개수`).toBe(1);
          expect(screen.todayText, `(${grade}) E_TODAY 글 머리`).toMatch(/^오늘 해 볼 일/);
          expect(screen.verseTodo, `(${grade}) 문구 풀에서 읽은 오늘 해 볼 일이 비어 있다`).not.toBe("");
          expect(screen.todayText, `(${grade}) E_TODAY 글에 문구 풀의 오늘 해 볼 일이 든다`).toContain(screen.verseTodo);
          expect(screen.readingText, `(${grade}) E_READING 글이 비어 있다`).not.toBe("");
          expect(screen.gradeName, `(${grade}) 단계 이름`).toContain(GRADE_NAMES[grade]);
          expect(screen.keys, `(${grade}) 화면 요소 Key 집합은 대운 결과 화면에서 본편 길 묶음 Key 를 뺀 것과 같다`).toEqual(
            reference?.keys.filter((key) => !MAIN_PATH_GROUP.includes(key)),
          );
        },
      ] as const),
    ]);
  });
});
