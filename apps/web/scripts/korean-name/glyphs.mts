/**
 * 이름 카드에 쓰는 글자의 글꼴과 윤곽선을 만드는 개발 스크립트다. 이름을 더하거나 뺐을 때만 돌린다.
 *
 * `corepack pnpm --filter @crossfate/web names:glyphs`
 *
 * 화면의 이름표와 표는 `assets/fonts/*-names.ttf` 를 쓰고 카드는 `content/korean-name/glyphs.json` 의 윤곽선을 쓴다.
 * 카드는 자개를 글자 모양으로 오리고 도장을 새겨야 해서 윤곽선이 있어야 하고, 그래야 저장한 그림과 화면이 같다.
 * 글꼴은 Google Fonts 의 Hahmlet 과 Noto Serif KR 굵기 700 이다(SIL OFL 1.1).
 */
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { KOREAN_NAMES } from "@crossfate/engines/korean-name/names";

import { NAME_RADICALS } from "../../lib/korean-name/how.ts";

const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));

/** 윤곽선 하나의 글자 틀이다. 글꼴의 1000 단위를 그대로 쓴다. */
const EM = 1000;

/** 부를 때 붙는 「아·야」 까지 이름과 같은 글꼴로 보인다. */
const CALLING = "\uc544\uc57c";

interface Command {
  type: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
}

interface Outline {
  commands: readonly Command[];
}

interface OutlineFont {
  charToGlyph(char: string): { getPath(x: number, y: number, size: number): Outline };
}

async function download(family: string, text: string, file: string): Promise<void> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@700&text=${encodeURIComponent(text)}`)).text();
  const source = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(css)?.[1];
  if (source === undefined) throw new Error(`${family} 글꼴 주소를 찾지 못했다`);
  await writeFile(at(file), Buffer.from(await (await fetch(source)).arrayBuffer()));
}

/** satori 가 싣고 있는 글꼴 읽개를 빌려 쓴다. 이 스크립트만 쓰는 의존성을 더하지 않는다. */
async function openFont(file: string): Promise<OutlineFont> {
  const fromSatori = createRequire(createRequire(import.meta.url).resolve("satori"));
  const opentype = fromSatori("@shuding/opentype.js") as { parse(data: ArrayBuffer): OutlineFont };
  const bytes = await readFile(at(file));
  return opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer);
}

/** 앞 점에서 얼마나 옮겼는지로 적는다. 자리를 그대로 적은 글의 반쯤이고 제자리 선은 뺀다. */
function pathOf(commands: readonly Command[]): string {
  let [x, y] = [0, 0];
  let path = "";
  for (const command of commands) {
    if (command.type === "Z") {
      path += "z";
      continue;
    }
    const [toX, toY] = [Math.round(command.x ?? 0), Math.round(command.y ?? 0)];
    if (command.type === "M") path += `M${toX} ${toY}`;
    else if (toX === x && toY === y) continue;
    else if (command.type === "Q") path += `q${Math.round(command.x1 ?? 0) - x} ${Math.round(command.y1 ?? 0) - y} ${toX - x} ${toY - y}`;
    else if (command.type === "L") path += `l${toX - x} ${toY - y}`;
    else throw new Error(`${command.type} 명령은 다루지 않는다`);
    [x, y] = [toX, toY];
  }
  return path.replaceAll(" -", "-");
}

/** 칸 0~1000 에 맞춘 윤곽선이다. 글꼴마다 다른 앉은 자리를 지우려고 글자를 칸 가운데로 옮긴다. */
function outlines(font: OutlineFont, chars: readonly string[]): Record<string, string> {
  return Object.fromEntries(
    chars.map((char) => {
      const glyph = font.charToGlyph(char);
      const { commands } = glyph.getPath(0, 0, EM);
      const middle = (values: readonly (number | undefined)[]): number => {
        const known = values.filter((value) => value !== undefined);
        return (Math.min(...known) + Math.max(...known)) / 2;
      };
      // 글꼴의 윤곽선은 끝점이 늘 곡선 위에 있어 끝점만 보고 칸을 잰다.
      const [dx, dy] = [EM / 2 - middle(commands.map(({ x }) => x)), EM / 2 - middle(commands.map(({ y }) => y))];
      return [char, pathOf(glyph.getPath(dx, dy, EM).commands)];
    }),
  );
}

const hangul = [...new Set(KOREAN_NAMES.flatMap((name) => [...name.hangul]))].sort();
const hanja = [...new Set(KOREAN_NAMES.flatMap((name) => [...name.hanja]))].sort();
/** 짓는 법 쪽의 부수 표에만 쓴다. 카드에는 나오지 않아 윤곽선을 담지 않는다. */
const radicals = Object.values(NAME_RADICALS).flatMap((list) => list.flatMap(({ radical }) => [...radical]));

await download("Hahmlet", [...new Set([...hangul, ...CALLING])].join(""), "assets/fonts/hahmlet-700-names.ttf");
await download("Noto Serif KR", [...new Set([...hanja, ...radicals])].sort().join(""), "assets/fonts/noto-serif-kr-700-names.ttf");
const glyphs = {
  hangul: outlines(await openFont("assets/fonts/hahmlet-700-names.ttf"), hangul),
  hanja: outlines(await openFont("assets/fonts/noto-serif-kr-700-names.ttf"), hanja),
};
const escaped = JSON.stringify(glyphs, null, 1).replace(/[\u3400-\u9fff]/g, (char) => `\\u${char.charCodeAt(0).toString(16)}`);
await writeFile(at("content/korean-name/glyphs.json"), `${escaped}\n`);
console.log(`한글 ${hangul.length}자와 한자 ${hanja.length}자의 윤곽선을 담았다.`);
