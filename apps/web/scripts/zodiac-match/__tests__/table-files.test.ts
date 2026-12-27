// @vitest-environment node
/** 저장소에 둔 궁합표가 지금 글과 표로 만든 것인지 본다. 어긋나면 `zodiac-match:tables` 를 다시 돌린다. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, it } from "vitest";

import { fontCodes } from "@/server/newyear/font-codes";

import { FILE_MAX_BYTES, listTableFiles } from "../list.mts";
import { TABLE_FONT_FILES } from "../print-html.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));
const files = await listTableFiles();

it("파일이 빠짐없이 있고 남는 파일이 없고 1MB 를 넘지 않는다", () => {
  const wanted = files.flatMap(({ pdf, png }) => [pdf, png]);
  expect(readdirSync(`${PUBLIC_DIR}/zodiac-match`).map((name) => `/zodiac-match/${name}`).sort()).toEqual([...wanted].sort());
  for (const path of wanted) expect(statSync(`${PUBLIC_DIR}${path}`).size, path).toBeLessThan(FILE_MAX_BYTES);
});

it("지금 글과 표로 뽑은 것이다", () => {
  const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8")) as Record<string, string>;
  expect(manifest).toEqual(Object.fromEntries(files.map(({ pdf, hash }) => [pdf, hash])));
});

it("저장소 글꼴로 그리는 표에 글꼴에 없는 글자가 없다", () => {
  for (const { locale, html } of files) {
    const file = TABLE_FONT_FILES[locale];
    if (file === undefined) continue;
    const codes = fontCodes(new Uint8Array(readFileSync(`${PUBLIC_DIR}/../${file}`)).buffer);
    const text = html.slice(html.indexOf("<body>")).replace(/<[^>]+>/g, "").replace(/\s/g, "");
    expect(text.length, locale).toBeGreaterThan(100);
    expect([...new Set(text)].filter((char) => !codes.has(char.codePointAt(0) ?? 0)), locale).toEqual([]);
  }
});
