// @vitest-environment node
/** 저장소에 둔 궁합표가 지금 글과 표로 만든 것인지 본다. 어긋나면 `zodiac-match:tables` 를 다시 돌린다. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { expect, it } from "vitest";

import { FILE_MAX_BYTES, listTableFiles } from "../list.mts";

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
