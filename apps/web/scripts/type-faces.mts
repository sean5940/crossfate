/**
 * 유형 그림의 가운데 84% 를 잘라 작은 정사각형 그림(`public/type-faces`)을 만드는 개발 스크립트다. 원본은 읽기만 한다.
 * 이만큼 자르면 다섯 장에 있는 크림색 테두리가 빠진다.
 *
 * `corepack pnpm --filter @crossfate/web type-faces` 로 돌린다. `--check` 를 붙이면 쓰지 않고 장수와 크기만 본다.
 * 그림을 바꿀 때는 `lib/design/type-face.ts` 의 폴더를 v2 로 올린 뒤 돌린다.
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { TYPE_FACE_DIR, TYPE_FACE_SIZE } from "../lib/design/type-face.ts";
import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";

const SOURCE_DIR = fileURLToPath(new URL("../public/types/", import.meta.url));
const FACE_DIR = fileURLToPath(new URL(`../public${TYPE_FACE_DIR}/`, import.meta.url));

const CROP = 0.84;
const COUNT = 32;
const MAX_BYTES = 20 * 1024;
const TOTAL_MAX_BYTES = 500 * 1024;

const webpNames = async (dir: string): Promise<string[]> => (await readdir(dir)).filter((name) => name.endsWith(".webp")).sort();
const kb = (bytes: number): string => `${(bytes / 1024).toFixed(1)}KB`;

async function faceOf(source: string): Promise<Buffer> {
  const { width, height } = await sharp(source).metadata();
  const side = Math.round(Math.min(width, height) * CROP);
  return sharp(source)
    .extract({ left: Math.round((width - side) / 2), top: Math.round((height - side) / 2), width: side, height: side })
    .resize(TYPE_FACE_SIZE, TYPE_FACE_SIZE)
    .webp({ quality: 72 })
    .toBuffer();
}

async function check(names: readonly string[]): Promise<OpsResult> {
  const faces = await webpNames(FACE_DIR);
  const wrong: string[] = [];
  if (names.length !== COUNT || faces.join() !== names.join()) wrong.push(`원본 ${names.length}장과 작은 그림 ${faces.length}장의 이름이 맞지 않는다.`);
  let total = 0;
  let largest = { name: "", bytes: 0 };
  for (const name of faces) {
    const file = await readFile(path.join(FACE_DIR, name));
    const { width, height } = await sharp(file).metadata();
    if (width !== TYPE_FACE_SIZE || height !== TYPE_FACE_SIZE) wrong.push(`${name} 이 ${width}x${height} 다.`);
    if (file.length > MAX_BYTES) wrong.push(`${name} 이 ${kb(file.length)} 로 한도를 넘었다.`);
    total += file.length;
    if (file.length > largest.bytes) largest = { name, bytes: file.length };
  }
  if (total > TOTAL_MAX_BYTES) wrong.push(`합이 ${kb(total)} 로 한도를 넘었다.`);
  return { exitCode: wrong.length > 0 ? 1 : 0, lines: [...wrong, `작은 유형 그림 ${faces.length}장, 합 ${kb(total)}, 가장 큰 것 ${largest.name} ${kb(largest.bytes)}`] };
}

export async function main(args: readonly string[] = process.argv.slice(2)): Promise<OpsResult> {
  const names = await webpNames(SOURCE_DIR);
  if (!args.includes("--check")) {
    await mkdir(FACE_DIR, { recursive: true });
    for (const name of names) await writeFile(path.join(FACE_DIR, name), await faceOf(path.join(SOURCE_DIR, name)));
  }
  return check(names);
}

runAsEntry(import.meta.url, main);
