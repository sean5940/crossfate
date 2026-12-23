// @vitest-environment node
/**
 * 공개 화면을 모두 돌며 색 대비·부품 모양·언어 고르기·글 넘침을 본다.
 * 화면 목록과 기대 대상은 `support/screens.ts` 에 있다.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { AxeBuilder } from "@axe-core/playwright";
import { JSDOM } from "jsdom";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { languageAlternateHref } from "@/lib/i18n/language-links";
import { TEXT_STRETCH_ENV, stretchMessages } from "@/lib/i18n/stretch";

import { DRAW_TOKEN_COOKIE, answerConsent, tap, textOf, visible, visit } from "../epic-20261220/support/kit";
import { launchChromium } from "../three-js-bucket/web-server";
import { normalizeTarget } from "./helpers";
import { DESKTOP, PHONE, SMALL_PHONE, open, overflowWhileScrolling, type OpenOptions, type Opened } from "./support/browser";
import { hexToRgb } from "./support/color";
import { drawStates } from "./support/draw-states";
import {
  CALM_MARKERS,
  DRAW_CONTROL_KEYS,
  EXPECTED_COLORS,
  HOME_KEYS,
  MIN_HEIGHT,
  PAGE_BACKGROUND,
  RADIUS,
  SOUND_TOGGLE_KEY,
  THEMES,
} from "./support/expected";
import { edgeMisses, focusMisses, looksOf, textMisses, textOverflows, type Look } from "./support/measure";
import { publicScreens, settle, showScreen, type PublicScreen } from "./support/screens";
import { seedRecords, type Seed } from "./support/seed";
import { fetchHtml, startStretchedWeb, startWeb, type Web } from "./support/web";

vi.setConfig({ testTimeout: 1_800_000, hookTimeout: 2_400_000 });

const css = (key: string) => `[data-ux-key="${key}"]`;

/** 어긋난 것이 없어야 한다. 무엇이 어긋났는지를 실패 메시지에 싣는다. */
function expectNone(found: readonly string[], what: string): void {
  expect.soft(found.length, `${what}\n  ${found.join("\n  ")}\n`).toBe(0);
}

let web: Web;
let browser: Browser;
let seed: Seed;
let screens: PublicScreen[];

beforeAll(async () => {
  web = await startWeb();
  seed = seedRecords(web.dataDir);
  screens = await publicScreens(web.baseUrl, seed);
  browser = await launchChromium();
});

afterAll(async () => {
  await browser?.close();
  await web?.stop();
});

/** 만든 사람 쿠키와 뽑기 토큰을 넣고 동의 띠를 닫은 탭이다. 같은 탭으로 화면을 차례로 연다. */
async function openTab(target: Web, records: Seed, opts: OpenOptions): Promise<Opened> {
  const tab = await open(browser, target.baseUrl, { ...opts, token: records.token, cookies: records.ownerCookies });
  expect(await visit(tab.page, `${target.baseUrl}/ko`), "첫 화면 응답").toBe(200);
  expect(await answerConsent(tab.page, "accept"), "동의 띠에 답하기").toBe(true);
  await tab.page.locator("[data-sdlc-consent=accept]").waitFor({ state: "hidden", timeout: 10_000 }).catch(() => undefined);
  return tab;
}

/** 지금 화면에 보이는 버튼과 뽑기 컨트롤이 모두 높이 하한을 넘고 모서리가 한 값인지 본다. `extra` 는 더 볼 선택자다. */
async function expectControlShapes(page: Page, where: string, extra: readonly string[] = []): Promise<void> {
  const controls = await looksOf(page, ['[data-ui^="button-"]', ...DRAW_CONTROL_KEYS.map(css), ...extra].join(", "));
  const short = controls.filter(({ ui, height }) => height < (ui === "button-primary" ? MIN_HEIGHT.primary : MIN_HEIGHT.other));
  expectNone(short.map(({ name, ui, height }) => `${name} ${ui}: ${height}px`), `${where} 낮은 컨트롤`);
  // 버튼 부품은 모서리가 한 값이다. 부품 표지가 없는 컨트롤도 알약처럼 더 둥글면 안 된다.
  const rounded = controls.filter(({ ui, radius }) =>
    radius.some((corner) => (ui.startsWith("button-") ? corner !== `${RADIUS.button}px` : parseFloat(corner) > RADIUS.button)),
  );
  expectNone(rounded.map(({ name, ui, radius }) => `${name} ${ui}: ${radius.join(" ")}`), `${where} 모서리가 다른 컨트롤`);
}

/** 시험 밖 앱 원본이다. 시험 파일은 걷어 낸 이름을 글로 적을 수 있어 뺀다. */
function appSources(dir: string): string[] {
  const skipped = ["node_modules", "public", "test", "test-support", "__tests__", "migrations"];
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (skipped.includes(entry) || entry.startsWith(".")) return [];
    if (statSync(path).isDirectory()) return appSources(path);
    return /\.(tsx?|css)$/.test(entry) ? [path] : [];
  });
}

describe("공개 화면 전체", () => {
  it("TC-crossfate-s3-design-md-001 모든 공개 화면의 글자와 부품이 두 판에서 대비 하한을 넘는다", async () => {
    for (const theme of THEMES) {
      for (const viewport of [PHONE, DESKTOP]) {
        const tab = await openTab(web, seed, { viewport, theme });
        const { page } = tab;
        for (const screen of screens) {
          const where = `${screen.name} ${theme} 폭 ${viewport[0]}`;
          await showScreen(page, web.baseUrl, screen, where);

          const [body] = await looksOf(page, "body");
          const expected = hexToRgb(PAGE_BACKGROUND[theme]) ?? [];
          expect.soft(body?.background, `${where} 바탕색`).toBe(`rgba(${[...expected, 1].join(",")})`);

          // 실제 화면에 걸린 CSS 변수가 그 판의 토큰 값인지 본다.
          const variables = await page.evaluate((names) => {
            const style = getComputedStyle(document.documentElement);
            return names.map((name) => [name, style.getPropertyValue(`--${name}`).trim().toLowerCase()] as const);
          }, Object.keys(EXPECTED_COLORS[theme]));
          const wrong = variables.filter(([name, value]) => value !== EXPECTED_COLORS[theme][name]);
          expectNone(wrong.map(([name, value]) => `--${name}: 「${value}」`), `${where} 색 변수`);

          const axe = await new AxeBuilder({ page }).options({ runOnly: ["color-contrast"] }).analyze();
          const violations = axe.violations.flatMap((rule) =>
            rule.nodes.map((node) => {
              const data = node.any[0]?.data as { fgColor?: string; bgColor?: string; contrastRatio?: number } | undefined;
              return `${node.target.join(" ")}: ${data?.fgColor} / ${data?.bgColor} = ${data?.contrastRatio}`;
            }),
          );
          expectNone(violations, `${where} 글자 대비 위반`);
          const unsure = axe.incomplete.flatMap((rule) => rule.nodes.map((node) => node.target.join(" ")));
          expectNone(await textMisses(page, unsure), `${where} 직접 잰 글자 대비`);

          expectNone((await edgeMisses(page)).found, `${where} 버튼·입력칸 경계`);
          const focus = await focusMisses(page);
          expect.soft(focus.count, `${where} 포커스를 잰 부품 수`).toBeGreaterThan(0);
          expectNone(focus.found, `${where} 포커스 표시`);

          if (screen.errorSubmit !== undefined) {
            // 브라우저의 필수 입력 검사가 먼저 막으면 서버가 오류 상태를 돌려주지 않는다.
            await page.evaluate(() => document.querySelectorAll("form").forEach((form) => (form.noValidate = true)));
            expect.soft(await tap(page.locator(css(screen.errorSubmit))), `${where} 빈 채로 내기`).toBe(true);
            const invalid = '[aria-invalid="true"]';
            await page.locator(invalid).first().waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
            const errors = await edgeMisses(page, invalid);
            expect.soft(errors.count, `${where} 오류 상태 입력칸 수`).toBeGreaterThan(0);
            expectNone(errors.found, `${where} 오류 테두리`);
          }
        }
        await tab.close();
      }
    }
  });

  it("TC-crossfate-s3-design-md-009 화면마다 주 행동과 조각이 첫 화면의 부품과 같은 모양이다", async () => {
    // 조각이 없는 화면은 조각 검사에서 볼 것이 없다. 빈 목록이라 그대로 지나간다.
    for (const theme of THEMES) {
      const tab = await openTab(web, seed, { viewport: PHONE, theme });
      const { page } = tab;
      const [personal] = await looksOf(page, css(HOME_KEYS.personal));
      const homeButtons = await looksOf(page, '[data-ui^="button-"]');
      const homePatches = await looksOf(page, '[data-ui="patch"]');
      const corners = (px: number) => Array(4).fill(`${px}px`) as string[];
      expect.soft(personal, `${theme} 기준: 개인 조각`).toBeDefined();
      expect.soft(homeButtons.length, `${theme} 기준: 첫 화면 버튼 수`).toBeGreaterThan(0);
      expect.soft(homePatches.length, `${theme} 기준: 첫 화면 조각 수`).toBeGreaterThan(0);
      for (const button of homeButtons) {
        expect.soft(button.radius, `${theme} 기준 버튼 ${button.name}`).toEqual(corners(RADIUS.button));
      }
      // 첫 화면의 주 행동은 개인 조각 하나다. 뽑기 입구가 채운 버튼으로 서면 주 행동이 둘이 된다.
      const [entry] = await looksOf(page, css(HOME_KEYS.omikuji));
      expect.soft(entry, `${theme} 뽑기 입구`).toBeDefined();
      expect.soft(entry?.ui, `${theme} 뽑기 입구 부품`).not.toBe("button-primary");
      expect.soft(entry?.background, `${theme} 뽑기 입구 바탕`).not.toBe(personal?.background);
      const patchBorder = homePatches[0]?.border;
      const patchFills = [...homePatches.map(({ background }) => background), personal?.background];
      const paint = (look: Look | undefined) => [look?.background, look?.color, look?.font];

      for (const screen of screens) {
        const where = `${screen.name} ${theme}`;
        await showScreen(page, web.baseUrl, screen, where);
        await expectControlShapes(page, where);

        const filled = await looksOf(page, '[data-ui="button-primary"]');
        expect.soft(filled.length, `${where} 채운 버튼 수`).toBeLessThanOrEqual(1);
        let primary: Look | undefined;
        for (const key of screen.primary) primary ??= (await looksOf(page, css(key)))[0];
        if (screen.primary.length > 0) expect.soft(primary, `${where} 주 행동`).toBeDefined();
        for (const look of [...filled, ...(primary === undefined ? [] : [primary])]) {
          const isHomePatch = look === primary && screen.primary.includes(HOME_KEYS.personal);
          expect.soft(paint(look), `${where} ${look.name} 배경·글자·글꼴`).toEqual(paint(personal));
          expect.soft(look.radius, `${where} ${look.name} 모서리`).toEqual(corners(isHomePatch ? RADIUS.patch : RADIUS.button));
        }
        for (const patch of await looksOf(page, '[data-ui="patch"]')) {
          expect.soft(patch.radius, `${where} 조각 ${patch.name} 모서리`).toEqual(corners(RADIUS.patch));
          expect.soft(patch.border, `${where} 조각 ${patch.name} 테두리`).toEqual(patchBorder);
          expect.soft(patchFills, `${where} 조각 ${patch.name} 바탕`).toContain(patch.background);
          expect.soft(patch.shadow, `${where} 조각 ${patch.name} 그림자`).toBe("none");
        }
        const [off] = await looksOf(page, css(SOUND_TOGGLE_KEY));
        if (off !== undefined) {
          expect.soft(await tap(page.locator(css(SOUND_TOGGLE_KEY))), `${where} 소리 켜기 누르기`).toBe(true);
          const [on] = await looksOf(page, css(SOUND_TOGGLE_KEY));
          expect.soft([on?.height, on?.radius], `${where} 켠 소리 토글의 높이와 모서리`).toEqual([off.height, off.radius]);
        }
      }
      await tab.close();

      // 실패·소진·지난 날짜·없는 주소처럼 주소 목록에 없는 상태의 버튼도 같은 모양이다.
      for (const state of drawStates(web.baseUrl, web.dataDir, seed)) {
        const where = `${state.name} ${theme}`;
        const stateTab = await openTab(web, { ...seed, token: state.token }, { viewport: PHONE, theme });
        expect.soft(await state.enter(stateTab.page), `${where} 상태 열기`).toBe(true);
        for (const { name, selector } of state.controls) {
          expect.soft(await visible(stateTab.page.locator(selector), 20_000), `${where} 「${name}」 보임`).toBe(true);
        }
        await settle(stateTab.page);
        // 부품 표지나 Key 가 없는 버튼도 본문 안에 있으면 함께 잰다.
        await expectControlShapes(stateTab.page, where, ["main button", 'main [role="button"]']);
        const filled = await looksOf(stateTab.page, '[data-ui="button-primary"]');
        expect.soft(filled.length, `${where} 채운 버튼 수`).toBeLessThanOrEqual(1);
        for (const { name, selector, filled: isFilled } of state.controls) {
          const [look] = await looksOf(stateTab.page, selector);
          const min = isFilled === true ? MIN_HEIGHT.primary : MIN_HEIGHT.other;
          expect.soft(look?.height ?? 0, `${where} 「${name}」 높이`).toBeGreaterThanOrEqual(min);
          expect.soft(look?.radius, `${where} 「${name}」 모서리`).toEqual(corners(RADIUS.button));
          if (isFilled === true) expect.soft(paint(look), `${where} 「${name}」 배경·글자·글꼴`).toEqual(paint(personal));
          if (isFilled === false) expect.soft(look?.background, `${where} 「${name}」 바탕`).not.toBe(personal?.background);
        }
        await stateTab.close();
      }
    }
  });

  it("TC-crossfate-s3-design-md-010 뽑기 화면들과 앱 원본에 걷어 낸 차분한 판이 남지 않는다", async () => {
    const { selectors, modules, names, prefix } = CALM_MARKERS;
    for (const list of [selectors, modules, names]) expect(list.length).toBeGreaterThan(0);

    const tab = await openTab(web, seed, { viewport: PHONE });
    for (const screen of screens.filter(({ path }) => path.startsWith("/ko/santong"))) {
      await showScreen(tab.page, web.baseUrl, screen, screen.name);
      const marked = await tab.page.evaluate(
        (list) => [...new Set(list.flatMap((selector) => [...document.querySelectorAll(selector)]))].length,
        [...selectors],
      );
      expect.soft(marked, `${screen.name} 차분한 판 표지`).toBe(0);
      const named = await tab.page.evaluate(() =>
        [...document.querySelectorAll("*")].flatMap((node) =>
          [...node.attributes]
            .filter(({ name, value }) => (name === "class" || name.startsWith("data-")) && /calm/i.test(`${name} ${value}`))
            .map(({ name }) => `${node.tagName.toLowerCase()}[${name}]`),
        ),
      );
      expectNone(named, `${screen.name} 이름에 calm 이 든 속성`);
    }
    await tab.close();

    const root = join(process.cwd(), "apps/web");
    const sources = appSources(root);
    expect(sources.length).toBeGreaterThan(100);
    const left = sources.flatMap((path) => {
      const text = readFileSync(path, "utf8");
      const imported = modules.some((module) => text.includes(`${module}"`) || text.includes(`${module}'`));
      const used = names.some((name) => new RegExp(`\\b${name}\\b`).test(text)) || prefix.test(text);
      return imported || used ? [relative(root, path)] : [];
    });
    expectNone(left, "차분한 판을 쓰는 앱 원본");
  });

  it("TC-crossfate-s3-design-md-014 화면마다 언어 고르기가 다른 언어의 같은 화면으로 잇는다", async () => {
    const cookie = [...seed.ownerCookies, { name: DRAW_TOKEN_COOKIE, value: seed.token }]
      .map(({ name, value }) => `${name}=${value}`)
      .join("; ");
    for (const screen of screens) {
      const isEnglish = screen.path === "/en" || screen.path.startsWith("/en/");
      const [from, to] = isEnglish ? (["en", "ko"] as const) : (["ko", "en"] as const);
      const { status, html } = await fetchHtml(web.baseUrl, screen.path, { cookie });
      expect(status, `${screen.name} 응답`).toBe(200);
      const { document } = new JSDOM(html).window;
      const boxes = [...document.querySelectorAll("[data-language-links]")];
      expect.soft(boxes.length, `${screen.name} 언어 고르기 수`).toBe(1);

      const current = boxes.flatMap((box) => [...box.querySelectorAll('[aria-current="true"]')]);
      expect.soft(current.map((node) => node.tagName !== "A"), `${screen.name} 지금 언어 표시`).toEqual([true]);
      const others = boxes.flatMap((box) => [...box.querySelectorAll(`a[href][hreflang="${to}"]`)]);
      const hrefs = others.map((node) => node.getAttribute("href") ?? "");
      expect.soft(hrefs.map(normalizeTarget), `${screen.name} 다른 언어 링크`).toEqual([normalizeTarget(screen.alternate)]);
      if (screen.languageKeys !== undefined) {
        const [currentKey, otherKey] = [`${screen.languageKeys}.lang_current`, `${screen.languageKeys}.lang_en`];
        expect.soft(current.map((node) => node.getAttribute("data-ux-key")), `${screen.name} 지금 언어 Key`).toEqual([currentKey]);
        expect.soft(others.map((node) => node.getAttribute("data-ux-key")), `${screen.name} 다른 언어 Key`).toEqual([otherKey]);
      }
      const target = hrefs[0];
      if (target !== undefined) {
        const followed = await fetch(new URL(target, web.baseUrl), { headers: { cookie } });
        expect.soft(followed.status, `${screen.name} 링크 ${target} 응답`).toBe(200);
      }

      const pathname = screen.path.replace(/^\/(ko|en)(?=\/|$)/, "") || "/";
      const computed = languageAlternateHref(pathname, from, to);
      expect.soft(computed === "" ? null : normalizeTarget(computed), `${pathname} ${from} → ${to}`).toBe(
        normalizeTarget(screen.alternate),
      );
    }
  });

  it("TC-crossfate-s3-design-md-015 글이 1.5배로 길어져도 폭 375 에서 넘치지 않는다", async () => {
    expect.soft(TEXT_STRETCH_ENV).toBe("CF_TEXT_STRETCH");
    const sample = { title: "오늘의 운세", nested: { button: "뽑기", long: "생년월일로 교차운세 보기" } };
    const longer = stretchMessages(sample, 1.5);
    expect.soft(Object.keys(longer)).toEqual(Object.keys(sample));
    expect.soft(Object.keys(longer.nested)).toEqual(Object.keys(sample.nested));
    const pairs = [
      [longer.title, sample.title],
      [longer.nested.button, sample.nested.button],
      [longer.nested.long, sample.nested.long],
    ] as const;
    for (const [after, before] of pairs) {
      expect.soft(after.length, `「${before}」 늘린 길이`).toBeGreaterThanOrEqual(before.length * 1.5);
    }

    const stretched = await startStretchedWeb();
    try {
      const records = seedRecords(stretched.dataDir);
      const list = await publicScreens(stretched.baseUrl, records);
      const usual = await openTab(web, seed, { viewport: SMALL_PHONE });
      const usualLead = await textOf(usual.page.locator(css(HOME_KEYS.lead)));
      await usual.close();

      const tab = await openTab(stretched, records, { viewport: SMALL_PHONE });
      const lead = await textOf(tab.page.locator(css(HOME_KEYS.lead)));
      expect.soft(usualLead.length, "운영 빌드 첫 문장 길이").toBeGreaterThan(0);
      expect.soft(lead.length, "늘린 빌드 첫 문장 길이").toBeGreaterThanOrEqual(Math.max(1, usualLead.length * 1.45));
      for (const screen of list) {
        await showScreen(tab.page, stretched.baseUrl, screen, screen.name);
        expectNone(await overflowWhileScrolling(tab.page), `${screen.name} 가로 넘침`);
        const texts = await textOverflows(tab.page);
        if (/^\/(ko|en)$/.test(screen.path)) expect.soft(texts.count, `${screen.name} 버튼·조각 수`).toBeGreaterThan(0);
        expectNone(texts.found, `${screen.name} 버튼·조각 글 넘침`);
      }
      await tab.close();
    } finally {
      await stretched.stop();
    }
  });
});
