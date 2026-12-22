/**
 * 옛 `--color-*` 이름이 두 판에서 실제로 어떤 색이 되는지 푸는 시험 도우미다.
 * 전역 CSS 의 이름 → `--kr-*` 역할 → 물감 hex 차례로 따라간다.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { KrTheme } from "@/lib/design/kr-tokens";
import { ROOT_THEME_CSS } from "@/lib/design/theme-css";

export const GLOBALS_CSS = readFileSync(fileURLToPath(new URL("../app/globals.css", import.meta.url)), "utf8");

type Variables = Readonly<Record<string, string>>;

function declarations(block: string): Record<string, string> {
  return Object.fromEntries([...block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}]+)/gi)].map((hit) => [hit[1]!, hit[2]!.trim()]));
}

/** `:root` 와 `@theme` 의 변수를 판별로 모은다. 어두운 판은 밝은 판 위에 덮어쓴다. */
function variables(theme: KrTheme): Variables {
  const found: Record<string, string> = {};
  const blocks = [...`${ROOT_THEME_CSS}\n${GLOBALS_CSS}`.matchAll(/(@media \(prefers-color-scheme: dark\)\s*\{\s*)?(?::root|@theme)\s*\{([^}]*)\}/g)];
  for (const [, dark, body = ""] of blocks) if (dark === undefined) Object.assign(found, declarations(body));
  if (theme === "dark") {
    for (const [, dark, body = ""] of blocks) if (dark !== undefined) Object.assign(found, declarations(body));
  }
  return found;
}

const VARIABLES: Readonly<Record<KrTheme, Variables>> = { light: variables("light"), dark: variables("dark") };

/** `name` 변수를 `#rrggbb` 까지 풀어 낸다. 풀리지 않으면 던진다. */
export function resolveColor(name: string, theme: KrTheme): string {
  let value = VARIABLES[theme][name];
  for (let depth = 0; depth < 5; depth += 1) {
    const next = value === undefined ? null : /^var\((--[a-z0-9-]+)\)$/.exec(value);
    if (next === null) break;
    value = VARIABLES[theme][next[1]!];
  }
  if (value === undefined || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${theme} 판에서 ${name} 색을 풀지 못했다: ${value}`);
  return value;
}

/** CSS `color-mix(in srgb, first N%, second)` 와 같은 색이다. 겹친 반투명 색도 같은 식이다. */
export function mixHex(first: string, firstPercent: number, second: string): string {
  const ratio = firstPercent / 100;
  const channel = (hex: string, at: number): number => parseInt(hex.slice(at, at + 2), 16);
  return `#${[1, 3, 5]
    .map((at) => Math.round(channel(first, at) * ratio + channel(second, at) * (1 - ratio)).toString(16).padStart(2, "0"))
    .join("")}`;
}
