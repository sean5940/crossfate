// @vitest-environment node
/**
 * 쪽지 문구 풀·그림 인수 시험(TC-015·016). `content/omikuji/slips.ko.ts` 를 직접 읽는다.
 *
 * 등급·항목 목록과 금지 표현은 이 시험의 값 표(`support/kit.ts`)로 견준다. 구현 상수를 기대값으로 쓰지 않는다.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  HEALTH_FORBIDDEN_TERMS,
  HYUNG_SLIP_FORBIDDEN_TERMS,
  OMIKUJI_SLIP_POOL_KO,
  validateOmikujiSlips,
  type OmikujiSlipPool,
} from "@/content/omikuji/slips.ko";

import { HEALTH_DIAGNOSIS, HEALTH_FORBIDDEN, HYUNG_FORBIDDEN, HYUNG_GRADES, ITEM_TABLE, PRICE_AFTER_NUMBER, SLIP_GRADES } from "./support/kit";

const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../../apps/web/public");
const MIN_LINES = 3;
const MIN_POEMS = 3;
const MIN_ART = 2;

type Lines = Record<string, Record<string, readonly string[]>>;
type Poems = Record<string, readonly { no: number; chojang: string; jungjang: string; jongjang: string }[]>;
type Arts = Record<string, readonly { no: number; src: string; alt: string }[]>;

const lines = (pool: OmikujiSlipPool) => pool.lines as unknown as Lines;
const poems = (pool: OmikujiSlipPool) => pool.poems as unknown as Poems;
const arts = (pool: OmikujiSlipPool) => pool.art as unknown as Arts;

function validate(pool: OmikujiSlipPool): string[] | null {
  try {
    return validateOmikujiSlips(pool);
  } catch {
    return null;
  }
}

function hyungViolations(text: string): string[] {
  const hits: string[] = HYUNG_FORBIDDEN.filter((term) => text.includes(term));
  if (PRICE_AFTER_NUMBER.test(text)) hits.push("숫자 뒤 원");
  return hits;
}

function healthViolations(text: string): string[] {
  const hits: string[] = HEALTH_FORBIDDEN.filter((term) => text.includes(term));
  if (HEALTH_DIAGNOSIS.test(text)) hits.push("병이 있");
  return hits;
}

/** 원본을 깊이 복사한다. 양성 대조 사본을 만들 때 쓴다. */
function clonePool(): OmikujiSlipPool {
  return JSON.parse(JSON.stringify(OMIKUJI_SLIP_POOL_KO)) as OmikujiSlipPool;
}

describe("epic-20261220 쪽지 문구 풀", () => {
  it("TC-epic-20261220-015 문구 풀이 칸마다 3줄 이상이고 겹침이 없으며 흉·건강 문구가 기준표를 지킨다", () => {
    const pool = lines(OMIKUJI_SLIP_POOL_KO);
    const cells = SLIP_GRADES.flatMap((grade) => ITEM_TABLE.map(({ item }) => ({ grade, item, lines: pool[grade]?.[item] ?? [] })));
    expect(cells).toHaveLength(80);
    expect(cells.filter((cell) => cell.lines.length < MIN_LINES).map((cell) => `${cell.grade}.${cell.item}`)).toEqual([]);
    expect(cells.filter((cell) => new Set(cell.lines).size !== cell.lines.length).map((cell) => `${cell.grade}.${cell.item}`)).toEqual([]);

    const poemPool = poems(OMIKUJI_SLIP_POOL_KO);
    for (const grade of SLIP_GRADES) {
      const list = poemPool[grade] ?? [];
      expect(list.length, grade).toBeGreaterThanOrEqual(MIN_POEMS);
      for (const poem of list) {
        expect([poem.chojang, poem.jungjang, poem.jongjang].every((line) => typeof line === "string" && line.trim().length > 0), `${grade}#${poem.no}`).toBe(true);
      }
    }

    const hyungTexts = HYUNG_GRADES.flatMap((grade) => [
      ...ITEM_TABLE.flatMap(({ item }) => pool[grade]?.[item] ?? []),
      ...(poemPool[grade] ?? []).flatMap((poem) => [poem.chojang, poem.jungjang, poem.jongjang]),
    ]);
    expect(hyungTexts.flatMap((text) => hyungViolations(text).map((hit) => `${hit}: ${text}`))).toEqual([]);

    const healthTexts = SLIP_GRADES.flatMap((grade) => pool[grade]?.health ?? []);
    expect(healthTexts.length).toBeGreaterThanOrEqual(SLIP_GRADES.length * MIN_LINES);
    expect(healthTexts.flatMap((text) => healthViolations(text).map((hit) => `${hit}: ${text}`))).toEqual([]);
    expect(healthTexts.filter((text) => text.includes("병"))).toEqual([]);

    expect(HYUNG_FORBIDDEN.filter((term) => !HYUNG_SLIP_FORBIDDEN_TERMS.includes(term))).toEqual([]);
    expect(HEALTH_FORBIDDEN_TERMS).toContain("병");

    expect(validate(OMIKUJI_SLIP_POOL_KO)).toEqual([]);

    // 양성 대조 ①: 흉 칸 하나에 금지 표현을 넣은 사본.
    const forbiddenCopy = clonePool();
    const kyoWish = lines(forbiddenCopy).kyo?.wish as string[] | undefined;
    if (kyoWish !== undefined) kyoWish[0] = "오늘은 재앙이 따라와요.";
    expect(validate(forbiddenCopy)?.length ?? 0).toBeGreaterThanOrEqual(1);

    // 양성 대조 ②: 한 칸을 2줄로 줄인 사본.
    const shortCopy = clonePool();
    const kichiLove = lines(shortCopy).kichi;
    if (kichiLove !== undefined) kichiLove.love = (kichiLove.love ?? []).slice(0, 2);
    expect(validate(shortCopy)?.length ?? 0).toBeGreaterThanOrEqual(1);
  });

  it("TC-epic-20261220-016 등급마다 SVG 그림이 2장 이상이고 두 등급이 같은 그림 파일을 함께 쓰지 않는다", () => {
    const artPool = arts(OMIKUJI_SLIP_POOL_KO);
    const pathOwner = new Map<string, string>();
    const hashOwner = new Map<string, string>();
    const shared: string[] = [];
    for (const grade of SLIP_GRADES) {
      const list = artPool[grade] ?? [];
      expect(list.length, grade).toBeGreaterThanOrEqual(MIN_ART);
      for (const art of list) {
        expect(art.src, grade).toMatch(new RegExp(`^/omikuji/art/${grade}-\\d+\\.svg$`));
        expect(art.alt.trim().length, art.src).toBeGreaterThan(0);
        const file = join(PUBLIC_DIR, art.src);
        expect(existsSync(file), art.src).toBe(true);
        const text = existsSync(file) ? readFileSync(file, "utf8") : "";
        // XML 선언과 주석은 svg 앞에 와도 된다.
        expect(text, art.src).toMatch(/^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/);
        expect(text.includes('href="http'), art.src).toBe(false);

        const pathPrev = pathOwner.get(art.src);
        if (pathPrev !== undefined && pathPrev !== grade) shared.push(`경로 ${art.src}: ${pathPrev}·${grade}`);
        pathOwner.set(art.src, grade);
        const hash = createHash("sha256").update(text).digest("hex");
        const hashPrev = hashOwner.get(hash);
        if (hashPrev !== undefined && hashPrev !== grade) shared.push(`내용 ${art.src}: ${hashPrev}·${grade}`);
        hashOwner.set(hash, grade);
      }
    }
    expect(shared).toEqual([]);
  });
});
