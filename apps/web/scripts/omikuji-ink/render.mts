/**
 * 결과 화면 수묵화 일곱 장을 그리는 개발 스크립트다 (ADR-0044 2.3·6절).
 *
 * 손으로 쓴 `sources/<단계>.svg` 를 `@resvg/resvg-js` 로 1200x600 투명 바탕에 그리고 `sharp` 로 WebP 로 쓴다.
 * 먹 한 색(`#201c1e`)의 농담만 쓴다. 붓 질감(마른 붓 점)은 단계마다 고정 씨앗의 시드 난수(`createSeededRandom`)로 얹어
 * 같은 원본이면 같은 그림이 나온다. 결과 파일은 저장소에 두고 빌드와 CI 는 이 스크립트를 부르지 않는다.
 *
 * `corepack pnpm --filter @crossfate/web omikuji:ink [-- --out <폴더>]` 로 돌린다. 기본 출력은 `public/omikuji/ink/` 이다.
 * node 가 타입만 지우고 돌리므로 상대 import 에 `.ts` 를 붙인다. `random.ts` 가 끌어오는 `@/` 별칭과 확장자 없는 import 는
 * package.json 스크립트가 `--import` 로 거는 `scripts/ops/alias-hook.mjs` 가 푼다.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { OMIKUJI_GRADES } from "../../server/omikuji/grades.ts";
import type { RandomSource } from "../../server/omikuji/random.ts";
import { createSeededRandom } from "../../test-support/seeded-random.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";

export const OMIKUJI_INK_SIZE = { width: 1200, height: 600 } as const;
/** 파일 하나의 크기 상한(바이트)이다. 목표는 120KB 이고 이를 넘으면 쓰지 않는다. */
export const OMIKUJI_INK_MAX_BYTES = 200 * 1024;

const BASE_SEED = 20261119;
const INK = "#201c1e";
const SPECKLES = 70;

const USAGE = "사용: corepack pnpm --filter @crossfate/web omikuji:ink [-- --out <폴더>]";
const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SOURCE_DIR = fileURLToPath(new URL("./sources/", import.meta.url));

/** 0 이상 1 미만 실수를 낸다. */
function unit(random: RandomSource): number {
  return random() / 2 ** 32;
}

/** 마른 붓이 스친 작은 점을 단계 씨앗으로 흩뿌린 `<g>` 다. 소수 한 자리까지만 적어 바이트가 같게 나온다. */
export function speckleLayer(seed: number): string {
  const random = createSeededRandom(seed);
  const dots: string[] = [];
  for (let index = 0; index < SPECKLES; index += 1) {
    const x = (60 + unit(random) * (OMIKUJI_INK_SIZE.width - 120)).toFixed(1);
    const y = (60 + unit(random) * (OMIKUJI_INK_SIZE.height - 120)).toFixed(1);
    const r = (1 + unit(random) * 2.6).toFixed(1);
    const opacity = (0.08 + unit(random) * 0.14).toFixed(2);
    dots.push(`<circle cx="${x}" cy="${y}" r="${r}" opacity="${opacity}"/>`);
  }
  return `<g fill="${INK}">${dots.join("")}</g>`;
}

/** 원본 SVG 의 닫는 태그 앞에 붓 점을 끼운다. */
export function withSpeckles(svg: string, seed: number): string {
  const end = svg.lastIndexOf("</svg>");
  if (end === -1) throw new Error("닫는 svg 태그가 없다");
  return `${svg.slice(0, end)}${speckleLayer(seed)}\n${svg.slice(end)}`;
}

export async function main(argv: string[]): Promise<OpsResult> {
  let out: string;
  try {
    // pnpm 은 `omikuji:ink -- --out <폴더>` 의 `--` 를 그대로 넘긴다.
    const args = argv[0] === "--" ? argv.slice(1) : argv;
    const { values } = parseArgs({ args, options: { out: { type: "string" } }, strict: true });
    out = path.resolve(values.out ?? path.join(WEB_ROOT, "public/omikuji/ink"));
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  // 무거운 의존은 main 안에서만 읽어 시험이 이 파일을 불러도 읽지 않는다.
  const require = createRequire(import.meta.url);
  const { Resvg } = require("@resvg/resvg-js") as typeof import("@resvg/resvg-js");
  const sharp = require("sharp") as typeof import("sharp").default;

  await mkdir(out, { recursive: true });
  const lines: string[] = [];
  for (const [index, grade] of OMIKUJI_GRADES.entries()) {
    const source = await readFile(path.join(SOURCE_DIR, `${grade}.svg`), "utf8");
    const svg = withSpeckles(source, BASE_SEED + index);
    const png = new Resvg(svg, { fitTo: { mode: "width", value: OMIKUJI_INK_SIZE.width } }).render().asPng();
    const bytes = await sharp(png).webp({ quality: 80, alphaQuality: 80, effort: 6 }).toBuffer();
    if (bytes.length > OMIKUJI_INK_MAX_BYTES) {
      return { exitCode: 1, lines: [`${grade}.webp 가 ${bytes.length}바이트로 상한 ${OMIKUJI_INK_MAX_BYTES}바이트를 넘어 쓰지 않았다. 장면을 단순하게 고친다.`] };
    }
    await writeFile(path.join(out, `${grade}.webp`), bytes);
    lines.push(`${grade}.webp ${bytes.length}바이트`);
  }
  lines.push(`일곱 파일을 ${out} 에 썼다.`);
  return { exitCode: 0, lines };
}

runAsEntry(import.meta.url, main);
