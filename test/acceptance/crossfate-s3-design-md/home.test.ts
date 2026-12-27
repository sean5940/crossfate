// @vitest-environment node
/**
 * 조각보 첫 화면 시험이다. 운영 빌드를 브라우저로 열어 배치·글·링크·이벤트를 본다.
 *
 * 승인 조건(2026-12-22 S3 디자인 승인): 바닥의 환불 정책 링크는 지금 운영 이름 그대로 둔다.
 * 한국어는 「취소·환불 정책」, 영어는 「Cancellation & Refund Policy」 이고 대상은 `/legal/refund` 로 끝난다.
 * 그래서 결제 낱말 검사에서 그 링크 하나의 글만 뺀다. 그 링크의 속성과 다른 곳은 그대로 센다.
 *
 * 유형 목록(`/type`)은 영어 화면이 없어 영어 첫 화면에서는 보지 않는다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { JSDOM } from "jsdom";
import type { Browser } from "playwright";

import { ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { openFeatureEntries } from "@/lib/home/feature-entries";
import { HOME_LAYOUT } from "@/lib/home/layout";

import { GA_HOSTS, allGtagCalls, answerConsent, ownParams, sleep, tap, visit } from "../epic-20261220/support/kit";
import { launchChromium } from "../three-js-bucket/web-server";
import { linkTargets, normalizeTarget } from "./helpers";
import { PHONE, SMALL_PHONE, open, overflowWhileScrolling, settledEvents, type Opened } from "./support/browser";
import {
  CARD_COPY,
  EXPECTED_LAYOUT,
  FEATURE_ENTRY_KEY,
  FEATURE_EXPECTED,
  HOME_CARDS,
  HOME_KEYS,
  HOME_TITLE_KO,
  OMIKUJI_ENTRY_TEXT,
  PAYMENT_WORDS,
  PRICE_PATTERNS,
  REFUND_LINK_NAME,
  RETIRED_LAYOUT_VALUE,
  SYSTEM_PATHS,
  type LocaleName,
} from "./support/expected";
import { fetchHtml, startBeforeWeb, startWeb, type Web } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const LOCALES: readonly LocaleName[] = ["ko", "en"];
const REFUND_LINK = 'footer a[href$="/legal/refund"]';
const keySelector = (key: string) => `[data-ux-key="${key}"]`;
const localTarget = (locale: LocaleName, path: string) => (locale === "ko" ? path : `/en${path}`);

let now: Web;
let before: Web;
let browser: Browser;

beforeAll(async () => {
  now = await startWeb();
  before = await startBeforeWeb();
  browser = await launchChromium();
});

afterAll(async () => {
  await browser?.close();
  await now?.stop();
  await before?.stop();
});

/** 첫 화면을 새 문맥으로 열고 동의에 답한다. */
async function openHome(locale: LocaleName, choice: "accept" | "reject" = "accept", viewport = PHONE): Promise<Opened> {
  const tab = await open(browser, now.baseUrl, { viewport, locale });
  expect(await visit(tab.page, `${now.baseUrl}/${locale}`), `/${locale} 응답`).toBe(200);
  expect(await answerConsent(tab.page, choice), `/${locale} 동의 띠에 답하기`).toBe(true);
  await tab.page.locator(`[data-sdlc-consent=${choice}]`).waitFor({ state: "hidden", timeout: 10_000 }).catch(() => undefined);
  return tab;
}

/** 화면의 글과 이름표 값을 모은다. 접힌 답도 들어가고 바닥 환불 링크 하나의 글만 뺀다. */
function readableTexts(html: string): string[] {
  const { document } = new JSDOM(html).window;
  for (const node of document.querySelectorAll("body script, body style, body noscript")) node.remove();
  document.querySelector(REFUND_LINK)?.replaceChildren();
  const labels = [...document.querySelectorAll("[alt], [aria-label], [title], [content]")].flatMap((node) =>
    ["alt", "aria-label", "title", "content"].map((name) => node.getAttribute(name) ?? ""),
  );
  return [document.body.textContent ?? "", ...labels].filter((text) => text !== "");
}

/** 가격 표시와 결제 낱말이 든 자리를 앞뒤 20자와 함께 낸다. */
function paymentTraces(html: string, locale: LocaleName): string[] {
  return readableTexts(html).flatMap((text) => {
    const words = PAYMENT_WORDS[locale].map((word) => new RegExp(word, "i"));
    return [...words, ...PRICE_PATTERNS].flatMap((pattern) => {
      const at = text.search(pattern);
      return at < 0 ? [] : [`${String(pattern)}: ${text.slice(Math.max(0, at - 20), at + 20)}`];
    });
  });
}

describe("조각보 첫 화면", () => {
  it("TC-crossfate-s3-design-md-003 첫 화면에 세 조각이 다 보이고 가격과 결제 말이 없다", async () => {
    expect(paymentTraces("<body><p>한 번에 9,900원</p><i title='결제'></i></body>", "ko")).toHaveLength(2);

    for (const locale of LOCALES) {
      const phone = await openHome(locale);
      const cards = await phone.page.evaluate(
        (selectors) =>
          selectors.map((css) => {
            const node = document.querySelector<HTMLElement>(css);
            if (node === null) return null;
            const rect = node.getBoundingClientRect();
            return { bottom: rect.bottom + window.scrollY, width: rect.width, position: getComputedStyle(node).position };
          }),
        HOME_CARDS.map(({ key }) => keySelector(key)),
      );
      HOME_CARDS.forEach(({ card }, i) => {
        const found = cards[i];
        const where = `/${locale} ${card} 조각`;
        expect.soft(found, `${where} 있음`).toBeTruthy();
        expect.soft(found?.width ?? 0, `${where} 폭`).toBeGreaterThan(0);
        expect.soft(found?.bottom ?? Infinity, `${where} 아래 끝`).toBeLessThanOrEqual(PHONE[1]);
        expect.soft(["absolute", "fixed"], `${where} 배치`).not.toContain(found?.position ?? "absolute");
      });
      for (const { card, key } of HOME_CARDS) {
        const texts = await phone.page.evaluate(
          (selectors) => selectors.map((css) => (document.querySelector(css)?.textContent ?? "").replace(/\s+/g, " ").trim()),
          [keySelector(`${key}_name`), keySelector(`${key}_desc`)],
        );
        const copy = CARD_COPY[locale][card];
        if (copy !== undefined) expect.soft(texts, `/${locale} ${card} 조각의 이름과 설명`).toEqual(copy);
        else expect.soft(texts.filter((text) => text !== ""), `/${locale} ${card} 조각의 이름과 설명`).toHaveLength(2);
      }
      expect.soft(paymentTraces(await phone.page.content(), locale), `/${locale} 화면의 결제 흔적`).toEqual([]);
      const refund = (await phone.page.locator(REFUND_LINK).allTextContents()).map((text) => text.trim());
      expect.soft(refund, `/${locale} 바닥 환불 정책 링크의 이름`).toEqual([REFUND_LINK_NAME[locale]]);
      if (locale === "ko") {
        const text = await phone.page.evaluate(() => document.body.textContent ?? "");
        expect.soft(text.includes(HOME_TITLE_KO), "배포 뒤 연기 시험이 찾는 첫 화면 제목").toBe(true);
      }
      await phone.close();

      const { html } = await fetchHtml(now.baseUrl, `/${locale}`);
      expect.soft(html.length, `/${locale} 응답 HTML 길이`).toBeGreaterThan(1000);
      expect.soft(paymentTraces(html, locale), `/${locale} 응답 HTML 의 결제 흔적`).toEqual([]);

      const small = await openHome(locale, "accept", SMALL_PHONE);
      expect.soft(await overflowWhileScrolling(small.page), `/${locale} 폭 375 가로 넘침`).toEqual([]);
      await small.close();
    }
  });

  it("TC-crossfate-s3-design-md-004 첫 화면이 모든 기능으로 이어지고 새 판 이름으로 한 번씩 센다", async () => {
    expect.soft(HOME_LAYOUT).toBe(EXPECTED_LAYOUT);
    const allowedLayouts: readonly string[] = ANALYTICS_EVENT_PARAM_VALUES.home_view?.layout ?? [];
    expect.soft(allowedLayouts).toContain(EXPECTED_LAYOUT);
    expect.soft(allowedLayouts).not.toContain(RETIRED_LAYOUT_VALUE);

    for (const locale of LOCALES) {
      const [old, current] = await Promise.all([
        fetchHtml(before.baseUrl, `/${locale}`),
        fetchHtml(now.baseUrl, `/${locale}`),
      ]);
      const targets = linkTargets(current.html);
      // 뽑기 화면 주소는 `/santong` 으로 바꿨다. 옛 링크는 새 주소로 이어져야 한다.
      const oldTargets = linkTargets(old.html)
        .filter((target) => !target.includes("/checkout"))
        .map((target) => (target === "/omikuji" ? "/santong" : target));
      expect(oldTargets.length, `/${locale} 배포 전 링크 수`).toBeGreaterThan(0);
      expect.soft(oldTargets.filter((target) => !targets.includes(target)), `/${locale} 에서 사라진 링크`).toEqual([]);
      const required = [
        ...HOME_CARDS.map(({ path }) => path),
        ...SYSTEM_PATHS,
        "/guides",
        "/santong",
        ...(locale === "ko" ? ["/type"] : []),
      ].map((path) => localTarget(locale, path));
      expect.soft(required.filter((target) => !targets.includes(target)), `/${locale} 에 없는 필수 링크`).toEqual([]);

      const entries = openFeatureEntries(locale, ["ko", "en"]).map((entry) => ({
        key: entry.key as string,
        href: normalizeTarget(entry.href),
        uxKey: entry.uxKey,
      }));
      const expectedEntries = FEATURE_EXPECTED[locale].map(({ key, path, uxKey }) => ({
        key,
        href: localTarget(locale, path),
        uxKey,
      }));
      expect.soft(entries, `${locale} 기능 입구 목록`).toEqual(expectedEntries);
      // 입구 목록 밖까지 문서 전체를 본다. 열리지 않은 기능의 Key 가 있거나 같은 링크가 둘이면 걸린다.
      const { document } = new JSDOM(current.html).window;
      const entryKeys = [...document.querySelectorAll("[data-ux-key]")]
        .map((node) => node.getAttribute("data-ux-key") ?? "")
        .filter((key) => FEATURE_ENTRY_KEY.test(key));
      expect.soft(entryKeys, `/${locale} 문서 전체의 기능 입구 Key`).toEqual(expectedEntries.map(({ uxKey }) => uxKey));
      // 바닥글은 어느 화면에나 같은 도구 링크를 두므로 뺀다.
      const hrefs = [...document.querySelectorAll("a[href]")].filter((node) => node.closest("footer") === null).map((node) => normalizeTarget(node.getAttribute("href") ?? ""));
      for (const { href } of expectedEntries) {
        expect.soft(hrefs.filter((target) => target === href), `/${locale} 바닥글 밖의 ${href} 링크`).toHaveLength(1);
        const path = locale === "ko" ? `/ko${href}` : href;
        expect.soft((await fetchHtml(now.baseUrl, path)).status, `기능 화면 ${path}`).toBe(200);
      }

      const home = await openHome(locale);
      const linkOf = (key: string) =>
        home.page.$$eval(`a${keySelector(key)}[href]`, (nodes) => nodes.map((node) => node.getAttribute("href") ?? ""));
      const linked: [string, string][] = [
        ...HOME_CARDS.map(({ key, path }): [string, string] => [key, path]),
        [HOME_KEYS.guides, "/guides"],
        [HOME_KEYS.omikuji, "/santong"],
        ...(locale === "ko" ? ([[HOME_KEYS.types, "/type"]] as [string, string][]) : []),
      ];
      for (const [key, path] of linked) {
        const hrefs = (await linkOf(key)).map(normalizeTarget);
        expect.soft(hrefs, `/${locale} ${key} 링크`).toEqual([localTarget(locale, path)]);
      }
      if (locale === "ko") {
        const entry = (await home.page.locator(keySelector(HOME_KEYS.omikuji)).allTextContents()).join(" ").replace(/\s+/g, " ");
        expect.soft(entry, "뽑기 입구 글").toContain(OMIKUJI_ENTRY_TEXT);
      }
      const listed = await home.page.$$eval(`${keySelector(HOME_KEYS.featureList)} a[href]`, (nodes) =>
        nodes.map((node) => ({ uxKey: node.getAttribute("data-ux-key") ?? "", href: node.getAttribute("href") ?? "" })),
      );
      expect
        .soft(
          listed.map(({ uxKey, href }) => ({ uxKey, href: normalizeTarget(href) })),
          `/${locale} 기능 입구 링크`,
        )
        .toEqual(expectedEntries.map(({ uxKey, href }) => ({ uxKey, href })));

      const views = await settledEvents(home.page, allGtagCalls, "home_view");
      expect.soft(views.map(ownParams), `/${locale} home_view`).toEqual([{ layout: EXPECTED_LAYOUT }]);
      await home.close();

      for (const { card, key } of HOME_CARDS) {
        const tab = await openHome(locale);
        await tab.page.evaluate(() => Object.assign(window, { sameDocument: true }));
        expect.soft(await tap(tab.page.locator(keySelector(key))), `/${locale} ${card} 조각 누르기`).toBe(true);
        await tab.page.waitForURL(/\/birth/, { timeout: 15_000 }).catch(() => undefined);
        expect.soft(await tab.page.evaluate(() => "sameDocument" in window), `/${locale} ${card} 조각은 문서를 새로 열지 않고 옮긴다`).toBe(true);
        const clicks = (await settledEvents(tab.page, allGtagCalls, "home_card_click")).map(ownParams);
        expect.soft(clicks, `/${locale} ${card} 누름 이벤트`).toEqual([{ card }]);
        expect.soft(JSON.stringify(clicks), "이벤트 값의 날짜 꼴").not.toMatch(/\d{4}[-./]?\d{1,2}[-./]?\d{1,2}|\d{8}/);
        await tab.close();
      }

      const sideKeys = [
        ...FEATURE_EXPECTED[locale].map(({ uxKey }) => uxKey),
        ...(locale === "ko" ? [HOME_KEYS.omikuji] : []),
      ];
      for (const key of sideKeys) {
        const tab = await openHome(locale);
        expect.soft(await tap(tab.page.locator(keySelector(key)), 5000), `/${locale} ${key} 누르기`).toBe(true);
        await sleep(2000);
        const clicks = await settledEvents(tab.page, allGtagCalls, "home_card_click", 0);
        expect.soft(clicks, `/${locale} ${key} 는 조각 누름으로 세지 않는다`).toEqual([]);
        await tab.close();
      }
    }
  });

  it("TC-crossfate-s3-design-md-011 동의를 거절하면 첫 화면이 아무 이벤트도 보내지 않는다", async () => {
    for (const locale of LOCALES) {
      const tab = await openHome(locale, "reject");
      await sleep(1500);
      expect(await tap(tab.page.locator(keySelector(HOME_KEYS.personal))), `/${locale} 개인 조각 누르기`).toBe(true);
      await tab.page.waitForURL(/\/birth/, { timeout: 15_000 }).catch(() => undefined);
      expect(new URL(tab.page.url()).pathname, `/${locale} 에서 옮겨 간 주소`).toMatch(/\/birth$/);
      await sleep(1500);
      expect(await allGtagCalls(tab.page), `/${locale} gtag 호출`).toEqual([]);
      const collected = tab.requests.filter(({ url }) => GA_HOSTS.test(url)).map(({ url }) => url);
      expect(collected, `/${locale} 수집 요청`).toEqual([]);
      await tab.close();
    }
  });
});
