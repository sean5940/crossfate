// @vitest-environment node
/** 화면 언어의 글만 브라우저로 가는지 본다. 클라이언트 컴포넌트가 문구 표를 부르면 연 언어 모두의 글이 묶음에 실린다. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_LOCALES } from "@/server/omikuji/paths";

import { drawCopyFrom } from "../client-texts";
import { omikujiActionTexts, omikujiDrawTexts } from "../client-texts-by-locale";
import { omikujiCopy } from "../copy-by-locale";

const WEB = fileURLToPath(new URL("../../../", import.meta.url));
/** 언어별 글이 든 자료와 그것을 모은 표다. `i18n/client.tsx` 같은 틀은 들지 않는다. */
const TEXT_TABLES = /copy-by-locale|copy\.en\.ts|home\/omikuji-entry\.ts|i18n\/[a-z-]+\/(santong|home-omikuji-entry)|content\/expressions\//;

/** 타입만 가져오는 줄은 빌드에서 사라져 뺀다. */
function valueImports(file: string): string[] {
  const source = readFileSync(file, "utf8");
  return [...source.matchAll(/(?:^|\n)(?:import|export)\s+(?!type\b)[^;]*?from\s+"([^"]+)"|import\("([^"]+)"\)/g)].map((match) => match[1] ?? match[2] ?? "");
}

function resolveImport(from: string, specifier: string): string | null {
  const base = specifier.startsWith("@/") ? join(WEB, specifier.slice(2)) : specifier.startsWith(".") ? join(dirname(from), specifier) : null;
  if (base === null) return null;
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((path) => /\.\w+$/.test(path) && existsSync(path)) ?? null;
}

function reachableFrom(entry: string): Set<string> {
  const seen = new Set([entry]);
  for (const file of seen) {
    if (file.endsWith(".json")) continue;
    for (const specifier of valueImports(file)) {
      const next = resolveImport(file, specifier);
      if (next !== null) seen.add(next);
    }
  }
  return seen;
}

const CLIENT_FILES = ["components/omikuji", "components/home"]
  .flatMap((dir) => readdirSync(join(WEB, dir)).map((name) => join(WEB, dir, name)))
  .filter((file) => file.endsWith(".tsx") && readFileSync(file, "utf8").startsWith('"use client"'));

describe("산통 글의 클라이언트 경계", () => {
  it("클라이언트 컴포넌트가 여러 언어의 글을 모은 모듈에 닿지 않는다", () => {
    const names = CLIENT_FILES.map((file) => relative(WEB, file));
    expect(names).toEqual(expect.arrayContaining(["components/omikuji/OmikujiDrawPanel.tsx", "components/omikuji/OmikujiResultActions.tsx", "components/home/HomeOmikujiEntryLink.tsx"]));
    const hits = CLIENT_FILES.flatMap((file) => [...reachableFrom(file)].map((path) => relative(WEB, path)).filter((path) => TEXT_TABLES.test(path)).map((path) => `${relative(WEB, file)} -> ${path}`));
    expect(hits).toEqual([]);
    // 훑는 길이 끊기면 아무것도 못 보고 통과한다. 서버 쪽 모듈에서는 표에 닿는지 함께 본다.
    expect([...reachableFrom(join(WEB, "components/omikuji/OmikujiSlipResult.tsx"))].some((path) => TEXT_TABLES.test(path))).toBe(true);
  });

  it.each(OMIKUJI_LOCALES)("%s 화면에 넘기는 글은 글자뿐이고 원래 문구와 같다", (locale) => {
    const draw = omikujiDrawTexts(locale);
    const action = omikujiActionTexts(locale, "x", true);
    expect(JSON.parse(JSON.stringify({ draw, action }))).toEqual({ draw, action });
    const copy = omikujiCopy(locale);
    const rebuilt = drawCopyFrom(draw);
    for (const n of [0, 1, 2, 3] as const) expect(rebuilt.remaining(n)).toBe(copy.draw.remaining(n));
    expect(draw.stickNumber.replace("{n}", "17")).toBe(copy.stickNumber(17));
    expect(action.copy.saveNote).toBe(copy.slipFrame.saveNote);
  });
});
