// @vitest-environment node
/** 저장소에 둔 띠 순서표가 지금 글로 만든 것인지 본다. 어긋나면 `zodiac:files` 를 다시 돌린다. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import sharp from "sharp";
import { expect, it } from "vitest";

import { zodiacCopy } from "@/content/zodiac";
import { ZODIAC_LOCALES } from "@/i18n/zodiac-locales";
import { POSTER_SIZE, posterPngPath } from "@/lib/zodiac/paths";
import { fontCodes } from "@/server/newyear/font-codes";

import { FILE_MAX_BYTES, listPosters } from "../list.mts";
import { posterFaces } from "../poster-html.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));
const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8")) as Record<string, string>;
const posters = listPosters();

it("파일이 빠짐없이 있고 남는 파일이 없다", () => {
  expect(readdirSync(`${PUBLIC_DIR}/zodiac`).map((name) => `/zodiac/${name}`).sort()).toEqual(posters.map(({ path }) => path).sort());
});

it("지금 글로 그린 것이다", () => {
  expect(manifest).toEqual(Object.fromEntries(posters.map(({ path, hash }) => [path, hash])));
});

it("저장소 글꼴로 그리는 순서표에 글꼴에 없는 글자가 없다", () => {
  for (const locale of ZODIAC_LOCALES) {
    const faces = posterFaces(locale);
    if (faces.length === 0) continue;
    const codes = faces.map(({ file }) => fontCodes(new Uint8Array(readFileSync(`${PUBLIC_DIR}/../${file}`)).buffer));
    const html = posters.find(({ path }) => path === posterPngPath(locale))?.html ?? "";
    const text = html.slice(html.indexOf("<body>")).replace(/<[^>]+>/g, "").replace(/\s/g, "");
    expect(text.length, locale).toBeGreaterThan(100);
    expect([...new Set(text)].filter((char) => !codes.some((has) => has.has(char.codePointAt(0) ?? 0))), locale).toEqual([]);
  }
});

it("파일 하나가 1.5MB 를 넘지 않는다", () => {
  for (const { path } of posters) expect(statSync(`${PUBLIC_DIR}${path}`).size, path).toBeLessThan(FILE_MAX_BYTES);
});

it.each(ZODIAC_LOCALES)("%s 그림은 1080×1350 이고 열두 이름과 우리 주소가 차례로 있다", async (locale) => {
  const { width, height } = await sharp(`${PUBLIC_DIR}${posterPngPath(locale)}`).metadata();
  expect({ width, height }).toEqual(POSTER_SIZE);
  for (const { html } of posters.filter(({ path }) => path.includes(`-${locale}.`))) {
    expect([...html.matchAll(/<strong>([^<]+)<\/strong>/g)].map(([, name]) => name)).toEqual(zodiacCopy(locale).signs.map(({ name }) => name));
    expect(html).toContain(`crossfate.app${locale === "ko" ? "" : `/${locale}`}/zodiac`);
  }
});
