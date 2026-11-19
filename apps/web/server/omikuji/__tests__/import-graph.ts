// 시험 파일이 아닌 공용 도우미다. 시험 파일끼리 import 하면 가져오는 쪽에서 `describe` 가 한 번 더 돌아서 따로 뒀다.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WEB_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
export const SOURCE_EXTENSIONS = [".ts", ".tsx"];
const FOLLOWED_DIRS = ["server/omikuji/", "components/omikuji/", "content/omikuji/"];

/** 값 import 의 경로 글을 모은다. `import type` 과 `export ... from` 은 건너뛴다. */
export function valueImportSpecifiers(source: string): string[] {
  const named = [...source.matchAll(/^import\s+(?!type\s)[^;]*?\sfrom\s+["']([^"']+)["']/gm)];
  const bare = [...source.matchAll(/^import\s+["']([^"']+)["']/gm)];
  return [...named, ...bare].map((match) => match[1] ?? "");
}

/** `@/` 와 상대 경로를 apps/web 기준 파일로 푼다. 소스 파일이 아니면 null 이다. */
export function resolveSource(fromFile: string, specifier: string): string | null {
  const base = specifier.startsWith("@/")
    ? path.join(WEB_ROOT, specifier.slice(2))
    : specifier.startsWith(".")
      ? path.resolve(path.dirname(fromFile), specifier)
      : null;
  if (base === null) return null;
  const candidates = [...SOURCE_EXTENSIONS.map((ext) => `${base}${ext}`), ...SOURCE_EXTENSIONS.map((ext) => path.join(base, `index${ext}`))];
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

/** 시작 파일에서 값 import 를 따라가며 `node:` 로 시작하는 import 가 있는 (파일, 경로) 를 모은다. */
export function nodeBuiltinImports(starts: readonly string[]): string[] {
  const seen = new Set<string>();
  const found: string[] = [];
  const queue = [...starts];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    for (const specifier of valueImportSpecifiers(readFileSync(file, "utf8"))) {
      if (specifier.startsWith("node:")) {
        found.push(`${path.relative(WEB_ROOT, file)} -> ${specifier}`);
        continue;
      }
      const target = resolveSource(file, specifier);
      if (target === null) continue;
      const relative = path.relative(WEB_ROOT, target);
      if (FOLLOWED_DIRS.some((dir) => relative.startsWith(dir))) queue.push(target);
    }
  }
  return found;
}

export interface ClosureEntry {
  file: string;
  specifiers: string[];
}

/**
 * 시작 파일에서 값 import 를 따라가 닿는 파일 전부와 그 파일의 값 import 경로 글을 낸다.
 * `follow` 를 주지 않으면 apps/web 소스로 풀리는 import 를 모두 따라간다. `follow` 는 apps/web 기준 경로를 받는다.
 */
export function importClosure(starts: readonly string[], follow: (relativePath: string) => boolean = () => true): ClosureEntry[] {
  const seen = new Set<string>();
  const entries: ClosureEntry[] = [];
  const queue = [...starts];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    if (seen.has(file)) continue;
    seen.add(file);
    const specifiers = valueImportSpecifiers(readFileSync(file, "utf8"));
    entries.push({ file, specifiers });
    for (const specifier of specifiers) {
      const target = resolveSource(file, specifier);
      if (target !== null && follow(path.relative(WEB_ROOT, target))) queue.push(target);
    }
  }
  return entries;
}
