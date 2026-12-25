/** 글자마다 윤곽선을 뽑아 화면 자료로 담는 개발 스크립트의 공통 함수다. 글꼴은 Google Fonts 에서 필요한 글자만 받는다. */
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

export const at = (path: string): string => fileURLToPath(new URL(`../${path}`, import.meta.url));

/** 윤곽선 하나의 글자 틀이다. 글꼴의 1000 단위를 그대로 쓴다. */
const EM = 1000;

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
  charToGlyph(char: string): { index: number; getPath(x: number, y: number, size: number): Outline };
}

export async function fetchFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}&text=${encodeURIComponent(text)}`)).text();
  const source = /src: url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('truetype'\)/.exec(css)?.[1];
  if (source === undefined) throw new Error(`${family} 글꼴 주소를 찾지 못했다`);
  return (await fetch(source)).arrayBuffer();
}

/** satori 가 싣고 있는 글꼴 읽개를 빌려 쓴다. 이 스크립트만 쓰는 의존성을 더하지 않는다. */
export function openFont(data: ArrayBuffer): OutlineFont {
  const fromSatori = createRequire(createRequire(import.meta.url).resolve("satori"));
  const opentype = fromSatori("@shuding/opentype.js") as { parse(data: ArrayBuffer): OutlineFont };
  return opentype.parse(data);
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
export function outlines(font: OutlineFont, chars: readonly string[]): Record<string, string> {
  return Object.fromEntries(
    chars.map((char) => {
      const glyph = font.charToGlyph(char);
      if (glyph.index === 0) throw new Error(`글꼴에 ${char} 이 없다`);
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

/** 코드에 한자를 그대로 두지 않는 저장소 규칙에 맞춰 이스케이프해 적는다. */
export async function writeGlyphs(file: string, glyphs: unknown): Promise<void> {
  const escaped = JSON.stringify(glyphs, null, 1).replace(/[\u3400-\u9fff]/g, (char) => `\\u${char.charCodeAt(0).toString(16)}`);
  await writeFile(at(file), `${escaped}\n`);
}
