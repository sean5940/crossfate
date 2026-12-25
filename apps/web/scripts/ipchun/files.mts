/**
 * 입춘첩 파일(SVG, PNG, A4 PDF)을 `public/ipchun/v1/` 에 만든다. 배포할 때는 돌지 않는다.
 *
 * 글귀나 글씨를 고친 뒤 `corepack pnpm --filter @crossfate/web ipchun:files` 를 돌린다. 내용이 바뀐 것만 다시 만들고 `--all` 이면 모두 만든다.
 * 글꼴은 저장소의 파일만 읽는다. 이미 배포한 파일을 고쳤으면 `IPCHUN_FILES` 의 판 번호도 올린다.
 */
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { chromium, type Page } from "playwright";
import sharp from "sharp";

import { IPCHUN_FILES, PICTURE_SIZE } from "../../lib/ipchun/paths.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { listFiles, MAX_BYTES, type IpchunFile } from "./list.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const FONT_DIR = fileURLToPath(new URL("../../assets/fonts/", import.meta.url));
const MANIFEST = fileURLToPath(new URL("./manifest.json", import.meta.url));

export async function main(argv: readonly string[]): Promise<OpsResult> {
  const all = argv.includes("--all");
  const lines: string[] = [];
  await mkdir(`${PUBLIC_DIR}${IPCHUN_FILES}`, { recursive: true });
  const done = existsSync(MANIFEST) ? (JSON.parse(await readFile(MANIFEST, "utf8")) as Record<string, string>) : {};
  const files = listFiles();
  const stale = files.filter(({ path, hash }) => all || done[path] !== hash || !existsSync(`${PUBLIC_DIR}${path}`));
  if (stale.length === 0) return { exitCode: 0, lines: ["새로 만들 입춘첩이 없다"] };

  const browser = await chromium.launch();
  try {
    for (const file of stale) {
      const bytes = file.form === "svg" ? Buffer.from(file.source) : await draw(await browser.newPage({ viewport: PICTURE_SIZE }), file);
      if (bytes.length > MAX_BYTES[file.form]) throw new Error(`${file.path} 이 ${bytes.length} 바이트로 한도를 넘었다`);
      await writeFile(`${PUBLIC_DIR}${file.path}`, bytes);
      lines.push(`${file.path} ${Math.round(bytes.length / 1024)}KB`);
    }
  } finally {
    await browser.close();
  }
  await writeFile(MANIFEST, `${JSON.stringify(Object.fromEntries(files.map(({ path, hash }) => [path, hash]).sort()), null, 2)}\n`);
  return { exitCode: 0, lines };
}

async function draw(page: Page, { form, path, source }: IpchunFile): Promise<Buffer> {
  await page.setContent(source.replace(/font:([\w.-]+)/g, (_, name: string) => `data:font/woff2;base64,${readFileSync(`${FONT_DIR}${name}`).toString("base64")}`), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const cut = await page.evaluate(() => [...document.querySelectorAll("main, .words")].filter((box) => box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1).map((box) => (box.textContent ?? "").trim().slice(0, 40)));
  if (cut.length > 0) throw new Error(`${path} 에서 칸을 넘친 글: ${cut.join(" / ")}`);
  const bytes = form === "pdf" ? await page.pdf({ preferCSSPageSize: true, printBackground: true }) : await sharp(await page.locator("main").screenshot()).png({ palette: true, quality: 90 }).toBuffer();
  await page.close();
  return bytes;
}

runAsEntry(import.meta.url, main);
