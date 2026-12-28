/**
 * 공유 이미지가 자기 주소에서 받아 쓰는 글꼴(`public/og-fonts/`)을 만드는 개발 스크립트다. 공유 이미지 글이나 담을 글자를 바꿨을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web og:fonts` (HarfBuzz 의 `hb-subset` 과 `unzip` 이 있어야 한다)
 *
 * 원본 글꼴을 통째로 받아 이 기기에서 자른다. 별명은 어디에도 보내지 않는다.
 * 일본어 글꼴은 별명에도 쓰므로 일본에서 이름에 쓸 수 있는 한자(상용한자와 인명용 한자, Unicode Unihan)를 모두 담는다.
 * 번체 글꼴은 정해진 글의 글자만 담는다. 번체 판을 열 때 별명의 한자까지 넣으려면 여기 `TC` 의 글자를 늘린다.
 *
 * 태국어 글꼴에는 부호를 제자리에 놓은 글리프를 더한다(`thai-marks.ts`, `hb-shape` 가 있어야 한다).
 * 이 단계만 돌릴 때는 `og:fonts --thai-marks` 다. 아무것도 받지 않고 지금 있는 글꼴을 고친다.
 */
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { NewyearLocale } from "../../i18n/newyear-locales.ts";
import { toTtf } from "../fonts/woff2.mts";
import { fallbackTexts, newyearOgTexts, sheetTexts } from "./texts.ts";
import { placeThaiMarks, tableFile } from "./thai-marks.ts";

const WEB_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT_DIR = path.join(WEB_ROOT, "public", "og-fonts");
const THAI = "noto-sans-thai-700.ttf";
const UNIHAN = "https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip";

const ASCII = "20-7E,A0";
/** 라틴 확장과 베트남어, 문장 부호, 별명에 흔한 별·하트·화살표, 가나와 전각 부호다. */
const JP_RANGES = `${ASCII},A1-17F,1A0,1A1,1AF,1B0,1EA0-1EF9,2010-2027,2030,2032,2033,203B,2190-2193,25A0-25FF,2600-266F,3000-3015,3041-3096,3099-30FF,FF01-FF5E`;
const THAI_RANGES = `${ASCII},B7,E01-E3A,E3F-E5B,2010-2027`;

const work = await mkdtemp(path.join(tmpdir(), "og-fonts-"));

async function download(url: string, name: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} 응답이 ${response.status} 다`);
  const file = path.join(work, name);
  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  return file;
}

/** 굵기 700 원본 전체다. 브라우저 이름을 대지 않으면 satori 가 읽는 ttf 주소를 준다. */
async function googleFont(family: string): Promise<string> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@700`)).text();
  const source = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(css)?.[1];
  if (source === undefined) throw new Error(`${family} 글꼴 주소를 찾지 못했다`);
  return download(source, `${family.replaceAll(" ", "-")}.ttf`);
}

/** 일본에서 이름에 쓸 수 있는 한자의 번호다. 글꼴 표가 두 바이트 번호만 담아 그 밖의 한자는 뺀다. */
async function japaneseNameKanji(): Promise<string> {
  const zip = await download(UNIHAN, "Unihan.zip");
  const text = execFileSync("unzip", ["-p", zip, "Unihan_OtherMappings.txt"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return [...new Set([...text.matchAll(/^U\+([0-9A-F]{4})\t(?:kJoyoKanji|kJinmeiyoKanji)\t/gm)].map(([, code]) => code))].join(",");
}

async function textsOf(locale: NewyearLocale): Promise<string> {
  const newyear = await newyearOgTexts(locale);
  const chars = new Set([...sheetTexts(locale), ...newyear.title, ...newyear.body, ...fallbackTexts(locale)].join("").normalize("NFC"));
  return [...chars].map((char) => (char.codePointAt(0) ?? 0).toString(16)).join(",");
}

async function subset(source: string, name: string, unicodes: string, options: readonly string[] = []): Promise<void> {
  const out = path.join(OUT_DIR, name);
  execFileSync("hb-subset", ["--face-loader=ft", "--no-hinting", ...options, `--unicodes=${unicodes}`, `--output-file=${out}`, source]);
  console.log(`${name}: ${(await stat(out)).size}바이트`);
}

/** 태국어 글꼴에 부호 글리프를 더하고 글자를 바꾸는 표를 쓴다. 이미 더한 글꼴에 다시 돌려도 같은 파일이 나온다. */
async function addThaiMarks(): Promise<void> {
  const file = path.join(OUT_DIR, THAI);
  const { font, table } = placeThaiMarks(await readFile(file));
  await writeFile(file, font);
  await writeFile(path.join(WEB_ROOT, "server", "newyear", "thai-og-marks.json"), tableFile(table));
  console.log(`${THAI}: 부호를 더해 ${font.length}바이트`);
}

/** 합자와 자간 표를 뺀다. 그림에 쓰지 않는데 크기만 는다. */
const NO_LAYOUT = ["--layout-features="];

if (!process.argv.includes("--thai-marks")) {
  const gothic = path.join(work, "gothic-a1-700.ttf");
  await writeFile(gothic, toTtf(await readFile(path.join(WEB_ROOT, "assets/fonts/gothic-a1-700.woff2"))));
  await subset(gothic, "gothic-a1-700.ttf", "*");
  await subset(await googleFont("Noto Sans JP"), "noto-sans-jp-700.ttf", [JP_RANGES, await japaneseNameKanji(), await textsOf("ja")].join(","), NO_LAYOUT);
  await subset(await googleFont("Noto Sans TC"), "noto-sans-tc-700.ttf", [ASCII, await textsOf("zh-hant")].join(","), NO_LAYOUT);
  await subset(await googleFont("Noto Sans Thai"), THAI, [THAI_RANGES, await textsOf("th")].join(","));
}
await addThaiMarks();
await rm(work, { recursive: true });
