/**
 * 달력 쪽이 주는 파일(PDF, PNG, ICS)을 `public/calendar/2027/` 에 만든다. 배포할 때는 돌지 않는다.
 *
 * 글이나 날짜를 고친 뒤 `corepack pnpm --filter @crossfate/web calendar:files` 를 돌린다. 내용이 바뀐 것만 다시 만든다.
 * `--all` 을 붙이면 모두 다시 만든다. 글꼴은 만들 때만 Google Fonts 에서 받는다(모두 SIL OFL 1.1).
 * 옛 파일이 남으면 `__tests__/calendar-files.test.ts` 가 알려 준다.
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import sharp from "sharp";

import type { AppLocale } from "../../i18n/config.ts";
import type { CalendarSheet } from "../../lib/calendar/paths.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { FILE_MAX_BYTES, listFeedFiles, listSheetFiles } from "./list.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../public", import.meta.url));
const MANIFEST = fileURLToPath(new URL("./manifest.json", import.meta.url));

export async function main(argv: readonly string[]): Promise<OpsResult> {
  const all = argv.includes("--all");
  const only = argv.find((arg) => arg.startsWith("--locale="))?.slice("--locale=".length);
  const lines: string[] = [];
  await mkdir(`${PUBLIC_DIR}/calendar/2027`, { recursive: true });

  for (const { path, text } of listFeedFiles()) await writeFile(`${PUBLIC_DIR}${path}`, text);

  const done = JSON.parse(await readFile(MANIFEST, "utf8")) as Record<string, string>;
  const stale = listSheetFiles().filter(
    ({ locale, pdf, png, hash }) =>
      (only === undefined || locale === only) && (all || done[pdf] !== hash || ![pdf, png].every((path) => path === null || existsSync(`${PUBLIC_DIR}${path}`))),
  );
  if (stale.length > 0) {
    const browser = await chromium.launch();
    try {
      for (const { pdf, png, html, hash, sheet } of stale) {
        const page = await browser.newPage({ deviceScaleFactor: 2 });
        await page.setContent(html, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        const cut = await overflowing(page);
        if (cut.length > 0) throw new Error(`${pdf} 에서 칸을 넘친 글: ${cut.join(" / ")}`);
        const bytes = await page.pdf({ preferCSSPageSize: true, printBackground: true });
        await save(pdf, bytes, lines);
        if (png !== null) {
          await page.setViewportSize({ width: 794, height: 1123 });
          const shot = await page.locator("main").first().screenshot();
          await save(png, await sharp(shot).png({ palette: true, quality: 90 }).toBuffer(), lines);
        }
        done[pdf] = hash;
        await page.close();
        lines.push(`${sheet satisfies CalendarSheet} ${pdf}`);
      }
    } finally {
      await browser.close();
    }
    await writeFile(MANIFEST, `${JSON.stringify(Object.fromEntries(Object.entries(done).sort()), null, 2)}\n`);
  }
  return { exitCode: 0, lines: [...lines, `인쇄본 ${stale.length}개, 휴대폰 달력 파일 ${listFeedFiles().length}개`] };
}

async function save(path: string, bytes: Uint8Array, lines: string[]): Promise<void> {
  if (bytes.length > FILE_MAX_BYTES) throw new Error(`${path} 이 ${bytes.length} 바이트로 한도를 넘었다`);
  await writeFile(`${PUBLIC_DIR}${path}`, bytes);
  lines.push(`${path} ${Math.round(bytes.length / 1024)}KB`);
}

/** 칸 밖으로 잘려 나간 글을 찾는다. 있으면 파일을 만들지 않는다. */
function overflowing(page: import("playwright").Page): Promise<string[]> {
  return page.evaluate(() => {
    const boxes = [...document.querySelectorAll("main, section, .month td, .top, footer")].filter(
      (box) => box.scrollWidth > box.clientWidth + 1 || (!box.matches(".top") && box.scrollHeight > box.clientHeight + 1),
    );
    // 연간 한 장에서는 작은 음력 숫자가 제 칸 아래로 내려가 다음 줄 날짜와 겹치지 않는지 본다.
    const low = [...document.querySelectorAll(".year td small")].filter(
      (small) => small.getBoundingClientRect().bottom > (small.closest("td")?.getBoundingClientRect().bottom ?? 0) + 0.5,
    );
    return [...boxes, ...low].map((box) => `${box.tagName} ${(box.textContent ?? "").trim().slice(0, 40)}`);
  });
}

export type { AppLocale };

runAsEntry(import.meta.url, main);
