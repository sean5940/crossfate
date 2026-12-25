// @vitest-environment node
/**
 * 유료였던 자리 인수 시험(TC-019·020). 운영 빌드 위 Playwright chromium 이다.
 *
 * 시험 데이터는 서버 작업 폴더의 `store.json` 에 직접 넣는다(`lib/db/file.ts` 의 `Database` 모양).
 * 생년월일은 지어낸 값이고 서버 작업 폴더는 시험이 끝나면 지워진다.
 * A·B 두 결과는 같은 생년월일이라 서술이 같아야 한다. B 에만 확정 구매 기록을 붙인다.
 *
 * 2026-12-25 부터 결과의 열 해 흐름은 결과를 만든 브라우저에만 그린다. 구간의 나이로 태어난 해를 알 수 있어서다.
 * 그래서 TC-019 의 두 탭은 결과를 만든 브라우저다. 구매 기록이 없어도 모두 본다는 단언은 그대로다.
 */
import { createHmac } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Browser, Page } from "playwright";

import { launchChromium } from "../three-js-bucket/web-server";
import {
  KEYS,
  OLD_PAYMENT_KEYS,
  PAYMENT_HOSTS,
  PRICE_AFTER_NUMBER,
  allGtagCalls,
  answerConsent,
  countKey,
  eventsNamed,
  filesContaining,
  filesUnder,
  openTab,
  sel,
  textOf,
  visible,
  visit,
} from "./support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

/**
 * 유료 자리 표(TASK-0a 구현 문서 N절 「확인 1」 확정 목록).
 * 브라우저로 여는 것은 아이디로 열 수 있는 상세 둘이다. 기간 상세 셋은 결과 상세 안에 그려진다.
 * 그룹 상세는 그룹 저장소 시드가 따로 필요해 결제 화면 주소(TC-020)로만 본다.
 */
const PAID_PLACES = [
  { place: "결과 유료 안내", component: "components/Paywall.tsx", screen: "result" },
  { place: "붙박이 구매 바", component: "components/StickyBuyBar.tsx", screen: "result" },
  { place: "기간 상세(이번 주)", component: "components/fortune-calendar/PeriodDeepArea.tsx", screen: "result" },
  { place: "기간 상세(올해)", component: "components/fortune-calendar/PeriodCheckoutSection.tsx", screen: "result" },
  { place: "기간 상세(남긴 판)", component: "components/fortune-calendar/KeptDeepPanel.tsx", screen: "result" },
  { place: "그룹 상세", component: "components/fortune-calendar/GroupDeepArea.tsx", screen: "group" },
  { place: "열어보기 단계", component: "components/open-step/ReportArea.tsx", screen: "result" },
  { place: "궁합 상세", component: "components/open-step/MatchPaidItemsView.tsx", screen: "match" },
  { place: "광고 열기", component: "components/ad-unlock/AdOpenedDetail.tsx", screen: "result" },
] as const;

const READING_A = "tcfree-r1";
const READING_B = "tcfree-r2";
const MATCH_A = "tcfree-m1";
const MATCH_B = "tcfree-m2";
const MISSING = "tcfree-none";

/** 상품마다 결제 화면 주소와 307 이 가야 할 곳이다. `null` 은 첫 화면이다. */
const CHECKOUT_ROUTES = [
  { product: "luck-deep", url: `/ko/result/${READING_A}/checkout`, to: `/ko/result/${READING_A}` },
  { product: "week-deep", url: `/ko/result/${READING_A}/checkout?product=week-deep`, to: `/ko/result/${READING_A}` },
  { product: "year-deep", url: `/ko/result/${READING_A}/checkout?product=year-deep`, to: `/ko/result/${READING_A}` },
  { product: "match-deep", url: `/ko/match/${MATCH_A}/checkout`, to: `/ko/match/${MATCH_A}` },
  { product: "luck-deep", url: `/ko/result/${MISSING}/checkout`, to: null },
  { product: "match-deep", url: `/ko/match/${MISSING}/checkout`, to: null },
  { product: "group-deep", url: `/ko/group/${MISSING}/checkout`, to: null },
] as const;

const HOME_PATHS = ["/", "/ko", "/ko/"];

/** 구매를 부르는 단추·링크 문구다. */
const BUY_TEXT = /(구매|결제)\s*하기|구매$|바로\s*구매/;

/** 시험 서버에만 주는 소유 쿠키 열쇠다. 서버는 이 시험의 환경 변수를 물려받는다. */
const TEST_OWNER_SECRET = "tcfree-owner-secret";

let web: MeasuredWeb;
let browser: Browser;

/** 그 결과를 만든 브라우저로 만든다. `lib/ownership.ts` 가 주는 쿠키와 같은 값이다. */
async function ownResult(page: Page, id: string): Promise<void> {
  const value = createHmac("sha256", TEST_OWNER_SECRET).update(id).digest("base64url");
  await page.context().addCookies([{ name: `own_${id}`, value, url: web.baseUrl, httpOnly: true }]);
}

function storeFile(): string {
  return path.join(web.dataDir, "store.json");
}

function readStore(): Record<string, unknown> {
  if (!existsSync(storeFile())) return {};
  try {
    return JSON.parse(readFileSync(storeFile(), "utf8")) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function purchaseRows(): number {
  const purchases = readStore().purchases;
  return typeof purchases === "object" && purchases !== null ? Object.keys(purchases).length : 0;
}

function seedStore(): void {
  const now = new Date().toISOString();
  const db = readStore();
  const readings = { ...((db.readings as Record<string, unknown> | undefined) ?? {}) };
  const matches = { ...((db.matches as Record<string, unknown> | undefined) ?? {}) };
  const purchases = { ...((db.purchases as Record<string, unknown> | undefined) ?? {}) };
  for (const id of [READING_A, READING_B]) {
    readings[id] = { id, input: { date: "1990-05-15" }, createdAt: now };
  }
  matches[MATCH_A] = { id: MATCH_A, a: READING_A, b: READING_A, createdAt: now };
  matches[MATCH_B] = { id: MATCH_B, a: READING_B, b: READING_B, createdAt: now };
  for (const [productId, targetId] of [
    ["luck-deep", READING_B],
    ["match-deep", MATCH_B],
  ] as const) {
    purchases[`${productId}:${targetId}`] = {
      id: `tcfree-p-${productId}`,
      productId,
      targetId,
      transactionId: `tcfree-tx-${productId}`,
      paidAt: now,
      settled: true,
      amount: 3900,
      currency: "KRW",
      paymentId: `tcfree-pay-${productId}`,
      refundedAt: null,
      consentedAt: now,
    };
  }
  mkdirSync(web.dataDir, { recursive: true });
  writeFileSync(
    storeFile(),
    JSON.stringify({ ...db, readings, matches, purchases, reactions: db.reactions ?? [] }, null, 2),
    "utf8",
  );
}

beforeAll(async () => {
  vi.stubEnv("OWNER_SECRET", TEST_OWNER_SECRET);
  web =await startMeasuredWeb();
  browser = await launchChromium({ webgl: true });
  seedStore();
});

afterAll(async () => {
  await browser?.close().catch(() => undefined);
  await web?.stop();
  vi.unstubAllEnvs();
});

interface PaidView {
  status: number;
  reportArea: boolean;
  titles: string[];
  bodies: string[];
  freeNote: boolean;
  blurred: number;
  pageText: string;
  buyButtons: number;
  oldPaymentKeys: number;
  checkoutLinks: number;
  openPosts: number;
}

async function readPaidView(page: Page, url: string, openPosts: () => number): Promise<PaidView> {
  const status = await visit(page, `${web.baseUrl}${url}`);
  const reportArea = await visible(page.locator(sel(KEYS.reportArea)).first());
  const titles = await page
    .locator(sel(KEYS.sectionTitle))
    .allInnerTexts()
    .catch(() => [] as string[]);
  // 섹션은 하나만 펼쳐져 있다. 사람이 누르는 것처럼 접힌 섹션을 모두 연 뒤 본문을 읽는다.
  for (const fold of await page.locator(`${sel(KEYS.reportArea)} details:not([open]) > summary`).all().then((all) => all.reverse())) await fold.click();
  const bodies = await page
    .locator(sel(KEYS.sectionBody))
    .allInnerTexts()
    .catch(() => [] as string[]);
  const freeNote = await visible(page.locator(sel(KEYS.freeNote)).first(), 3_000);
  const blurred = await page
    .evaluate((areaSel) => {
      let n = 0;
      for (const area of Array.from(document.querySelectorAll(areaSel))) {
        for (const el of [area, ...Array.from(area.querySelectorAll("*"))]) {
          const style = getComputedStyle(el);
          if (style.filter.includes("blur") || style.backdropFilter.includes("blur")) n += 1;
          if (el.getAttribute("data-locked") === "true" || el.getAttribute("aria-label")?.includes("잠금")) n += 1;
        }
      }
      return n;
    }, sel(KEYS.reportArea))
    .catch(() => -1);
  // main 이 없는 화면에서 빈 글을 읽으면 가격 단언이 헛돈다. 그때는 body 전체를 본다.
  const pageText = (await page.locator("main").count()) > 0 ? await textOf(page.locator("main").first()) : await textOf(page.locator("body"));
  const buyButtons = await page
    .locator("button, a")
    .allInnerTexts()
    .then((texts) => texts.filter((text) => BUY_TEXT.test(text.trim())).length)
    .catch(() => -1);
  let oldPaymentKeys = 0;
  for (const key of OLD_PAYMENT_KEYS) oldPaymentKeys += await countKey(page, [key]);
  const checkoutLinks = await page
    .locator('a[href*="checkout"]')
    .count()
    .catch(() => -1);
  return {
    status,
    reportArea,
    titles: titles.map((t) => t.trim()),
    bodies: bodies.map((t) => t.trim()),
    freeNote,
    blurred,
    pageText,
    buyButtons,
    oldPaymentKeys,
    checkoutLinks,
    openPosts: openPosts(),
  };
}

function expectFreeView(view: PaidView, url: string): void {
  expect(view.status, `${url} 응답`).toBe(200);
  expect(view.titles.length, `${url} 섹션 제목 수`).toBeGreaterThanOrEqual(1);
  expect(view.bodies.length, `${url} 섹션 본문 수 = 제목 수`).toBe(view.titles.length);
  expect(view.bodies.every((body) => body.length > 0), `${url} 빈 본문 없음`).toBe(true);
  expect(view.blurred, `${url} 블러·잠금`).toBe(0);
  expect(view.freeNote, `${url} free_note 보임`).toBe(true);
  expect(PRICE_AFTER_NUMBER.test(view.pageText), `${url} 숫자 뒤 원`).toBe(false);
  expect(view.buyButtons, `${url} 구매 버튼`).toBe(0);
  expect(view.oldPaymentKeys, `${url} 옛 결제 Key`).toBe(0);
  expect(view.checkoutLinks, `${url} 결제 링크`).toBe(0);
  expect(view.openPosts, `${url} 열람 시각 저장 요청`).toBe(0);
}

describe("유료였던 자리", () => {
  it("TC-epic-20261220-019 구매 기록이 없는 브라우저도 유료였던 내용을 모두 보고 가격·구매 버튼·결제 링크가 0개다", async () => {
    // 표가 TASK-0a 확정 목록의 화면 셋을 모두 담는지 먼저 본다.
    expect(new Set(PAID_PLACES.map((row) => row.screen))).toEqual(new Set(["result", "match", "group"]));
    const tabA = await openTab(browser, web.baseUrl, { width: 375 });
    const tabB = await openTab(browser, web.baseUrl, { width: 375 });
    const openPostsOf = (requests: { method: string; url: string }[]) => () =>
      requests.filter((r) => r.method === "POST" && new URL(r.url).pathname.includes("/api/open-step/")).length;
    try {
      await ownResult(tabA.page, READING_A);
      await ownResult(tabB.page, READING_B);
      const screens = [
        { a: `/ko/result/${READING_A}`, b: `/ko/result/${READING_B}` },
        { a: `/ko/match/${MATCH_A}`, b: `/ko/match/${MATCH_B}` },
      ];
      const views: { a: PaidView; b: PaidView; urlA: string; urlB: string }[] = [];
      for (const screen of screens) {
        const a = await readPaidView(tabA.page, screen.a, openPostsOf(tabA.requests));
        const b = await readPaidView(tabB.page, screen.b, openPostsOf(tabB.requests));
        views.push({ a, b, urlA: screen.a, urlB: screen.b });
      }

      // 머리 단언: 화면마다 리포트 영역 Key 가 있다.
      for (const view of views) {
        expect(view.a.reportArea, `${view.urlA} report_area`).toBe(true);
        expect(view.b.reportArea, `${view.urlB} report_area`).toBe(true);
      }
      for (const view of views) {
        expectFreeView(view.a, view.urlA);
        expectFreeView(view.b, view.urlB);
        expect(view.b.titles, `${view.urlB} 섹션 제목 = A`).toEqual(view.a.titles);
        expect(view.b.bodies, `${view.urlB} 섹션 본문 = A`).toEqual(view.a.bodies);
      }
    } finally {
      await tabA.close();
      await tabB.close();
    }
  });

  it("TC-epic-20261220-020 결제 화면 주소를 직접 열어도 결제 요청이 0건이고 결제 모듈과 구매 이벤트가 사라졌다", async () => {
    const rowsBefore = purchaseRows();

    // 머리 단언: 결제 화면 주소는 307 로 리포트 주소나 첫 화면에 간다.
    const redirects: { url: string; status: number; location: string | null }[] = [];
    for (const route of CHECKOUT_ROUTES) {
      const response = await fetch(`${web.baseUrl}${route.url}`, { redirect: "manual" }).catch(() => null);
      const location = response?.headers.get("location") ?? null;
      redirects.push({
        url: route.url,
        status: response?.status ?? 0,
        location: location === null ? null : new URL(location, web.baseUrl).pathname,
      });
    }
    for (const [index, route] of CHECKOUT_ROUTES.entries()) {
      const seen = redirects[index];
      expect(seen?.status, `${route.url} 상태`).toBe(307);
      if (route.to === null) {
        expect(HOME_PATHS, `${route.url} → 첫 화면`).toContain(seen?.location);
      } else {
        expect(seen?.location, `${route.url} → 리포트`).toBe(route.to);
      }
    }

    // 동의한 브라우저로 같은 주소와 TC-019 화면을 다시 돈다.
    const tab = await openTab(browser, web.baseUrl, { width: 1280 });
    try {
      await visit(tab.page, `${web.baseUrl}/ko`);
      await answerConsent(tab.page, "accept");
      const urls = [
        ...CHECKOUT_ROUTES.map((route) => route.url),
        `/ko/result/${READING_A}`,
        `/ko/match/${MATCH_A}`,
      ];
      for (const url of urls) {
        await visit(tab.page, `${web.baseUrl}${url}`);
        await tab.page.waitForTimeout(1_000);
      }
      // 탐침은 탭의 sessionStorage 에 쌓으므로 마지막에 한 번 읽는다.
      const calls = await allGtagCalls(tab.page);
      const paymentRequests = tab.requests.filter((r) => PAYMENT_HOSTS.test(new URL(r.url).hostname));
      expect(paymentRequests.map((r) => r.url), "결제 대행 요청").toEqual([]);
      expect(purchaseRows(), "구매 기록 행 수").toBe(rowsBefore);
      expect(eventsNamed(calls, "purchase_button_click"), "purchase_button_click").toHaveLength(0);
      expect(eventsNamed(calls, "checkout_view"), "checkout_view").toHaveLength(0);
    } finally {
      await tab.close();
    }

    const chunks = filesUnder(path.join(web.webRoot, ".next", "static"), ".js");
    expect(chunks.length, "클라이언트 청크가 있다(양성 대조)").toBeGreaterThan(0);
    expect(filesContaining(chunks, ["@portone/browser-sdk"]), "@portone/browser-sdk 청크").toEqual([]);
  });
});
