// @vitest-environment node
/**
 * 흉 풀이 끝맺음과 공유 미리보기 그림 인수 시험이다. TC-omikuji-draw-i4-005·006 을 다룬다(oracle: integration).
 * 005 는 흉 풀이의 마지막 어절이 한 어절로 몰리지 않고 흉 문구 기준표 금지 표현이 없으며 문구 수가 변경 전 이상인지 본다.
 * 006 은 모든 흉 문구 번호에 현재 문구로 만든 공유 미리보기 그림이 있고 흉 공유 페이지의 풀이 요약과 미리보기 주소가 그 문구를 따르는지 본다.
 * 006 은 `sqlite` 세계만 쓴다.
 *
 * 머리 단언은 TASK-0a 가 채운 `HYUNG_CLOSING_MAX_SAME`·`HYUNG_CLOSING_CLEAR_MAX` 와 이 시험이 따로 짠 `endWordOf` 의 성질만 견준다.
 * 변경 전 편수 `HYUNG_BEFORE` 는 시험 안 숫자다(구현 상수를 import 하지 않는다).
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_VERSES_KO, type OmikujiVerse } from "@/content/omikuji/verses.ko";
import { loadSharedView } from "@/server/omikuji/result-view";
import { HYUNG_CLOSING_CLEAR_MAX, HYUNG_CLOSING_MAX_SAME, hyungClosingViolations, validateOmikujiVerses, verseFor } from "@/server/omikuji/verses";

import { previewInputHash, previewSpecs } from "../../../apps/web/scripts/omikuji-preview/render.mts";

import { ANXIETY_TERMS, DAY0, HYUNG, HYUNG_BEFORE, PRICE_RE, PROD_ORIGIN, PUSH_TERMS, TOKEN_A, i2, k4 } from "./support/constants";
import { endWordOf, expectOk, firstSentence, isPng, leaks, norm, outcomeOf, pathOf, pd, previewPathOf } from "./support/helpers";
import { holder, resetHolder } from "./support/modules";
import { renderHtml } from "./support/pages";
import { disposeWorlds, makeWorld, seed, sid } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/omikuji",
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  resetHolder();
  disposeWorlds();
  vi.unstubAllEnvs();
});

type HyungGrade = "sohyung" | "junghyung" | "daehyung";
type VersePool = Record<string, readonly OmikujiVerse[]>;

const FIELDS = ["chojang", "jungjang", "jongjang", "reading", "todo"] as const;

/** 소흉·중흉·대흉에서 `retired` 가 아닌 글을 단계와 함께 모은다. */
function livePool(pool: VersePool = OMIKUJI_VERSES_KO as unknown as VersePool): Array<{ grade: HyungGrade; verse: OmikujiVerse }> {
  return (HYUNG as readonly HyungGrade[]).flatMap((grade) => (pool[grade] ?? []).filter((verse) => verse.retired !== true).map((verse) => ({ grade, verse })));
}

/** 마지막 어절별 풀이 수다. */
function countEndWords(readings: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const reading of readings) {
    const word = endWordOf(reading);
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return counts;
}

/** 흉 풀이 가운데 앞 `n` 편의 풀이를 `reading` 으로 바꾼 풀이다. 나머지 단계와 칸은 그대로다. */
function poolWithHyungReadings(reading: string, n: number): VersePool {
  const source = OMIKUJI_VERSES_KO as unknown as VersePool;
  let left = n;
  const pool: VersePool = {};
  for (const [grade, verses] of Object.entries(source)) {
    pool[grade] = verses.map((verse) => {
      if (!(HYUNG as readonly string[]).includes(grade) || verse.retired === true || left <= 0) return verse;
      left -= 1;
      return { ...verse, reading };
    });
  }
  return pool;
}

// ---- TC-omikuji-draw-i4-005 ----

const T005 = "TC-omikuji-draw-i4-005 흉 풀이 끝맺음이 한 어절로 몰리지 않고 흉 문구 기준표 금지 표현이 없으며 오늘 해 볼 일이 모두 있고 문구 수가 변경 전 이상이다";

describe("TC-omikuji-draw-i4-005 흉 풀이 끝맺음", () => {
  it(T005, () => {
    // 머리 단언
    expect([HYUNG_CLOSING_MAX_SAME, HYUNG_CLOSING_CLEAR_MAX], "머리: 끝맺음 기준 상수").toEqual([3, 0]);
    expect(Object.values(HYUNG_BEFORE).every((n) => n >= 5), "머리: 변경 전 편수가 모두 5 이상이다").toBe(true);
    expect(endWordOf("오늘은 쉬어 가요. 구름은 내일이면 걷혀요."), "머리: endWordOf 걷혀요").toBe("걷혀요");
    expect(endWordOf("이미 충분히 잘하고 있어요!"), "머리: endWordOf 있어요").toBe("있어요");

    const pool = livePool();
    const counts = countEndWords(pool.map(({ verse }) => verse.reading));
    const crowded = [...counts].filter(([, n]) => n > 3);
    expect(crowded, "같은 마지막 어절이 3편을 넘는 어절").toEqual([]);
    expect(counts.get("걷혀요") ?? 0, "마지막 어절이 걷혀요인 풀이 수").toBeLessThanOrEqual(2);
    expect(counts.size, `서로 다른 마지막 어절 수(풀이 ${pool.length}편)`).toBeGreaterThanOrEqual(Math.ceil(pool.length / 3));
    expect(hyungClosingViolations(), "hyungClosingViolations()").toEqual([]);
    expect(validateOmikujiVerses(), "validateOmikujiVerses()").toEqual([]);

    // 양성 대조: 위반 풀을 넘기면 위반 문장이 나온다(빈 배열 단언이 늘 통과하지 않게 한다)
    const sameWord = poolWithHyungReadings("오늘은 천천히 걸어요. 구름은 곧 지나가요.", 4);
    expect(hyungClosingViolations(sameWord as never).length, "양성 대조: 같은 마지막 어절 4편인 풀의 위반 수").toBeGreaterThanOrEqual(1);
    const clears = poolWithHyungReadings("오늘은 쉬어 가요. 구름은 내일이면 걷혀요.", 3);
    expect(hyungClosingViolations(clears as never).length, "양성 대조: 걷혀요 3편인 풀의 위반 수").toBeGreaterThanOrEqual(1);

    for (const { grade, verse } of pool) {
      expect(verse.todo.trim(), `${grade} #${verse.no} todo`).not.toBe("");
      for (const field of FIELDS) expect(verse[field].trim(), `${grade} #${verse.no} ${field}`).not.toBe("");
      expect(verseFor(grade, verse.no), `${grade} #${verse.no} verseFor`).not.toBeNull();
    }
    for (const grade of HYUNG as readonly HyungGrade[]) {
      const all = OMIKUJI_VERSES_KO[grade];
      for (const verse of all) {
        const text = FIELDS.map((field) => verse[field]).join("\n");
        expect([...ANXIETY_TERMS, ...PUSH_TERMS].filter((term) => text.includes(term)), `${grade} #${verse.no} 걸린 낱말`).toEqual([]);
        expect(PRICE_RE.test(text), `${grade} #${verse.no} 금액 꼴`).toBe(false);
      }
      expect(new Set(all.map((verse) => verse.no)).size, `${grade} 글 번호 종류`).toBe(all.length);
      expect(all.filter((verse) => verse.retired !== true).length, `${grade} 뽑을 수 있는 글 수`).toBeGreaterThanOrEqual(HYUNG_BEFORE[grade]);
    }
  });
});

// ---- TC-omikuji-draw-i4-006 ----

const T006 = "TC-omikuji-draw-i4-006 모든 흉 문구 번호에 공유 미리보기 그림이 있고 현재 문구로 만든 것이며 흉 공유 페이지의 풀이 요약과 미리보기 주소가 그 문구를 따른다";

/** 테스트 파일에서 `apps/web` 까지 올라가 정한 정적 자산 폴더다. */
const PUBLIC_DIR = fileURLToPath(new URL("../../../apps/web/public", import.meta.url));

/** 정적 자산 경로의 파일이 정규 파일이고 0바이트가 아니다(응답 200 에 해당). */
function servable(publicPath: string): boolean {
  const file = PUBLIC_DIR + publicPath;
  return existsSync(file) && statSync(file).isFile() && statSync(file).size > 0;
}

/** 메타의 `openGraph.images` 첫 항목 주소다. 문자열이거나 `url` 칸이다. */
function firstOgImage(meta: unknown): string {
  const images = (meta as { openGraph?: { images?: unknown } } | undefined)?.openGraph?.images;
  const first = Array.isArray(images) ? images[0] : images;
  if (typeof first === "string") return first;
  if (first instanceof URL) return first.href;
  return String((first as { url?: unknown } | undefined)?.url ?? "");
}

describe("TC-omikuji-draw-i4-006 흉 공유 미리보기 그림", () => {
  it(`${T006} (sqlite)`, async () => {
    const manifest = JSON.parse(readFileSync(`${PUBLIC_DIR}/omikuji/og/v1/manifest.json`, "utf8")) as Record<string, string>;
    const specs = previewSpecs();
    const pool = livePool();
    expect(pool.length, "흉 단계의 뽑을 수 있는 글 수").toBeGreaterThan(0);

    for (const { grade, verse: v } of pool) {
      const label = `${grade} #${v.no}`;
      // (1) 그림 파일
      const publicPath = previewPathOf(grade, v.no);
      expect(servable(publicPath), `${label} (1) ${publicPath} 이 0바이트가 아닌 정규 파일이다`).toBe(true);
      const bytes = servable(publicPath) ? new Uint8Array(readFileSync(PUBLIC_DIR + publicPath)) : new Uint8Array();
      expect(isPng(bytes), `${label} (1) 앞 8바이트가 PNG 서명이다`).toBe(true);

      // (2) 입력 해시가 현재 풀로 만든 해시와 같다
      const file = `${grade}-${v.no}.png`;
      const spec = specs.find((item) => item.file === file);
      expect(spec, `${label} (2) 현재 풀로 만든 미리보기 명세`).toBeDefined();
      expect(manifest[file], `${label} (2) manifest.json 의 입력 해시`).toBe(spec === undefined ? "(명세 없음)" : previewInputHash(spec));

      // (3) 공유 보기·공유 페이지·메타
      const world = makeWorld("sqlite");
      const rec = await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1, verseNo: v.no });
      const ss = await sid(world, rec);
      const view = await expectOk(() => loadSharedView(ss, pd(world, null)), `${label} (3) loadSharedView`);
      expect(view, `${label} (3) 공유 보기`).not.toBeNull();
      expect(pathOf(view?.previewPath ?? ""), `${label} (3) view.previewPath`).toBe(publicPath);
      expect(view?.readingSummary, `${label} (3) view.readingSummary`).toBe(firstSentence(v.reading));

      const page = await import("@/app/[locale]/omikuji/s/[shareId]/page");
      const rendered = await outcomeOf(() => page.renderOmikujiSharedPage({ locale: "ko", shareId: ss }, pd(world, null)));
      expect(rendered.kind, `${label} (3) 공유 페이지 렌더 결과`).toBe("value");
      const screen = renderHtml(rendered.kind === "value" ? rendered.value : (null as never));
      expect(screen.all(k4("03.reading_summary")), `${label} (3) 03.reading_summary 개수`).toHaveLength(1);
      expect(screen.text(k4("03.reading_summary")), `${label} (3) 03.reading_summary 글`).toBe(norm(firstSentence(v.reading)));
      expect(screen.all(i2("03.reading_summary")), `${label} (3) 옛 Key ${i2("03.reading_summary")} 개수`).toHaveLength(0);
      for (const needle of leaks(rec)) expect(screen.html.includes(needle), `${label} (3) 렌더 HTML 에 ${needle} 이 새지 않는다`).toBe(false);

      holder.world = world;
      const meta = await expectOk(() => page.generateMetadata({ params: Promise.resolve({ locale: "ko", shareId: ss }) }), `${label} (3) generateMetadata`);
      const og = firstOgImage(meta);
      expect(og === "" ? "" : new URL(og, PROD_ORIGIN).pathname, `${label} (3) openGraph.images 첫 항목 경로`).toBe(publicPath);
      expect(servable(publicPath), `${label} (3) 미리보기 경로의 파일이 있다`).toBe(true);
    }

    // manifest.json 의 흉 단계 항목 가운데 현재 풀(retired 포함)에 번호가 없는 것
    const known = new Set((HYUNG as readonly HyungGrade[]).flatMap((grade) => OMIKUJI_VERSES_KO[grade].map((verse) => `${grade}-${verse.no}.png`)));
    const orphans = Object.keys(manifest).filter((file) => /^(sohyung|junghyung|daehyung)-\d+\.png$/.test(file) && !known.has(file));
    expect(orphans, "현재 풀에 번호가 없는 흉 미리보기 항목").toEqual([]);
  });
});
