/**
 * 화면 글꼴을 「핵심 벌」(화면이 그리는 글자)과 「나머지 벌」(그 밖의 글자)로 나눠 만든다. 배포할 때는 돌지 않는다.
 *
 * `fonts:core -- --server=http://localhost:4810` 화면을 열어 글자 목록부터 다시 만든다.
 * `fonts:core -- --from-lists` 저장소의 글자 목록(`assets/fonts/core/*.txt`)만으로 글꼴을 다시 만든다.
 *
 * 글꼴을 자르는 일은 HarfBuzz 의 `hb-subset` 이 한다(`brew install harfbuzz`). 자세한 것은 `assets/fonts/README.md` 에 있다.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "../ops/ops-cli.ts";
import type { OpsResult } from "../ops/ops-cli.ts";
import { hangulByFrequency, wholeTextChars } from "./corpus.mts";
import { COMMON_FACES, COMMON_TOTAL_MAX, CORE_TOTAL_MAX, FACES } from "./faces.mts";
import type { Face } from "./faces.mts";
import { restFontsSource, unicodeRange } from "./rest-fonts.mts";
import { codePointsOf, toTtf, toWoff2, woff2Table } from "./woff2.mts";

export const FONT_DIR = fileURLToPath(new URL("../../assets/fonts", import.meta.url));
export const CORE_DIR = path.join(FONT_DIR, "core");
export const REST_FONTS_FILE = fileURLToPath(new URL("../../components/newyear/fonts-rest.ts", import.meta.url));

/**
 * 한국어 자료에서 가장 잦은 한글을 이만큼 더 담는다. 누른 뒤에야 나오는 글과 앞으로 열릴 쪽도 나머지 벌을 받지 않게 하려는 것이다.
 * 본문 400 에는 자료의 한글을 모두 담는다. 나머지는 크기 한도 안에서 고른 수다.
 */
const FREQUENT: Record<Face["name"], number> = { "serif-400": 0, "serif-500": 0, "serif-700": 300, "sans-400": Infinity, "sans-500": 500, "sans-700": 350 };

/** 저장소의 글꼴을 만든 `hb-subset` 의 판이다. 판이 다르면 같은 목록에서도 바이트가 달라질 수 있다. */
export const HB_SUBSET_VERSION = "15.2.0";

/** 핵심 벌에 늘 담는 글자다. 별명과 주소에 나온다. */
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));

/**
 * 브라우저가 스스로 켜는 기능과 화면이 켜는 `tabular-nums` 만 남긴다. 작은 대문자 같은 안 쓰는 글자 모양이 빠져 약 60KB 가 준다.
 * 분수 기능은 빗금 U+2044 가 있어야 켜지는데 두 서체에는 그 글자가 없다.
 */
const CORE_FEATURES = ["--layout-features+=tnum", "--layout-features-=frac,numr,dnom"];
const ALL_FEATURES = ["--layout-features=*"];

export function sourceCodePoints(face: Face): number[] {
  return codePointsOf(woff2Table(readFileSync(path.join(FONT_DIR, face.source)), "cmap"));
}

export function readList(face: Face): string[] {
  return [...readFileSync(path.join(CORE_DIR, `${face.name}.txt`), "utf8").replaceAll("\n", "")];
}

/** 글자 목록에 맞는 `components/newyear/fonts-rest.ts` 의 글이다. */
export function restFontsFor(listOf: (face: Face) => readonly string[]): string {
  const ranges = FACES.map((face) => [face.name, unicodeRange(sourceCodePoints(face), new Set(listOf(face).map((char) => char.codePointAt(0)!)))] as const);
  return restFontsSource(Object.fromEntries(ranges) as Record<Face["name"], string>);
}

/** 목록에 있는 글자로 핵심 벌을, 원본의 그 밖의 글자로 나머지 벌을 만든다. */
export function buildFace(face: Face, chars: readonly string[]): { core: Buffer; rest: Buffer } {
  const core = new Set(chars.map((char) => char.codePointAt(0)!));
  const all = sourceCodePoints(face);
  return {
    core: subset(face, all.filter((code) => core.has(code)), CORE_FEATURES),
    rest: subset(face, all.filter((code) => !core.has(code)), ALL_FEATURES),
  };
}

function subset(face: Face, codes: readonly number[], features: readonly string[]): Buffer {
  const dir = mkdtempSync(path.join(tmpdir(), "fonts-core-"));
  try {
    const list = path.join(dir, "unicodes.txt");
    const out = path.join(dir, "out.ttf");
    writeFileSync(list, codes.map((code) => `U+${code.toString(16)}`).join("\n"));
    const source = path.join(dir, "source.ttf");
    writeFileSync(source, toTtf(readFileSync(path.join(FONT_DIR, face.source))));
    execFileSync("hb-subset", [
      source,
      `--unicodes-file=${list}`,
      ...features,
      ...(face.variations === undefined ? [] : [`--variations=${face.variations}`]),
      "-o",
      out,
    ]);
    return toWoff2(readFileSync(out));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** 서버를 돌아 모은 글자에 자료의 글자를 더해 목록을 쓴다. 글꼴에 없는 글자는 뺀다. */
async function writeLists(server: string, log: (line: string) => void): Promise<void> {
  // 화면을 열 때만 브라우저를 부른다. 목록에서 만들 때는 필요 없다.
  const { crawl } = await import("./crawl.mts");
  const used = await crawl(server, log);
  const frequent = hangulByFrequency();
  for (const face of FACES) {
    const inFont = new Set(sourceCodePoints(face).map((code) => String.fromCodePoint(code)));
    const drawn = [...(used[face.name] ?? [])];
    const chars = [...new Set([...ASCII, ...drawn, ...wholeTextChars(face.name), ...frequent.slice(0, FREQUENT[face.name])])]
      .filter((char) => inFont.has(char))
      .sort((a, b) => a.codePointAt(0)! - b.codePointAt(0)!);
    log(`${face.name}: 화면이 그린 글자 ${drawn.length}, 목록 ${chars.length}, 글꼴에 없는 글자 ${drawn.filter((char) => !inFont.has(char)).join("")}`);
    writeFileSync(path.join(CORE_DIR, `${face.name}.txt`), `${chars.join("")}\n`);
  }
}

export async function main(argv: readonly string[]): Promise<OpsResult> {
  const { values } = parseArgs({ args: argv.filter((arg) => arg !== "--"), options: { server: { type: "string" }, "from-lists": { type: "boolean" } } });
  if ((values.server === undefined) === (values["from-lists"] !== true)) {
    return { exitCode: 1, lines: ["--server=<주소> 와 --from-lists 가운데 하나를 준다."] };
  }
  const lines: string[] = [];
  if (values.server !== undefined) await writeLists(values.server, (line) => lines.push(line));

  writeFileSync(REST_FONTS_FILE, restFontsFor(readList));
  const sizes = new Map<Face["name"], number>();
  for (const face of FACES) {
    const { core, rest } = buildFace(face, readList(face));
    writeFileSync(path.join(CORE_DIR, `${face.name}-core.woff2`), core);
    writeFileSync(path.join(CORE_DIR, `${face.name}-rest.woff2`), rest);
    sizes.set(face.name, core.length);
    lines.push(`${face.name}: 핵심 ${kb(core.length)}, 나머지 ${kb(rest.length)}`);
  }
  const total = [...sizes.values()].reduce((a, b) => a + b, 0);
  const common = COMMON_FACES.reduce((sum, name) => sum + sizes.get(name)!, 0);
  lines.push(`핵심 여섯 벌 ${kb(total)} (한도 ${kb(CORE_TOTAL_MAX)}), 보통 쪽 네 벌 ${kb(common)} (한도 ${kb(COMMON_TOTAL_MAX)})`);
  return { exitCode: total < CORE_TOTAL_MAX && common < COMMON_TOTAL_MAX ? 0 : 1, lines };
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)}KB`;

runAsEntry(import.meta.url, main);
