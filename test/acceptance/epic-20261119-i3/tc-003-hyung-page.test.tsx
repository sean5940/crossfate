// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 흉 단계 결과 페이지 전체 인수 시험이다. TC-epic-20261119-i3-003 을 다룬다(oracle: widget, observes: EVT-epic-20261119-i3-02).
 * 소흉·중흉·대흉 결과 페이지에 사이트 바닥까지 붙여 그려도 가격·구매 링크·본편 길·본편 안내 문단이 없고
 * 끝까지 내려도 본편 길 보기 이벤트가 나지 않는지 본다. 비교 기준으로 대운 페이지를 먼저 그려 새 안내 문단 글을 읽는다.
 *
 * 페이지는 `renderResultWithChrome`(결과 화면 진입점이 낸 요소에 `renderSiteChrome` 으로 바닥을 붙인다)으로 그린다.
 * 「끝까지 내림」 은 관찰자 대역이 지켜보는 요소 가운데 문서 안에 있는 것 모두에 `reveal(…, 1)` 을 두 번 보내는 것으로 읽는다.
 * 저장소는 `db: 'memory'` 만 쓴다. 단계마다 새 세계·새 대역으로 그리고, 번호 붙은 관측은 `softChecks` 로 모아 한꺼번에 낸다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DAY0, HYUNG, T0, type Grade } from "../epic-20261119/support/constants";
import {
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
  resetAnalyticsDoubles,
  resetWidgetWorld,
  reveal,
  runSteps,
  seed,
  softChecks,
  userParams,
} from "../epic-20261119/support/kit";

import { renderResultWithChrome } from "./support/result";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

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

const E_MAIN = "ux.epic_20261119_i2.02.main_path";
const G = "ux.epic_20261119_i3.02.main_path_guide";
const E_SAVE_IMAGE = "ux.epic_20261119_i2.02.save_image";
const E_REDRAW = "ux.epic_20261119_i2.02.redraw";

const PRICE = /[0-9][0-9,]*\s*원/;
const BUY_PARTS = ["/checkout", "/pay", "purchase", "/result/pay"];
const BUY_WORDS = ["구매", "결제", "살래요"];
const MAIN_PATH_TEXT = "생년월일로 교차운세 보기";
/** 바닥의 안내 링크(약관·처리방침·환불·문의·사업자)는 구매 링크 판정에서 뺀다. 가격 판정에서는 빼지 않는다. */
const POLICY_WORDS = ["약관", "처리방침", "환불", "문의", "사업자"];

interface Page {
  mains: number;
  /** `main` 밖 `footer` 의 수다. */
  footersOutsideMain: number;
  /** `main` 밖 `footer` 가운데 `a` 를 가진 것의 수다. */
  footersWithLink: number;
  saveImageInMain: number;
  redrawInMain: number;
  bodyText: string;
  /** 바닥의 안내 링크를 뺀 문서 전체 `a` 의 href 가운데 구매 주소 조각이 든 것이다. */
  buyHrefs: string[];
  /** 바닥의 안내 링크를 뺀 문서 전체 `a`·`button` 의 글 가운데 구매·결제 낱말이 든 것이다. */
  buyTexts: string[];
  mainPathCount: number;
  guideCount: number;
  guideText: string;
  guideInMain: boolean;
  mainPathInMain: boolean;
  guideBeforeMainPath: boolean;
  ctaViews: ReturnType<ReturnType<typeof installGa4>["eventsNamed"]>;
}

function isPolicyLink(control: Element): boolean {
  return control.tagName === "A" && control.closest("footer") !== null && POLICY_WORDS.some((word) => (control.textContent ?? "").includes(word));
}

/** 단계 `grade` 의 결과 페이지를 바닥까지 새로 그리고 끝까지 내린 뒤 읽은 값을 낸다. */
async function readPage(grade: Grade): Promise<Page> {
  cleanup();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  freshDocument();
  clearAllCookies();
  const observer = installIntersectionObserver();
  const ga4 = installGa4();
  const world = makeWorld("memory", T0);
  await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  await renderResultWithChrome(world, TOKEN_A, { day: DAY0, n: 1 });
  await flush();

  for (let round = 0; round < 2; round++) {
    for (const element of new Set(observer.observed)) {
      if (document.contains(element)) reveal(element, 1);
    }
  }
  await flush();

  const main = document.querySelector("main");
  const footers = [...document.querySelectorAll("footer")].filter((footer) => main === null || !main.contains(footer));
  const inMain = (key: string): Element[] => (main === null ? [] : allByKey(main, key));
  const guides = allByKey(document, G);
  const mainPaths = allByKey(document, E_MAIN);
  const controls = [...document.querySelectorAll("a, button")].filter((control) => !isPolicyLink(control));
  const guide = guides[0];
  const mainPath = mainPaths[0];

  const page: Page = {
    mains: document.querySelectorAll("main").length,
    footersOutsideMain: footers.length,
    footersWithLink: footers.filter((footer) => footer.querySelector("a") !== null).length,
    saveImageInMain: inMain(E_SAVE_IMAGE).length,
    redrawInMain: inMain(E_REDRAW).length,
    bodyText: document.body.textContent ?? "",
    buyHrefs: controls
      .filter((control) => control.tagName === "A")
      .map((control) => control.getAttribute("href") ?? "")
      .filter((href) => BUY_PARTS.some((part) => href.includes(part))),
    buyTexts: controls.map((control) => norm(control.textContent ?? "")).filter((text) => BUY_WORDS.some((word) => text.includes(word))),
    mainPathCount: mainPaths.length,
    guideCount: guides.length,
    guideText: norm(guide?.textContent ?? ""),
    guideInMain: main !== null && guide !== undefined && main.contains(guide),
    mainPathInMain: main !== null && mainPath !== undefined && main.contains(mainPath),
    guideBeforeMainPath:
      guide !== undefined && mainPath !== undefined && (guide.compareDocumentPosition(mainPath) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
    ctaViews: ga4.eventsNamed("omikuji_saju_cta_view"),
  };
  cleanup();
  return page;
}

/** 네 렌더가 모두 먼저 만족해야 하는 (0) 이다. 바닥이 실제로 그려졌고 저장·다시 뽑기가 `main` 안에 하나씩 있다. */
function checkDrawn(checks: ReturnType<typeof softChecks>, label: string, page: Page): void {
  checks.check(`${label} (0) main 개수`, () => expect(page.mains, `${label} (0) main 개수`).toBe(1));
  checks.check(`${label} (0) main 밖 footer 개수`, () => expect(page.footersOutsideMain, `${label} (0) main 밖 footer 개수`).toBeGreaterThanOrEqual(1));
  checks.check(`${label} (0) 링크를 가진 main 밖 footer`, () =>
    expect(page.footersWithLink, `${label} (0) 링크를 가진 main 밖 footer 개수`).toBeGreaterThanOrEqual(1),
  );
  checks.check(`${label} (0) main 안 save_image`, () => expect(page.saveImageInMain, `${label} (0) main 안 save_image 개수`).toBe(1));
  checks.check(`${label} (0) main 안 redraw`, () => expect(page.redrawInMain, `${label} (0) main 안 redraw 개수`).toBe(1));
}

describe("TC-epic-20261119-i3-003 흉 결과 페이지 전체", () => {
  it("TC-epic-20261119-i3-003 소흉·중흉·대흉 결과 페이지는 사이트 바닥까지 가격·구매 링크·본편 길·본편 안내 문단이 0개이고 끝까지 내려도 본편 길 보기 이벤트가 나지 않는다", async () => {
    expect([...HYUNG], "머리: 흉 단계 셋").toEqual(["sohyung", "junghyung", "daehyung"]);
    expect(G, "머리: 새 안내 문단 Key 는 본편 길 Key 와 다르다").not.toBe(E_MAIN);
    const baseline: { guideText: string } = { guideText: "" };

    await runSteps([
      [
        "(기준) daeun 페이지",
        async () => {
          const label = "(기준) daeun";
          const page = await readPage("daeun");
          baseline.guideText = page.guideText;
          const checks = softChecks();
          checkDrawn(checks, label, page);
          checks.check(`${label} (5) E_MAIN 개수`, () => expect(page.mainPathCount, `${label} (5) E_MAIN 개수`).toBe(1));
          checks.check(`${label} (5) G 개수`, () => expect(page.guideCount, `${label} (5) G 개수`).toBe(1));
          checks.check(`${label} (5) G 글`, () => expect(page.guideText, `${label} (5) G 글이 비어 있다`).not.toBe(""));
          checks.check(`${label} (5) G 가 main 안`, () => expect(page.guideInMain, `${label} (5) G 가 main 안에 있는가`).toBe(true));
          checks.check(`${label} (5) E_MAIN 이 main 안`, () => expect(page.mainPathInMain, `${label} (5) E_MAIN 이 main 안에 있는가`).toBe(true));
          checks.check(`${label} (5) 문서 순서`, () => expect(page.guideBeforeMainPath, `${label} (5) 문서 순서로 G 가 E_MAIN 보다 앞이다`).toBe(true));
          // 양성 대조: 같은 끝까지 내림 조작이 daeun 에서는 본편 길 보기 이벤트를 낸다. 흉 페이지의 0건이 조작이 헛돈 탓이 아님을 보인다.
          checks.check(`${label} (5) omikuji_saju_cta_view`, () => {
            expect(page.ctaViews.map(userParams), `${label} (5) 끝까지 내린 뒤 omikuji_saju_cta_view`).toEqual([{ grade: "daeun" }]);
          });
          checks.done();
        },
      ],
      ...HYUNG.map(
        (grade) =>
          [
            `(${grade}) 페이지`,
            async () => {
              const label = `(${grade})`;
              const page = await readPage(grade);
              const checks = softChecks();
              checkDrawn(checks, label, page);
              // (1) 가격
              checks.check(`${label} (1)`, () => expect(PRICE.test(page.bodyText), `${label} (1) 문서 전체 글에 가격 꼴이 있는가`).toBe(false));
              // (2) 구매 링크
              checks.check(`${label} (2) href`, () => expect(page.buyHrefs, `${label} (2) 구매 주소 조각을 가진 a 의 href`).toEqual([]));
              checks.check(`${label} (2) 글`, () => expect(page.buyTexts, `${label} (2) 구매·결제를 말하는 링크·버튼 글`).toEqual([]));
              // (3) 본편 길과 본편 안내 문단
              checks.check(`${label} (3) E_MAIN`, () => expect(page.mainPathCount, `${label} (3) E_MAIN 개수`).toBe(0));
              checks.check(`${label} (3) G`, () => expect(page.guideCount, `${label} (3) G 개수`).toBe(0));
              checks.check(`${label} (3) 본편 길 글`, () =>
                expect(page.bodyText.split(MAIN_PATH_TEXT).length - 1, `${label} (3) 문서 전체 글의 「${MAIN_PATH_TEXT}」 횟수`).toBe(0),
              );
              checks.check(`${label} (3) 견줄 daeun G 글`, () => expect(baseline.guideText, `${label} (3) 견줄 daeun G 글을 읽었는가`).not.toBe(""));
              checks.check(`${label} (3) daeun G 글`, () => {
                if (baseline.guideText === "") return;
                expect(norm(page.bodyText).split(baseline.guideText).length - 1, `${label} (3) 흉 문서에 남은 daeun G 글 횟수`).toBe(0);
              });
              // (4) 본편 길 보기 이벤트
              checks.check(`${label} (4)`, () => expect(page.ctaViews, `${label} (4) 끝까지 내린 뒤 omikuji_saju_cta_view 수`).toHaveLength(0));
              checks.done();
            },
          ] as const,
      ),
    ]);
  });
});
