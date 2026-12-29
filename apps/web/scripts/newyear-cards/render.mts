/**
 * 연하장 화면에 펼쳐 두는 완성된 카드 그림을 만든다. 배포할 때는 돌지 않는다.
 *
 * `newyear:cards --server=http://localhost:4395` 그 서버의 연하장 화면에서 띠를 하나씩 올리고 「그림 저장」 을 눌러 그림을 받는다.
 * 카드 아래에는 서버의 `NEXT_PUBLIC_SITE_URL` 이 적힌다. 운영 주소로 띄운 서버가 아니면 멈춘다.
 * 그림에 적힌 글과 그린 규칙의 해시는 `manifest.json` 에, 그림의 해시는 `lib/newyear/card-shelf-version.ts` 에 남긴다. 어긋나면 시험이 그림을 다시 만들라고 알린다.
 */
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { chromium } from "playwright";
import type { Page } from "playwright";
import sharp from "sharp";

import { NEWYEAR_CARD_LOCALES, type NewyearCardLocale } from "../../i18n/newyear-card-locales.ts";
import { SHELF_SIZE, shelfFile } from "../../lib/newyear/card-shelf.ts";
import { DDI_SLUGS } from "../../server/newyear/constants.ts";
import { fontCodes } from "../../server/newyear/font-codes.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { drawingHash, picturesHash } from "./marks.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../public/", import.meta.url));
const MANIFEST = fileURLToPath(new URL("./manifest.json", import.meta.url));
const VERSION_FILE = fileURLToPath(new URL("../../lib/newyear/card-shelf-version.ts", import.meta.url));
const ADDRESS = /^crossfate\.app\//;

/**
 * 세 언어의 화면은 기기 글꼴로 그린다. 그대로 찍으면 이 스크립트를 돌린 컴퓨터의 글꼴이 나눠 주는 그림에 들어간다.
 * 그래서 자유 글꼴(OFL 1.1)로 바꿔 그린다. 한국어와 영어는 화면이 이미 우리 글꼴로 그린다.
 */
const FREE_FONTS: Partial<Record<NewyearCardLocale, string>> = {
  ja: path.join(PUBLIC_DIR, "og-fonts/noto-sans-jp-700.ttf"),
  "zh-hant": fileURLToPath(new URL("./noto-sans-tc-700-cards.ttf", import.meta.url)),
  th: path.join(PUBLIC_DIR, "og-fonts/noto-sans-thai-700.ttf"),
};

/** 단추를 화면 밖에서도 누른다. 처음 연 화면의 쿠키 안내가 단추를 가린다. */
const press = (page: Page, selector: string, index = 0) =>
  page.locator(selector).nth(index).evaluate((button) => (button as HTMLButtonElement).click());

type Taking = Window & { taken?: Blob };

/** 만든 그림을 내려받기 전에 붙잡는다. 크롬은 손으로 누르지 않은 내려받기를 한 쪽에서 열 번까지만 허락한다. */
function takePictures(): void {
  const make = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (made: Blob) => {
    (window as Taking).taken = made;
    return make(made);
  };
}

/** 화면의 제목 글꼴을 자유 글꼴로 바꾸고 그 글꼴에 있는 글자를 돌려준다. */
async function setFreeFont(page: Page, file: string): Promise<ReadonlySet<number>> {
  await page.route("**/shelf-font.ttf", (route) => route.fulfill({ path: file }));
  await page.addStyleTag({ content: '@font-face{font-family:"Shelf";src:url("/shelf-font.ttf")}html{--kr-font-serif:"Shelf"!important}' });
  return fontCodes(new Uint8Array(await readFile(file)).buffer);
}

async function drawCard(page: Page, index: number): Promise<{ png: Buffer; lines: string[] }> {
  await press(page, '[data-ux-key="ux.newyear_card.01.shelf"] button', index);
  await page.evaluate(() => void delete (window as Taking).taken);
  await press(page, '[data-ux-key="ux.newyear_card.01.save"]');
  const taken = await page.waitForFunction(() => (window as Taking).taken);
  const png = await taken.evaluate(async (made) => {
    const bytes = new Uint8Array(await made!.arrayBuffer());
    return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
  });
  return { png: Buffer.from(png, "base64"), lines: await page.locator("[data-newyear-card] svg text").allTextContents() };
}

async function render(server: string): Promise<string[]> {
  const written: Record<string, Record<string, string[]>> = {};
  // 가운데서 멈추면 새 그림과 옛 그림이 섞인다. 모두 그린 뒤에 한꺼번에 쓴다.
  const pictures = new Map<string, Buffer>();
  const report: string[] = [];
  const browser = await chromium.launch();
  try {
    for (const locale of NEWYEAR_CARD_LOCALES) {
      const page = await browser.newPage();
      await page.addInitScript(takePictures);
      const response = await page.goto(new URL(`/${locale}/newyear/card`, server).href, { waitUntil: "networkidle" });
      if (response?.ok() !== true) throw new Error(`/${locale}/newyear/card 가 ${response?.status()} 로 답했다`);
      const font = FREE_FONTS[locale];
      const codes = font === undefined ? undefined : await setFreeFont(page, font);
      const cards: Record<string, string[]> = {};
      let bytes = 0;
      for (const [index, slug] of DDI_SLUGS.entries()) {
        const { png, lines } = await drawCard(page, index);
        if (!ADDRESS.test(lines.at(-1) ?? "")) throw new Error(`카드 아래에 운영 주소가 아니라 ${lines.at(-1)} 가 적혔다`);
        const missing = [...lines.join("")].filter((char) => codes?.has(char.codePointAt(0)!) === false);
        if (missing.length > 0) throw new Error(`${locale} 글꼴에 없는 글자: ${[...new Set(missing)].join("")}`);
        const jpg = await sharp(png).resize(SHELF_SIZE.width, SHELF_SIZE.height).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
        pictures.set(shelfFile(locale, slug), jpg);
        cards[slug] = lines;
        bytes += jpg.length;
      }
      await page.close();
      written[locale] = cards;
      report.push(`${locale} ${Object.keys(cards).length}장 ${Math.round(bytes / 1024)}KB`);
    }
  } finally {
    await browser.close();
  }
  await rm(path.join(PUBLIC_DIR, "newyear/cards"), { recursive: true, force: true });
  for (const [name, jpg] of pictures) {
    const file = path.join(PUBLIC_DIR, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, jpg);
  }
  const version = picturesHash((name) => pictures.get(name)!);
  await writeFile(VERSION_FILE, (await readFile(VERSION_FILE, "utf8")).replace(/"[0-9a-f]+"/, JSON.stringify(version)));
  const rows = Object.entries(written).map(([locale, cards]) => {
    const lines = Object.entries(cards).map(([slug, text]) => `      ${JSON.stringify(slug)}: ${JSON.stringify(text)}`);
    return `    ${JSON.stringify(locale)}: {\n${lines.join(",\n")}\n    }`;
  });
  await writeFile(MANIFEST, `{\n  "drawing": ${JSON.stringify(drawingHash())},\n  "lines": {\n${rows.join(",\n")}\n  }\n}\n`);
  return [...report, `판 값 ${version}`];
}

export async function main(argv: readonly string[]): Promise<OpsResult> {
  const { values } = parseArgs({ args: argv.filter((arg) => arg !== "--"), options: { server: { type: "string" } } });
  if (values.server === undefined) return { exitCode: 2, lines: ["--server=<연하장 화면이 열리는 주소> 가 필요하다"] };
  return { exitCode: 0, lines: await render(values.server) };
}

runAsEntry(import.meta.url, main);
