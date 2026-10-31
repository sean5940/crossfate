// Node 전용(node:fs). 시험과 점검 스크립트에서만 부르고 클라이언트·Worker 코드는 import 하지 않는다.
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

import type { AppLocale } from "./config";

const DEFAULT_ROOT = fileURLToPath(new URL(".", import.meta.url));

function walk(value: unknown, path: string, out: Map<string, unknown>): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) => walk(item, `${path}[${i}]`, out));
  } else if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`, out);
  } else {
    out.set(path, value);
  }
}

/** `<root>/<locale>/*.json` 의 잎 값을 `파일명.키[0].키` 꼴 키로 평탄화한다. */
export async function flattenMessageKeys(locale: AppLocale, root: string = DEFAULT_ROOT): Promise<Map<string, unknown>> {
  const dir = join(root, locale);
  const files = (await readdir(dir)).filter((name) => name.endsWith(".json")).sort();
  const out = new Map<string, unknown>();
  for (const file of files) {
    const parsed: unknown = JSON.parse(await readFile(join(dir, file), "utf8"));
    walk(parsed, file.slice(0, -".json".length), out);
  }
  return out;
}

/** `from` 에 있고 `to` 에 없는 키. */
export async function missingMessageKeys(from: AppLocale, to: AppLocale, root: string = DEFAULT_ROOT): Promise<string[]> {
  const source = await flattenMessageKeys(from, root);
  const target = await flattenMessageKeys(to, root);
  return [...source.keys()].filter((key) => !target.has(key));
}

/** 값이 빈 문자열이거나 공백뿐인 키. */
export async function emptyMessageKeys(locale: AppLocale, root: string = DEFAULT_ROOT): Promise<string[]> {
  const flat = await flattenMessageKeys(locale, root);
  return [...flat].filter(([, value]) => typeof value === "string" && value.trim() === "").map(([key]) => key);
}
