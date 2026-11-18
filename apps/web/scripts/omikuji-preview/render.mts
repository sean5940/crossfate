/**
 * 공유 미리보기 PNG 를 미리 그리는 개발 스크립트다 (ADR-0041 2.4·6절).
 *
 * `previewSpecs` 는 문구 풀의 모든 글(retired 포함)과 재 상태 한 장의 그림 입력을 낸다. `previewInputHash` 는 그 입력의
 * sha256 이고 `manifest.json` 에 파일 이름별로 적힌다. 문구를 고치면 해시가 바뀌어 일치 시험이 다시 그리라고 막는다.
 *
 * `corepack pnpm --filter @crossfate/web omikuji:previews [-- --out <폴더>]` 로 돌린다. 기본 출력은 `public/omikuji/og/<판>/` 이다.
 * node 가 타입만 지우고 돌리므로 상대 import 에 `.ts` 를 붙인다. `paths.ts` 가 끌어오는 `@/` 별칭은 package.json 스크립트가
 * `--import` 로 거는 `scripts/ops/alias-hook.mjs` 가 푼다. `satori`·`@resvg/resvg-js` 는 `main` 안에서만 가져와 시험이
 * 이 파일을 불러도 무거운 의존을 읽지 않는다. 글꼴은 개발 의존 `@fontsource/*` 의 woff 를 읽는다(`fonts/README.md`).
 */

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import type { ReactNode } from "react";

import { OMIKUJI_SHARED_COPY_KO } from "../../components/omikuji/copy.ts";
import { OMIKUJI_VERSES_KO } from "../../content/omikuji/verses.ko.ts";
import type { OmikujiVerse } from "../../content/omikuji/verses.ko.ts";
import { OMIKUJI_GRADE_NAMES_KO, OMIKUJI_GRADES } from "../../server/omikuji/grades.ts";
import type { OmikujiGrade } from "../../server/omikuji/grades.ts";
import { OMIKUJI_PREVIEW_SIZE, OMIKUJI_PREVIEW_VERSION } from "../../server/omikuji/paths.ts";
import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";

export interface PreviewSpec {
  file: string;
  gradeName: string | null;
  sijo: readonly [string, string, string] | null;
  inkFile: string | null;
  footer: "교차운세 crossfate.app";
  version: string;
}

/**
 * 글마다 `<grade>-<no>.png` 한 장과 재 상태 `burned.png` 한 장이다. `inkFile` 은 그 단계 수묵화 원본 파일 이름이다.
 * 재 상태는 단계·시조·수묵화가 없어 세 칸이 null 이다.
 */
export function previewSpecs(pool: Readonly<Record<OmikujiGrade, readonly OmikujiVerse[]>> = OMIKUJI_VERSES_KO): PreviewSpec[] {
  const footer = OMIKUJI_SHARED_COPY_KO.previewFooter;
  const specs: PreviewSpec[] = OMIKUJI_GRADES.flatMap((grade) =>
    pool[grade].map((verse) => ({
      file: `${grade}-${verse.no}.png`,
      gradeName: OMIKUJI_GRADE_NAMES_KO[grade],
      sijo: [verse.chojang, verse.jungjang, verse.jongjang] as const,
      inkFile: `${grade}.png`,
      footer,
      version: OMIKUJI_PREVIEW_VERSION,
    })),
  );
  specs.push({ file: "burned.png", gradeName: null, sijo: null, inkFile: null, footer, version: OMIKUJI_PREVIEW_VERSION });
  return specs;
}

/** `JSON.stringify(spec)` 의 sha256 hex */
export function previewInputHash(spec: PreviewSpec): string {
  return createHash("sha256").update(JSON.stringify(spec)).digest("hex");
}

const USAGE = "사용: corepack pnpm --filter @crossfate/web omikuji:previews [-- --out <폴더>]";
const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const INK_DIR = fileURLToPath(new URL("./ink/", import.meta.url));

// DESIGN.md 역할 값만 쓴다.
const TEXT = "#2e2530";
const MUTED = "#6e6169";
const LINE = "#ece2da";
const GOLD = "#b4475f";
const BRUSH = "Nanum Brush Script";
const SANS = "Gowun Dodum";

interface Box {
  type: string;
  props: Record<string, unknown>;
}

function box(style: Record<string, string | number>, children?: Box | string | (Box | string)[]): Box {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

/** 왼쪽 수묵화 칸이다. 원본이 없으면 빈 화선지로 둔다. */
function inkArea(ink: string | null): Box {
  const size = { width: 260, height: 300 };
  if (ink === null) return box(size);
  return box(size, { type: "img", props: { src: ink, width: size.width, height: size.height, style: { objectFit: "contain" } } });
}

/** 흰 화선지 한 장이다. 판 크기에 테두리·여백을 더하지 않으려고 안쪽 칸을 절대 위치로 놓는다. */
function paper(left: Box, right: Box[], footer: string): Box {
  return box(
    {
      position: "relative",
      width: OMIKUJI_PREVIEW_SIZE.width,
      height: OMIKUJI_PREVIEW_SIZE.height,
      backgroundColor: "#ffffff",
      fontFamily: SANS,
      color: TEXT,
    },
    [
      box({ position: "absolute", top: 12, left: 12, right: 12, bottom: 12, border: `1px solid ${LINE}` }),
      box({ position: "absolute", top: 40, left: 40, right: 40, bottom: 52, alignItems: "center" }, [
        left,
        box({ flex: 1, flexDirection: "column", justifyContent: "center", paddingLeft: 36 }, right),
      ]),
      box({ position: "absolute", right: 40, bottom: 26, fontSize: 15, color: MUTED }, footer),
    ],
  );
}

function verseTree(spec: PreviewSpec, ink: string | null): Box {
  const [chojang, jungjang, jongjang] = spec.sijo ?? ["", "", ""];
  return paper(
    inkArea(ink),
    [
      box({ fontSize: 28, marginBottom: 18 }, spec.gradeName ?? ""),
      box({ flexDirection: "column", fontFamily: BRUSH, fontSize: 31, lineHeight: 1.4 }, [
        box({}, chojang),
        box({}, jungjang),
        box({}, jongjang),
      ]),
      box({ justifyContent: "flex-end", marginTop: 14 }, [
        box(
          {
            width: 42,
            height: 42,
            alignItems: "center",
            justifyContent: "center",
            border: `2px solid ${GOLD}`,
            color: GOLD,
            fontSize: 15,
          },
          "교차",
        ),
      ]),
    ],
    spec.footer,
  );
}

function burnedTree(spec: PreviewSpec): Box {
  return paper(inkArea(null), [box({ fontFamily: BRUSH, fontSize: 46 }, OMIKUJI_SHARED_COPY_KO.burnedTitle)], spec.footer);
}

async function loadFonts(): Promise<{ name: string; data: Buffer; weight: 400; style: "normal" }[]> {
  const { resolve: resolvePackageFile } = createRequire(import.meta.url);
  const files: [string, string][] = [
    [BRUSH, "@fontsource/nanum-brush-script/files/nanum-brush-script-korean-400-normal.woff"],
    [BRUSH, "@fontsource/nanum-brush-script/files/nanum-brush-script-latin-400-normal.woff"],
    [SANS, "@fontsource/gowun-dodum/files/gowun-dodum-korean-400-normal.woff"],
    [SANS, "@fontsource/gowun-dodum/files/gowun-dodum-latin-400-normal.woff"],
  ];
  return Promise.all(
    files.map(async ([name, id]) => ({ name, data: await readFile(resolvePackageFile(id)), weight: 400 as const, style: "normal" as const })),
  );
}

async function inkDataUrl(inkFile: string): Promise<string | null> {
  const file = path.join(INK_DIR, inkFile);
  if (!existsSync(file)) return null;
  return `data:image/png;base64,${(await readFile(file)).toString("base64")}`;
}

export async function main(argv: string[]): Promise<OpsResult> {
  let out: string;
  try {
    // pnpm 은 `omikuji:previews -- --out <폴더>` 의 `--` 를 그대로 넘긴다.
    const args = argv[0] === "--" ? argv.slice(1) : argv;
    const { values } = parseArgs({ args, options: { out: { type: "string" } }, strict: true });
    out = path.resolve(values.out ?? path.join(WEB_ROOT, "public/omikuji/og", OMIKUJI_PREVIEW_VERSION));
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  const [{ default: satori }, { Resvg }] = await Promise.all([import("satori"), import("@resvg/resvg-js")]);
  const fonts = await loadFonts();
  await mkdir(out, { recursive: true });

  const specs = previewSpecs();
  const missingInk = new Set<string>();
  const manifest: [string, string][] = [];
  for (const spec of specs) {
    let tree: Box;
    if (spec.inkFile === null) tree = burnedTree(spec);
    else {
      const ink = await inkDataUrl(spec.inkFile);
      if (ink === null) missingInk.add(spec.inkFile);
      tree = verseTree(spec, ink);
    }
    const svg = await satori(tree as unknown as ReactNode, { ...OMIKUJI_PREVIEW_SIZE, fonts });
    await writeFile(path.join(out, spec.file), new Resvg(svg).render().asPng());
    manifest.push([spec.file, previewInputHash(spec)]);
  }
  manifest.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  await writeFile(path.join(out, "manifest.json"), `${JSON.stringify(Object.fromEntries(manifest), null, 2)}\n`);

  const lines = [`PNG ${specs.length}장과 manifest.json 을 ${out} 에 썼다.`];
  if (missingInk.size > 0) {
    lines.push(`수묵화 없이 그림: ${[...missingInk].sort().join(", ")} 원본이 ${INK_DIR} 에 없어 빈 화선지로 그렸다.`);
  }
  return { exitCode: 0, lines };
}

runAsEntry(import.meta.url, main);
