/**
 * 띠별 궁합표의 PDF 와 PNG 를 `public/zodiac-match/` 에 만든다. 배포할 때는 돌지 않는다.
 *
 * 글이나 표를 고친 뒤 `corepack pnpm --filter @crossfate/web zodiac-match:tables` 를 돌린다. 내용이 바뀐 것만 다시 만든다.
 * `--all` 을 붙이면 모두 다시 만든다. 글꼴은 만들 때만 Google Fonts 에서 받고 태국어는 저장소의 글꼴을 쓴다(모두 SIL OFL 1.1).
 * 옛 파일이 남으면 `__tests__/table-files.test.ts` 가 알려 준다.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import sharp from "sharp";

import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { FILE_MAX_BYTES, listTableFiles } from "./list.mts";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PUBLIC_DIR = `${WEB_ROOT}public`;
const MANIFEST = fileURLToPath(new URL("./manifest.json", import.meta.url));

async function save(path: string, bytes: Uint8Array): Promise<string> {
  if (bytes.length > FILE_MAX_BYTES) throw new Error(`${path} 이 ${bytes.length} 바이트로 한도를 넘었다`);
  await writeFile(`${PUBLIC_DIR}${path}`, bytes);
  return `${path} ${Math.round(bytes.length / 1024)}KB`;
}

const withFonts = (html: string): string =>
  html.replace(/url\("repo:([^"]+)"\)/g, (_, file: string) => `url("data:font/ttf;base64,${readFileSync(`${WEB_ROOT}${file}`).toString("base64")}")`);

/** 칸 밖으로 잘려 나간 글을 찾는다. 있으면 파일을 만들지 않는다. */
function overflowing(page: import("playwright").Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll("main, th, td, dl, dt, dd")]
      .filter((box) => box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1)
      .map((box) => `${box.tagName} ${(box.textContent ?? "").trim().slice(0, 40)}`),
  );
}

export async function main(argv: readonly string[]): Promise<OpsResult> {
  const all = argv.includes("--all");
  await mkdir(`${PUBLIC_DIR}/zodiac-match`, { recursive: true });
  const done = existsSync(MANIFEST) ? (JSON.parse(await readFile(MANIFEST, "utf8")) as Record<string, string>) : {};
  const files = await listTableFiles();
  const stale = files.filter(({ pdf, png, hash }) => all || done[pdf] !== hash || ![pdf, png].every((path) => existsSync(`${PUBLIC_DIR}${path}`)));
  const lines: string[] = [];
  if (stale.length > 0) {
    const browser = await chromium.launch();
    try {
      for (const { pdf, png, html } of stale) {
        const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
        await page.setContent(withFonts(html), { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        const cut = await overflowing(page);
        if (cut.length > 0) throw new Error(`${pdf} 에서 칸을 넘친 글: ${cut.join(" / ")}`);
        lines.push(await save(pdf, await page.pdf({ preferCSSPageSize: true, printBackground: true })));
        const shot = await page.locator("main").screenshot();
        lines.push(await save(png, await sharp(shot).png({ palette: true, quality: 90 }).toBuffer()));
        await page.close();
      }
    } finally {
      await browser.close();
    }
  }
  await writeFile(MANIFEST, `${JSON.stringify(Object.fromEntries(files.map(({ pdf, hash }) => [pdf, hash])), null, 2)}\n`);
  return { exitCode: 0, lines: [...lines, `궁합표 ${stale.length}벌`] };
}

runAsEntry(import.meta.url, main);
