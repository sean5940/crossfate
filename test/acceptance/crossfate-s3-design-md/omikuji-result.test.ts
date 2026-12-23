// @vitest-environment node
/**
 * 새 배치의 뽑기 결과 시험이다. 고정 기록 열하나를 열어 글·순서와 등급 그림 자리를 본다.
 * 글의 기대값은 넣은 기록과 문구 판에서 만들고 화면에서 가져오지 않는다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Browser, Page } from "playwright";

import {
  GRADE_TABLE,
  KEYS,
  countKey,
  firstIndex,
  gradeRowV2,
  keysInOrder,
  sel,
  sleep,
  stickLabel,
  visible,
  visit,
} from "../epic-20261220/support/kit";
import { ITEMS_V1, ITEMS_V2 } from "../epic-20261220-i2/support/expected";
import { I2_KEYS, itemRows } from "../epic-20261220-i2/support/page";
import { linesV1, linesV2, poemOf, type SlipRow } from "../epic-20261220-i2/support/slip-file";
import { launchChromium } from "../three-js-bucket/web-server";
import { normalizeTarget } from "./helpers";
import { DESKTOP, PHONE, SMALL_PHONE, open, overflowWhileScrolling, rectOf, type Opened } from "./support/browser";
import { ART_SIZE, GRADE_ART_PATH, MAIN_PATH } from "./support/expected";
import { resultPathOf, seedRecords, type Seed } from "./support/seed";
import { startWeb, type Web } from "./support/web";

vi.setConfig({ testTimeout: 900_000, hookTimeout: 2_400_000 });

const SIZES = [
  { name: "폭 390", viewport: PHONE, art: ART_SIZE.narrow },
  { name: "폭 1280", viewport: DESKTOP, art: ART_SIZE.wide },
] as const;

let web: Web;
let browser: Browser;
let seed: Seed;

beforeAll(async () => {
  web = await startWeb();
  seed = seedRecords(web.dataDir);
  browser = await launchChromium();
});

afterAll(async () => {
  await browser?.close();
  await web?.stop();
});

interface ResultText {
  stickLine: string;
  gradeName: string;
  gradeHanja: string;
  poem: string[];
  items: { key: string; label: string; line: string }[];
  mainPath: { tag: string; target: string | null; text: string };
}

function expectedText(row: SlipRow): ResultText {
  const isNew = row.copyEdition === 2;
  const grade = isNew ? gradeRowV2(row.grade) : GRADE_TABLE.find((entry) => entry.grade === row.grade);
  const items = isNew
    ? ITEMS_V2.map(({ key, label }, i) => ({ key: key as string, label: label as string, line: linesV2(row)[i] ?? "" }))
    : ITEMS_V1.map(({ item, label }, i) => ({
        key: `ux.epic_20261220.02.item_${item}`,
        label: label as string,
        line: linesV1(row)[i] ?? "",
      }));
  return {
    stickLine: stickLabel(row.stickNo),
    gradeName: grade?.ko ?? "",
    gradeHanja: grade?.hanja ?? "",
    poem: poemOf(isNew ? 2 : 1, row.grade, row.poemNo),
    items,
    mainPath: { tag: "A", target: MAIN_PATH.target, text: MAIN_PATH.text },
  };
}

/** 화면에서 읽은 결과 글이다. 공백은 하나로 접는다. */
async function readText(page: Page): Promise<ResultText> {
  const read = (selector: string) =>
    page.evaluate((css) => {
      const node = document.querySelector(css);
      return {
        tag: node?.tagName ?? "",
        href: node?.getAttribute("href") ?? "",
        text: (node?.textContent ?? "").replace(/\s+/g, " ").trim(),
      };
    }, selector);
  const text = async (selector: string) => (await read(selector)).text;
  const main = await read(sel(KEYS.sajuCta));
  return {
    stickLine: await text(sel(KEYS.stickLine)),
    gradeName: await text(sel(KEYS.gradeName)),
    gradeHanja: await text(sel(KEYS.gradeHanja)),
    poem: [
      await text(sel(KEYS.sijoChojang)),
      await text(sel(KEYS.sijoJungjang)),
      await text(sel(KEYS.sijoJongjang)),
    ],
    items: await itemRows(page, KEYS.itemList),
    mainPath: { tag: main.tag, target: normalizeTarget(main.href), text: main.text },
  };
}

/** 그림 자리 안의 그림과 주소, 대체 텍스트다. 이름은 `<img alt>` 나 `role="img"` 의 이름표에서 읽는다. */
async function readArt(page: Page): Promise<{ images: number; shown: number; src: string; name: string }> {
  return page.evaluate((selector) => {
    const slot = document.querySelector(selector);
    const images = [...(slot?.querySelectorAll("img") ?? [])];
    const labelled = slot?.matches('[role="img"]') ? slot : slot?.querySelector('[role="img"]');
    const shown = images.filter((img) => {
      const rect = img.getBoundingClientRect();
      return img.complete && img.naturalWidth > 0 && rect.width > 0 && rect.height > 0 && img.checkVisibility();
    });
    const alt = images.map((img) => img.alt.trim()).find((value) => value !== "");
    return { images: images.length, shown: shown.length, src: images[0]?.src ?? "", name: alt ?? labelled?.getAttribute("aria-label")?.trim() ?? "" };
  }, sel(KEYS.resultArt));
}

function openAs(row: SlipRow, viewport: (typeof SIZES)[number]["viewport"] | typeof SMALL_PHONE, reducedMotion = false) {
  const token = row === seed.oldSlip ? seed.oldToken : seed.token;
  return open(browser, web.baseUrl, { viewport, token, reducedMotion });
}

const labelOf = (row: SlipRow) => `${row.grade}${row.copyEdition === 2 ? "" : "(첫 문구 판)"}`;

async function openResult(tab: Opened, row: SlipRow, where: string): Promise<void> {
  expect(await visit(tab.page, `${web.baseUrl}${resultPathOf(row)}`), `${where} 응답`).toBe(200);
  expect(await visible(tab.page.locator(sel(KEYS.stickLine))), `${where} 번호 줄`).toBe(true);
}

describe("뽑기 결과", () => {
  it("TC-crossfate-s3-design-md-007 열 등급과 첫 문구 판 기록이 받은 글 그대로 정한 순서로 보인다", async () => {
    const rows = [...seed.slips, seed.oldSlip];
    expect(rows).toHaveLength(11);

    for (const { name, viewport } of SIZES) {
      const artNames: string[] = [];
      const artSources: string[] = [];
      for (const row of rows) {
        const where = `${name} ${labelOf(row)}`;
        const tab = await openAs(row, viewport);
        await openResult(tab, row, where);
        expect.soft(await readText(tab.page), `${where} 글`).toEqual(expectedText(row));

        const order = await keysInOrder(tab.page);
        const places = [KEYS.stickLine, KEYS.resultArt, KEYS.gradeName, KEYS.sijoChojang, KEYS.itemList, KEYS.sajuCta].map(
          (keys) => firstIndex(order, keys),
        );
        expect.soft(places.every((at) => at >= 0), `${where} 빠진 자리 없음: ${places.join(",")}`).toBe(true);
        expect.soft(places, `${where} 번호·그림·등급·시조·항목·본편 순서`).toEqual([...places].sort((a, b) => a - b));

        const art = await readArt(tab.page);
        expect.soft(art.images, `${where} 등급 그림 수`).toBe(1);
        expect.soft(art.name, `${where} 등급 그림 대체 텍스트`).not.toBe("");
        if (row.copyEdition === 2) {
          artNames.push(art.name);
          artSources.push(art.src);
        }
        expect.soft(await countKey(tab.page, I2_KEYS.openFail), `${where} 열기 실패 안내`).toBe(0);
        await tab.close();
      }
      expect.soft(new Set(artNames).size, `${name} 서로 다른 대체 텍스트 수: ${artNames.join(" / ")}`).toBe(10);
      expect.soft(new Set(artSources).size, `${name} 서로 다른 그림 주소 수: ${artSources.join(" / ")}`).toBe(10);
    }

    for (const row of rows) {
      const where = `폭 375 ${labelOf(row)}`;
      const tab = await openAs(row, SMALL_PHONE);
      await openResult(tab, row, where);
      expect.soft(await overflowWhileScrolling(tab.page), `${where} 가로 넘침`).toEqual([]);
      await tab.close();
    }
  });

  it("TC-crossfate-s3-design-md-016 움직임이나 그림이 오지 않아도 등급 그림 자리와 결과 글이 그대로다", async () => {
    const isLottie = (url: string) => /\.lottie(\?|$)|lottie[^/]*\.json(\?|$)/i.test(url) || (url.includes(GRADE_ART_PATH) && /\.json(\?|$)/.test(url));
    const isArt = (url: string) => decodeURIComponent(url).includes(GRADE_ART_PATH);
    const modes = [
      { mode: "보통", blocked: () => false },
      { mode: "동작 줄이기", blocked: () => false },
      { mode: "로띠 막음", blocked: isLottie },
      { mode: "그림 막음", blocked: (url: string) => isLottie(url) || isArt(url) },
    ] as const;
    const daikichi = seed.slips.find((row) => row.grade === "daikichi");
    if (daikichi === undefined) throw new Error("대길 기록이 없다");

    for (const { name, viewport, art: size } of SIZES) {
      for (const row of [daikichi, seed.oldSlip]) {
        let usual: { text: ResultText; artName: string } | null = null;
        for (const { mode, blocked } of modes) {
          const where = `${name} ${labelOf(row)} ${mode}`;
          const tab = await openAs(row, viewport, mode === "동작 줄이기");
          await tab.context.route((url) => blocked(url.href), (route) => route.abort());
          await openResult(tab, row, where);
          const first = await rectOf(tab.page, sel(KEYS.resultArt));
          await sleep(2000);
          const slot = await rectOf(tab.page, sel(KEYS.resultArt));
          expect.soft(Math.abs((slot?.width ?? 0) - size), `${where} 그림 자리 폭 ${slot?.width}`).toBeLessThanOrEqual(2);
          expect.soft(Math.abs((slot?.height ?? 0) - size), `${where} 그림 자리 높이 ${slot?.height}`).toBeLessThanOrEqual(2);
          if (mode === "보통") {
            expect.soft([first?.width, first?.height], `${where} 처음 크기`).toEqual([slot?.width, slot?.height]);
          }

          const art = await readArt(tab.page);
          expect.soft(art.name, `${where} 대체 텍스트`).not.toBe("");
          if (mode === "그림 막음") {
            expect.soft(tab.requests.some(({ url }) => isArt(url)), `${where} 막은 그림 요청이 있었다`).toBe(true);
          } else {
            expect.soft(art.shown, `${where} 보이는 정지 그림 수`).toBe(1);
          }
          if (mode === "동작 줄이기") {
            expect.soft(tab.requests.map(({ url }) => url).filter(isLottie), `${where} 로띠 요청`).toEqual([]);
          }

          const text = await readText(tab.page);
          if (usual === null) {
            expect.soft(text, `${where} 글`).toEqual(expectedText(row));
            usual = { text, artName: art.name };
          } else {
            expect.soft(text, `${where} 글이 보통과 같다`).toEqual(usual.text);
            expect.soft(art.name, `${where} 대체 텍스트가 보통과 같다`).toBe(usual.artName);
          }
          await tab.close();
        }
      }
    }
  });
});
