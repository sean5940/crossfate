// @vitest-environment node
/** 저장소에 둔 입춘첩 파일이 지금 글과 글씨로 만든 것인지 본다. 어긋나면 `ipchun:files` 를 다시 돌린다. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import sharp from "sharp";
import { expect, it } from "vitest";

import { IPCHUN_FILES, PICTURE_SIZE } from "@/lib/ipchun/paths";

import { listFiles, MAX_BYTES } from "../list.mts";

const PUBLIC_DIR = fileURLToPath(new URL("../../../public", import.meta.url));
const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8")) as Record<string, string>;
const files = listFiles();

it("파일이 빠짐없이 있고 남는 파일이 없다", () => {
  expect(readdirSync(`${PUBLIC_DIR}${IPCHUN_FILES}`).map((name) => `${IPCHUN_FILES}/${name}`).sort()).toEqual(files.map(({ path }) => path).sort());
});

it("지금 글로 그린 것이고 한도를 넘지 않는다", () => {
  expect(manifest).toEqual(Object.fromEntries(files.map(({ path, hash }) => [path, hash])));
  for (const { path, form } of files) expect(statSync(`${PUBLIC_DIR}${path}`).size, path).toBeLessThanOrEqual(MAX_BYTES[form]);
});

it("저장하는 그림은 1080×1350 이고 날짜와 주소가 있다", async () => {
  for (const { path, source } of files.filter(({ form }) => form === "png")) {
    const { width, height } = await sharp(`${PUBLIC_DIR}${path}`).metadata();
    expect({ width, height }).toEqual(PICTURE_SIZE);
    expect(source).toContain("2027년 입춘은 2월 4일 목요일 오전 10시 46분");
    expect(source).toContain("crossfate.app/jeolgi/ipchun");
  }
});

it("인쇄 파일은 A4 한 장이다", () => {
  for (const { path, source } of files.filter(({ form }) => form === "pdf")) {
    expect(source).toContain("size: 210mm 297mm");
    expect(readFileSync(`${PUBLIC_DIR}${path}`, "latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  }
});
