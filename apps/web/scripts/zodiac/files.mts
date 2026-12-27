/**
 * 띠 순서표(PNG, A4 PDF)를 `public/zodiac/` 에 만든다. 배포할 때는 돌지 않는다.
 *
 * 글을 고친 뒤 `corepack pnpm --filter @crossfate/web zodiac:files` 를 돌린다. 내용이 바뀐 것만 다시 만들고 `--all` 이면 모두 만든다.
 * 한국어·영어·일본어 글꼴은 만들 때만 Google Fonts 에서 받고 번체와 태국어는 저장소의 글꼴을 쓴다(모두 SIL OFL 1.1). 옛 파일이 남으면 `__tests__/zodiac-files.test.ts` 가 알려 준다.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import sharp from "sharp";

import { POSTER_SIZE } from "../../lib/zodiac/paths.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { FILE_MAX_BYTES, listPosters } from "./list.mts";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PUBLIC_DIR = `${WEB_ROOT}public`;
const MANIFEST = fileURLToPath(new URL("./manifest.json", import.meta.url));

export async function main(argv: readonly string[]): Promise<OpsResult> {
  const all = argv.includes("--all");
  const lines: string[] = [];
  await mkdir(`${PUBLIC_DIR}/zodiac`, { recursive: true });
  const done = JSON.parse(await readFile(MANIFEST, "utf8")) as Record<string, string>;
  const stale = listPosters().filter(({ path, hash }) => all || done[path] !== hash || !existsSync(`${PUBLIC_DIR}${path}`));
  if (stale.length === 0) return { exitCode: 0, lines: ["새로 만들 순서표가 없다"] };

  const browser = await chromium.launch();
  try {
    for (const { form, path, html, hash } of stale) {
      const page = await browser.newPage({ viewport: POSTER_SIZE });
      await page.setContent(withFonts(withPictures(html)), { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const cut = await overflowing(page);
      if (cut.length > 0) throw new Error(`${path} 에서 칸을 넘친 글: ${cut.join(" / ")}`);
      const bytes =
        form === "pdf"
          ? await page.pdf({ preferCSSPageSize: true, printBackground: true })
          : await sharp(await page.locator("main").screenshot()).png({ palette: true, quality: 90 }).toBuffer();
      if (bytes.length > FILE_MAX_BYTES) throw new Error(`${path} 이 ${bytes.length} 바이트로 한도를 넘었다`);
      await writeFile(`${PUBLIC_DIR}${path}`, bytes);
      done[path] = hash;
      lines.push(`${path} ${Math.round(bytes.length / 1024)}KB`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  await writeFile(MANIFEST, `${JSON.stringify(Object.fromEntries(Object.entries(done).sort()), null, 2)}\n`);
  return { exitCode: 0, lines };
}

/** 서버 없이 그리므로 인형 그림을 글 안에 싣는다. */
function withPictures(html: string): string {
  return html.replace(/src="(\/newyear\/kit\/[^"?]+)[^"]*"/g, (_, path: string) => `src="data:image/webp;base64,${readFileSync(`${PUBLIC_DIR}${path}`).toString("base64")}"`);
}

function withFonts(html: string): string {
  return html.replace(/url\("repo:([^"]+)"\)/g, (_, file: string) => `url("data:font/ttf;base64,${readFileSync(`${WEB_ROOT}${file}`).toString("base64")}")`);
}

function overflowing(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll("main, li")]
      .filter((box) => box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1)
      .map((box) => `${box.tagName} ${(box.textContent ?? "").trim().slice(0, 40)}`),
  );
}

runAsEntry(import.meta.url, main);
