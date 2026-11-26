/**
 * 유형 그림 실측 스크립트(`type-art-view-check.ts`)의 한 화면 측정이다.
 * 한 화면을 한 크기로 열어 그림 요청을 멈춘 채와 푼 뒤를 재고 `type-art-view-rules.ts` 의 규칙으로 한 줄 판정을 낸다.
 */

import { FIRST_VIEW_SIZES, KEY_WAIT_MS } from "./first-view-check.ts";
import type { Box } from "./first-view-check.ts";
import { boxesOf, readBandStyle, requestImage, selectorOf, settleAndReadOverflow } from "./type-art-view-browser.ts";
import type { FetchImpl, PwBrowser, PwRoute } from "./type-art-view-browser.ts";
import { bandStyleMismatches, boxesMatch, imageResponsePassed, overflowPassed, sizeMatchesAttributes } from "./type-art-view-rules.ts";

/** 결과 화면의 「유형 풀이 보기」 링크 Key 다. 이 링크의 `href` 가 유형 해설 페이지 주소다. */
const TYPE_LINK_KEY = "ux.epic_20261104.03.type_link";

/** 그림 요청을 멈춰 둔 채 화면을 연 뒤 요청을 풀고 `load` 를 기다리는 한도(ms)다. */
const LOAD_WAIT_MS = 15_000;

export interface ViewScreen {
  id: string;
  path: string;
  artKey: string;
  nameKey: string;
  /** 그림과 유형 이름이 화면에 몇 개씩 있어야 하는가. 궁합은 두 사람이라 2 다. */
  expectedCount: number;
}

export interface ScreenResult {
  line: string;
  passed: boolean;
}

const round = (value: number) => Math.round(value * 100) / 100;
const formatBox = (box: Box | null) => (box === null ? "없음" : `${round(box.x)},${round(box.y)},${round(box.width)}x${round(box.height)}`);
const parseAttribute = (value: string | null): number | null => {
  const parsed = value === null ? Number.NaN : Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

interface MeasuredArt {
  before: Box | null;
  after: Box | null;
  width: number | null;
  height: number | null;
  src: string | null;
  response: { status: number; contentType: string | null };
  mismatches: string[];
}

/**
 * 한 화면을 한 크기로 연다. 그림 요청을 멈춰 둔 채 상자를 잰 뒤 요청을 풀어 다시 잰다.
 * 그림이 안 와서 `load` 가 서지 않으므로 `domcontentloaded` 까지만 기다린다.
 */
export async function measureScreen(input: {
  browser: PwBrowser;
  baseUrl: string;
  screen: ViewScreen;
  size: { width: number; height: number };
  fetchImpl: FetchImpl;
}): Promise<ScreenResult> {
  const { browser, baseUrl, screen, size, fetchImpl } = input;
  const label = `${screen.id} ${size.width}x${size.height}`;
  const context = await browser.newContext({ viewport: size });
  let released = false;
  const held: PwRoute[] = [];
  const release = async () => {
    released = true;
    await Promise.all(held.splice(0).map((route) => route.continue().catch(() => undefined)));
  };
  try {
    const page = await context.newPage();
    await page.route(
      (url) => url.pathname.startsWith("/types/"),
      async (route) => {
        if (released) await route.continue();
        else held.push(route);
      },
    );
    const response = await page.goto(new URL(screen.path, baseUrl).href, { waitUntil: "domcontentloaded" });
    if (response === null || !response.ok()) {
      return { line: `${label} ${response === null ? "응답이 없다" : `HTTP ${response.status()}`} 실패`, passed: false };
    }
    // 스트리밍으로 늦게 그려지는 Key 를 기다린다. 한도 안에 안 그려진 Key 는 아래 개수 검사에서 실패로 남는다.
    await page.locator(selectorOf(screen.nameKey)).first().waitFor({ state: "visible", timeout: KEY_WAIT_MS }).catch(() => undefined);
    await page.locator(selectorOf(screen.artKey)).first().waitFor({ state: "attached", timeout: KEY_WAIT_MS }).catch(() => undefined);
    await page.evaluate(settleAndReadOverflow);
    const nameBefore = await boxesOf(page, screen.nameKey);
    const artBefore = await boxesOf(page, screen.artKey);

    await release();
    let loaded = true;
    await page.waitForLoadState("load", { timeout: LOAD_WAIT_MS }).catch(() => {
      loaded = false;
    });
    const overflow = await page.evaluate(settleAndReadOverflow);
    const nameAfter = await boxesOf(page, screen.nameKey);
    const artAfter = await boxesOf(page, screen.artKey);

    const arts: MeasuredArt[] = [];
    const artLocator = page.locator(selectorOf(screen.artKey));
    for (let index = 0; index < artAfter.length; index += 1) {
      const art = artLocator.nth(index);
      const src = await art.getAttribute("src");
      arts.push({
        before: artBefore[index] ?? null,
        after: artAfter[index] ?? null,
        width: parseAttribute(await art.getAttribute("width")),
        height: parseAttribute(await art.getAttribute("height")),
        src,
        response: src === null ? { status: 0, contentType: null } : await requestImage(fetchImpl, new URL(src, baseUrl).href),
        mismatches: bandStyleMismatches(await art.evaluate(readBandStyle)),
      });
    }

    const reasons: string[] = [];
    if (!loaded) reasons.push("load 가 서지 않음");
    if (arts.length !== screen.expectedCount) reasons.push(`그림 ${arts.length}개(기대 ${screen.expectedCount})`);
    if (nameAfter.length !== screen.expectedCount) reasons.push(`유형 이름 ${nameAfter.length}개(기대 ${screen.expectedCount})`);
    if (!overflowPassed(overflow.scrollWidth, overflow.innerWidth)) reasons.push("가로 넘침");
    if (nameAfter.some((after, index) => !boxesMatch(nameBefore[index] ?? null, after))) reasons.push("유형 이름 상자가 그림 앞뒤로 다름");
    if (arts.some((art) => !sizeMatchesAttributes(art.before, art.width, art.height) || !sizeMatchesAttributes(art.after, art.width, art.height))) {
      reasons.push("그림 상자가 속성 크기와 다름");
    }
    if (arts.some((art) => !imageResponsePassed(art.response))) reasons.push("그림 응답이 200 image/webp 가 아님");
    const mismatched = [...new Set(arts.flatMap((art) => art.mismatches))];
    if (mismatched.length > 0) reasons.push(`띠·바탕 어긋남(${mismatched.join(",")})`);

    const parts = [
      `scrollWidth=${overflow.scrollWidth}`,
      `innerWidth=${overflow.innerWidth}`,
      `이름앞=${nameBefore.map(formatBox).join("|")}`,
      `이름뒤=${nameAfter.map(formatBox).join("|")}`,
      `그림앞=${arts.map((art) => formatBox(art.before)).join("|")}`,
      `그림뒤=${arts.map((art) => formatBox(art.after)).join("|")}`,
      `속성=${arts.map((art) => `${art.width}x${art.height}`).join("|")}`,
      `그림응답=${arts.map((art) => `${art.response.status} ${art.response.contentType ?? "Content-Type 없음"}`).join("|")}`,
      `띠=${arts.map((art) => (art.mismatches.length === 0 ? "ok" : art.mismatches.join("+"))).join("|")}`,
    ];
    const passed = reasons.length === 0;
    return { line: `${label} ${parts.join(" ")}${passed ? "" : ` (${reasons.join(", ")})`} ${passed ? "통과" : "실패"}`, passed };
  } finally {
    await release();
    await context.close();
  }
}

/** 결과 화면의 유형 풀이 링크 `href` 를 읽는다. 화면이 안 열리거나 링크가 없으면 null 이다. */
export async function readTypePagePath(browser: PwBrowser, baseUrl: string, resultPath: string): Promise<string | null> {
  const context = await browser.newContext({ viewport: FIRST_VIEW_SIZES[1] });
  try {
    const page = await context.newPage();
    const response = await page.goto(new URL(resultPath, baseUrl).href);
    if (response === null || !response.ok()) return null;
    const link = page.locator(selectorOf(TYPE_LINK_KEY)).first();
    await link.waitFor({ state: "visible", timeout: KEY_WAIT_MS }).catch(() => undefined);
    if ((await page.locator(selectorOf(TYPE_LINK_KEY)).count()) === 0) return null;
    return await link.getAttribute("href");
  } finally {
    await context.close();
  }
}
