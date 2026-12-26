// @vitest-environment node
/**
 * 분석으로 나가는 주소에서 무작위 아이디가 가려지는지 쪽 폴더를 세어 본다.
 * 이름이 바뀌는 폴더(`[...]`)가 새로 생기면 아래 두 목록 가운데 하나에 적어야 시험이 지나간다.
 */
import { readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { sanitizePageUrl } from "../events";

const APP = fileURLToPath(new URL("../../../app/[locale]", import.meta.url));
const ORIGIN = "https://crossfate.app";
const SECRET = "Zx81Random_Id-9";

/** 사람이나 기록 하나를 가리키는 칸이다. 이 칸의 값은 분석에 나가면 안 된다. */
const ID_SEGMENTS: readonly string[] = [
  "bell/[id]",
  "group/[id]",
  "invite/[id]",
  "match/[id]",
  "newyear/r/[token]",
  "result/[id]",
  "santong/s/[shareId]",
];

/** 누구나 여는 공개 쪽의 이름·날짜 칸이다. */
const PUBLIC_SEGMENTS: readonly string[] = [
  "[...rest]",
  "age/[year]",
  "compare/[slug]",
  "guides/[slug]",
  "legal/[slug]",
  "legal/[slug]/editions/[date]",
  "newyear/ddi/[slug]",
  "santong/result/[day]",
  "santong/result/[day]/[n]",
  "sinsal/[slug]",
  "system/[slug]",
  "taekil/sonnal/[month]",
  "type/[slug]",
  "year/[year]",
  "zodiac-match/[slug]",
];

interface Folders {
  /** 마지막 조각이 `[...]` 인 폴더 */
  dynamic: string[];
  /** page.tsx 가 있는 폴더 */
  pages: string[];
}

function walk(dir: string, rel: string, out: Folders): Folders {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name === "page.tsx") out.pages.push(rel);
    if (!entry.isDirectory()) continue;
    const child = rel === "" ? entry.name : `${rel}/${entry.name}`;
    if (entry.name.startsWith("[")) out.dynamic.push(child);
    walk(path.join(dir, entry.name), child, out);
  }
  return out;
}

const folders = walk(APP, "", { dynamic: [], pages: [] });
const idPages = folders.pages.filter((page) => ID_SEGMENTS.some((segment) => page === segment || page.startsWith(`${segment}/`)));

describe("분석으로 나가는 주소의 아이디", () => {
  it("이름이 바뀌는 폴더는 모두 아이디 칸이나 공개 칸으로 적혀 있다", () => {
    expect(folders.dynamic.sort()).toEqual([...ID_SEGMENTS, ...PUBLIC_SEGMENTS].sort());
  });

  it("아이디 칸마다 쪽이 하나 이상 있다", () => {
    for (const segment of ID_SEGMENTS) {
      expect(idPages.some((page) => page.startsWith(segment)), segment).toBe(true);
    }
  });

  it.each(idPages)("/%s 의 아이디를 가린다", (page) => {
    const pathname = page.replace(/\[[^\]]+\]/g, SECRET);
    for (const prefix of ["", "/en", "/zh-hant"]) {
      const cleaned = sanitizePageUrl(`${ORIGIN}${prefix}/${pathname}?paid=${SECRET}#${SECRET}`, ORIGIN);

      expect(cleaned).toBe(`${ORIGIN}${prefix}/${page.replace(/\[[^\]]+\]/g, "_")}`);
      expect(cleaned).not.toContain(SECRET);
    }
  });

  // 화면보다 가림을 먼저 낸다. `wish/[key]` 폴더가 생기면 ID_SEGMENTS 에 적는다.
  it.each(["", "/en", "/zh-hant"])("%s/wish/<열쇠> 의 열쇠를 가린다", (prefix) => {
    expect(sanitizePageUrl(`${ORIGIN}${prefix}/wish/${SECRET}?pay=checking#${SECRET}`, ORIGIN)).toBe(`${ORIGIN}${prefix}/wish/_`);
  });
});
