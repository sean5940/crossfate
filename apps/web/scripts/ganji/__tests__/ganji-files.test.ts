// @vitest-environment node
/** 저장소에 둔 육십갑자 한 장이 지금 글로 만든 것인지 본다. 어긋나면 `ganji:files` 를 다시 돌린다. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { sixtyGanji } from "@crossfate/engines/birth-year";
import sharp from "sharp";
import { expect, it, vi } from "vitest";

import { GANJI_POSTER_PDF, GANJI_POSTER_PNG, GANJI_POSTER_SIZE } from "@/lib/ganji/paths";

import { FILE_MAX_BYTES, listPosters } from "../list.mts";

vi.mock("server-only", () => ({}));

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));
const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8")) as Record<string, string>;
const posters = listPosters();

it("파일이 빠짐없이 있고 남는 파일이 없고 지금 글로 그린 것이다", () => {
  expect(readdirSync(`${PUBLIC_DIR}/ganji`).map((name) => `/ganji/${name}`).sort()).toEqual(posters.map(({ path }) => path).sort());
  expect(manifest).toEqual(Object.fromEntries(posters.map(({ path, hash }) => [path, hash])));
  for (const { path } of posters) expect(statSync(`${PUBLIC_DIR}${path}`).size, path).toBeLessThan(FILE_MAX_BYTES);
});

it("그림은 1080×1350 이고 인쇄용은 A4 한 장이다", async () => {
  const { width, height } = await sharp(`${PUBLIC_DIR}${GANJI_POSTER_PNG}`).metadata();
  expect({ width, height }).toEqual(GANJI_POSTER_SIZE);
  const pdf = readFileSync(`${PUBLIC_DIR}${GANJI_POSTER_PDF}`, "latin1");
  expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(1);
  const [, w = "", h = ""] = /\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)/.exec(pdf) ?? [];
  expect(Math.abs(Number(w) - 595)).toBeLessThan(2);
  expect(Math.abs(Number(h) - 842)).toBeLessThan(2);
});

it("예순 칸의 번호, 이름, 해 둘이 엔진과 같고 끝자리 두 줄과 우리 주소가 있다", () => {
  const expected = sixtyGanji(1924).map(({ order, ganji, years }) => [ganji.label, String(order), ...years.map(String)]);
  for (const { html, path } of posters) {
    const cells = [...html.matchAll(/<li><strong>([^<]+)<\/strong><b>(\d+)<\/b><i[^>]*>[^<]{2}<\/i><small>(\d+)<br>(\d+)<\/small><\/li>/g)].map((match) => match.slice(1));
    expect(cells, path).toEqual(expected);
    const lines = html.replaceAll(/<\/?span>/g, "");
    expect(lines).toContain("4갑 5을 6병 7정 8무 9기 0경 1신 2임 3계");
    expect(lines).toContain("4자 5축 6인 7묘 8진 9사 10오 11미 0신 1유 2술 3해");
    expect(html).toContain("crossfate.app/ganji");
    expect(html).not.toMatch(/올해|내년/);
  }
});
