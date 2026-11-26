// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 흉 단계 결과 화면 인수 시험이다. TC-epic-20261119-i2-009 를 다룬다(oracle: widget, observes: EVT-epic-20261119-i2-04).
 * 소흉·중흉·대흉 결과 화면에 불태우기·가격·구매 링크·본편 길이 없고 풀이가 「오늘 해 볼 일」 한 줄로 끝나는지,
 * 화면 아래쪽까지 보여도 본편 길 보기 이벤트가 나지 않는지 본다.
 * 비교 기준으로 대운 결과 화면을 먼저 그려 본편 길과 본편 안내 문단 글을 읽는다.
 *
 * 「화면 아래쪽 요소를 보이는 것으로 한다」 는 관찰자 대역이 지켜보는 요소 가운데 문서 안에 있는 것 모두에 `reveal(…, 0.6)` 을 두 번 보내는 것으로 읽는다.
 * 관찰자 대역의 `reveal` 은 지켜보는 요소 자신에게만 가므로 `document.body` 하나로는 아무 요소도 보이지 않기 때문이다.
 * 「오늘 해 볼 일」 은 문구 풀(`verseFor`)에서 읽은 값과 견준다. 저장소는 `db: 'memory'` 만 쓴다.
 * 관측 항목은 단계마다 `runSteps` 한 칸이고 앞 칸이 실패해도 뒤 칸이 돈다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { verseFor } from "@/server/omikuji/verses";

import { DAY0, GRADES, HYUNG, T0, type Grade } from "../epic-20261119/support/constants";
import {
  GRADE_NAMES,
  PROD_ORIGIN,
  TOKEN_A,
  allByKey,
  clearAllCookies,
  flush,
  freshDocument,
  installGa4,
  installIntersectionObserver,
  makeWorld,
  norm,
  renderResult,
  resetAnalyticsDoubles,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  textOf,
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
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
});

const E_TODAY = "ux.epic_20261119_i2.02.today_task";
const E_READING = "ux.epic_20261119_i2.02.reading";
const E_MAIN = "ux.epic_20261119_i2.02.main_path";
const E_GRADE_NAME = "ux.epic_20261119_i2.02.grade_name";
const E_SAVE_IMAGE = "ux.epic_20261119_i2.02.save_image";
const E_SHARE_BUTTON = "ux.epic_20261119_i2.02.share_button";
const E_COPY_LINK = "ux.epic_20261119_i2.02.copy_link";
const E_REDRAW = "ux.epic_20261119_i2.02.redraw";
/**
 * 본편 안내 문단을 찾을 때만 쓰는 본편 길 Key 후보다. 안내 문단 글은 Key 이름과 상관없이 읽어야 해서
 * 새 Key 와 함께 계획의 옛 값(조각 이어 붙이기)과 쓰는 시점 앱이 그리는 omikuji-draw-i3 Key 로도 찾는다.
 * E_MAIN 개수 단언은 새 Key 로만 한다.
 */
const MAIN_PATH_ANY: readonly string[] = [E_MAIN, "ux.epic_" + "20261119." + "02.main_path", "ux.omikuji_draw_i3.02.saju_cta"];

/**
 * 본편 안내 문단 Key(epic-20261119-i3 UXDR-0045 결정 4). 이 Key 가 붙은 뒤에는 안내 문단을 Key 로 찾는다.
 * Key 가 없는 화면에서는 아래 `guideParagraphs` 의 Key 없는 `p` 찾기로 물러선다.
 */
const E_MAIN_GUIDE = "ux.epic_20261119_i3.02.main_path_guide";

const BURN = "불태";
const PRICE = /[0-9][0-9,]*\s*원/;
const BUY_PARTS = ["/checkout", "/pay", "purchase", "/result/pay"];
const BUY_WORDS = /구매|결제|살래요/;
const MAIN_PATH_TEXT = "생년월일로 교차운세 보기";

interface Screen {
  mainFound: boolean;
  mainText: string;
  bodyText: string;
  hrefs: string[];
  controlTexts: string[];
  mainPathCount: number;
  guideTexts: string[];
  ctaViews: number;
  todayCount: number;
  todayText: string;
  readingText: string;
  gradeName: string;
  verseTodo: string;
  saveImageCount: number;
  shareButtonCount: number;
  copyLinkCount: number;
  redrawCount: number;
}

/**
 * 본편 길 `link` 둘레의 안내 문단 글을 모은다. 부모와 그 위 한 칸까지 올라가며
 * Key 를 가진 요소를 품지 않은 `p` 가운데 글이 있는 것을 처음 찾은 칸에서 낸다.
 */
function guideParagraphs(link: Element | undefined): string[] {
  let node = link?.parentElement ?? null;
  for (let depth = 0; node !== null && depth < 2; depth++, node = node.parentElement) {
    const texts = [...node.querySelectorAll("p")]
      .filter((p) => !p.hasAttribute("data-ux-key") && p.querySelector("[data-ux-key]") === null && !p.contains(link ?? null))
      .map((p) => norm(p.textContent ?? ""))
      .filter((text) => text !== "");
    if (texts.length > 0) return texts;
  }
  return [];
}

/**
 * 본편 안내 문단 글을 모은다. `E_MAIN_GUIDE` 가 붙은 요소가 있으면 그 글을 내고
 * 없으면 본편 길 둘레의 Key 없는 `p` 를 찾는다(`guideParagraphs`).
 */
function guideTexts(root: HTMLElement): string[] {
  const keyed = allByKey(root, E_MAIN_GUIDE)
    .map((element) => norm(element.textContent ?? ""))
    .filter((text) => text !== "");
  if (keyed.length > 0) return keyed;
  return guideParagraphs(MAIN_PATH_ANY.flatMap((key) => allByKey(root, key))[0]);
}

/** 단계 `grade` 의 결과 화면을 새로 그려 읽은 값을 낸다. 그리기 전에 단계마다 새 시험 세계·GA4 대역·관찰자 대역을 놓는다. */
async function readScreen(grade: Grade): Promise<Screen> {
  cleanup();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
  const observer = installIntersectionObserver();
  const ga4 = installGa4();
  const world = makeWorld("memory", T0);
  const rec = await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  const view = await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });
  await flush();
  const root = view.container;
  const main = document.querySelector("main");
  const scope: ParentNode = main ?? root;
  const verse = verseFor(grade, rec.verseNo);
  const today = allByKey(root, E_TODAY);
  const mainPaths = allByKey(root, E_MAIN);

  for (let round = 0; round < 2; round++) {
    for (const element of new Set(observer.observed)) {
      if (document.contains(element)) reveal(element, 0.6);
    }
  }
  await flush();

  const screen: Screen = {
    mainFound: main !== null,
    mainText: norm(main?.textContent ?? ""),
    bodyText: document.body.textContent ?? "",
    hrefs: [...scope.querySelectorAll("a")].map((link) => link.getAttribute("href") ?? ""),
    controlTexts: [...scope.querySelectorAll("a, button")].map((control) => norm(control.textContent ?? "")),
    mainPathCount: mainPaths.length,
    guideTexts: guideTexts(root),
    ctaViews: ga4.eventsNamed("omikuji_saju_cta_view").length,
    todayCount: today.length,
    todayText: textOf(today[0]),
    readingText: textOf(allByKey(root, E_READING)[0]),
    gradeName: textOf(allByKey(root, E_GRADE_NAME)[0]),
    verseTodo: norm(verse?.todo ?? ""),
    saveImageCount: allByKey(root, E_SAVE_IMAGE).length,
    shareButtonCount: allByKey(root, E_SHARE_BUTTON).length,
    copyLinkCount: allByKey(root, E_COPY_LINK).length,
    redrawCount: allByKey(root, E_REDRAW).length,
  };
  cleanup();
  return screen;
}

describe("TC-epic-20261119-i2-009 흉 결과 화면", () => {
  it("TC-epic-20261119-i2-009 소흉·중흉·대흉 결과 화면에 불태우기·가격·구매 링크·본편 길이 없고 풀이가 오늘 해 볼 일 한 줄로 끝나며 본편 길 이벤트도 나지 않는다", async () => {
    expect([...HYUNG], "머리: 흉 단계 셋").toEqual(GRADES.filter((grade) => grade.includes("hyung")));
    const baseline: { screen: Screen | null } = { screen: null };

    await runSteps([
      [
        "(기준) 대운 결과 화면",
        async () => {
          const daeun = await readScreen("daeun");
          baseline.screen = daeun;
          expect(daeun.mainFound, "(기준) 대운 결과 화면에 main 요소가 있다").toBe(true);
          expect(daeun.guideTexts.length, `(기준) 대운 본편 안내 문단 수(${JSON.stringify(daeun.guideTexts)})`).toBeGreaterThanOrEqual(1);
          // 양성 대조: 같은 보이기 조작이 대운 화면에서는 본편 길 보기 이벤트를 낸다. 흉 화면의 0건이 조작이 헛돈 탓이 아님을 보인다.
          expect(daeun.ctaViews, "(기준) 대운 reveal 뒤 omikuji_saju_cta_view 수").toBe(1);
          expect(daeun.mainPathCount, "(기준) 대운 E_MAIN 개수").toBe(1);
        },
      ],
      ...HYUNG.map(
        (grade) =>
          [
            `(${grade})`,
            async () => {
              const screen = await readScreen(grade);
              const guides = baseline.screen?.guideTexts ?? [];
              expect(screen.mainFound, `(${grade}) main 요소가 있다`).toBe(true);
              // (1)(2)(3) 불태우기·가격·구매 길
              expect(screen.mainText.includes(BURN), `(${grade}) (1) main 안 글에 ${BURN} 이 있는가`).toBe(false);
              expect(PRICE.test(screen.bodyText), `(${grade}) (2) 가격 꼴 글이 있는가`).toBe(false);
              expect(
                screen.hrefs.filter((href) => BUY_PARTS.some((part) => href.includes(part))),
                `(${grade}) (3) 구매 길 주소 조각을 가진 a 의 href`,
              ).toEqual([]);
              expect(
                screen.controlTexts.filter((text) => BUY_WORDS.test(text)),
                `(${grade}) (3) 구매·결제를 말하는 링크·버튼 글`,
              ).toEqual([]);
              // (4) 본편 길과 본편 안내 문단
              expect(screen.mainPathCount, `(${grade}) (4) E_MAIN 개수`).toBe(0);
              expect(screen.mainText.includes(MAIN_PATH_TEXT), `(${grade}) (4) main 안에 「${MAIN_PATH_TEXT}」 가 있는가`).toBe(false);
              expect(guides.length, `(${grade}) (4) 견줄 대운 본편 안내 문단을 읽었는가`).toBeGreaterThanOrEqual(1);
              expect(
                guides.filter((text) => norm(screen.bodyText).includes(text)),
                `(${grade}) (4) 흉 화면에 남은 대운 본편 안내 문단 글`,
              ).toEqual([]);
              // (5) 본편 길 보기 이벤트
              expect(screen.ctaViews, `(${grade}) (5) reveal 뒤 omikuji_saju_cta_view 수`).toBe(0);
              // (6) 오늘 해 볼 일과 풀이
              expect(screen.todayCount, `(${grade}) (6) E_TODAY 개수`).toBe(1);
              expect(screen.todayText, `(${grade}) (6) E_TODAY 글 머리`).toMatch(/^오늘 해 볼 일/);
              expect(screen.verseTodo, `(${grade}) (6) 문구 풀에서 읽은 오늘 해 볼 일이 비어 있다`).not.toBe("");
              expect(screen.todayText, `(${grade}) (6) E_TODAY 글에 문구 풀의 오늘 해 볼 일이 든다`).toContain(screen.verseTodo);
              expect(screen.readingText, `(${grade}) (6) E_READING 글이 비어 있다`).not.toBe("");
              // (7) 남는 요소와 단계 이름
              expect(screen.saveImageCount, `(${grade}) (7) e.02.save_image 개수`).toBe(1);
              expect(screen.shareButtonCount, `(${grade}) (7) e.02.share_button 개수`).toBe(1);
              expect(screen.copyLinkCount, `(${grade}) (7) e.02.copy_link 개수`).toBe(1);
              expect(screen.redrawCount, `(${grade}) (7) e.02.redraw 개수`).toBe(1);
              expect(screen.gradeName, `(${grade}) (7) 단계 이름`).toContain(GRADE_NAMES[grade]);
            },
          ] as const,
      ),
    ]);
  });
});
