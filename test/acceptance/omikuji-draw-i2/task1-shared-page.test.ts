// @vitest-environment node
/**
 * 결과별 공유 페이지·문구 풀·처리방침 새 판 인수 테스트(TC-omikuji-draw-i2-004·007·013·020, TASK-1 이 채운다).
 * 004 는 문구 풀 규칙, 007·020 은 공유 페이지와 메타, 013 은 처리방침 바뀐 점 요약과 이전 판을 본다.
 * 저장소를 도는 TC(007·020)는 sqlite·file 두 세계에서 같은 단언으로 돌고 이름 끝에 (sqlite)·(file) 을 붙인다.
 * 머리 단언은 TASK-0a 가 채운 값(`formatDrawDateKo`·`OMIKUJI_PREVIEW_SIZE`·`OMIKUJI_SHARED_COPY_KO`)만 견준다.
 * TASK-1 이 채울 값(`OMIKUJI_MIN_VERSES_PER_GRADE`·`HYUNG_FORBIDDEN_TERMS`·`legalEditionHref`)은 그 값을 쓰는 시험 안에서만 견준다.
 * 스텁은 던지지 않고 빈 요소·`{}`·null 을 내므로 그 값을 기대값과 견주다 assertion 으로 실패한다.
 */

import { existsSync, readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LegalPage from "@/app/[locale]/legal/[slug]/page";
import LegalEditionPage, { generateMetadata as legalEditionMetadata } from "@/app/[locale]/legal/[slug]/editions/[date]/page";
import OmikujiDrawPage from "@/app/[locale]/omikuji/page";
import NotFound from "@/app/[locale]/omikuji/s/[shareId]/not-found";
import { generateMetadata, renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { OMIKUJI_SHARED_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { PRIVACY_SLUG, findPastEdition, legalEditionHref, legalHref } from "@/i18n/legal/editions";
import { legalDocs } from "@/lib/legal";
import { OMIKUJI_PREVIEW_SIZE, formatDrawDateKo } from "@/server/omikuji/paths";
import { loadSharedView } from "@/server/omikuji/result-view";
import { newShareId } from "@/server/omikuji/share-id";
import { HYUNG_FORBIDDEN_TERMS, OMIKUJI_MIN_VERSES_PER_GRADE, validateOmikujiVerses, verseFor } from "@/server/omikuji/verses";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import {
  ANXIETY_TERMS,
  DAY0,
  DAY0_KO,
  DRAW_PATH,
  GRADES,
  HYUNG,
  INK_ALT,
  OLD_KEY_HEAD,
  PRICE_RE,
  PROD_ORIGIN,
  PUSH_TERMS,
  T0,
  TOKEN_A,
  TOKEN_B,
  key,
  oldKey,
} from "./support/constants";
import { cookieOf, firstSentence, leaks, norm, pathOf, pd, pngSize } from "./support/helpers";
import { renderHtml, type RenderedHtml } from "./support/html";
import { holder, resetHolder } from "./support/modules";
import { countOf, leadText, linksBeforeFirstH2, outcomeLabel, outcomeOf, sectionText } from "./support/task1";
import { DB_KINDS, disposeWorlds, makeWorld, seed, type DbKind, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
vi.mock("@/server/omikuji/burn-store", async (importOriginal) => (await import("./support/modules")).burnStoreModule(await importOriginal<object>()));
// 뽑기 화면 기본 export 가 클라이언트 컴포넌트를 서버 렌더로 그리므로 라우터 훅만 바꾼다.
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/omikuji",
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  resetHolder();
  disposeWorlds();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

/** 테스트 계획 1절 「공유 주소 꼴」 과 문구다(테스트 안 독립 상수). */
const TRY_BUTTON = "나도 뽑아 보기";
const NOT_FOUND_TITLE = "이 뽑기를 찾을 수 없어요";
const NOT_FOUND_MESSAGE = "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.";
const NOT_FOUND_LINK = "오늘의 운세 뽑으러 가기";
const MISSING_ID = "ZZZZZZZZZZZZ";

/** TC-007·020 머리: TASK-0a 가 채운 공유 문구·날짜 줄·미리보기 크기가 계획 값과 같다. */
function expectSharedHead(): void {
  expect(OMIKUJI_SHARED_COPY_KO.tryButton, "나도 뽑아 보기 문구").toBe(TRY_BUTTON);
  expect(OMIKUJI_SHARED_COPY_KO.notFoundTitle, "찾을 수 없음 제목").toBe(NOT_FOUND_TITLE);
  expect(OMIKUJI_SHARED_COPY_KO.notFoundMessage, "찾을 수 없음 안내").toBe(NOT_FOUND_MESSAGE);
  expect(OMIKUJI_SHARED_COPY_KO.notFoundLink, "찾을 수 없음 링크").toBe(NOT_FOUND_LINK);
  expect(formatDrawDateKo(DAY0), "날짜 줄").toBe(DAY0_KO);
  expect(OMIKUJI_PREVIEW_SIZE, "미리보기 크기").toEqual({ width: 800, height: 400 });
}

async function renderShared(world: OmikujiTestWorld, shareId: string, token: string | null = null): Promise<RenderedHtml> {
  return renderHtml(await renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, token, "pay")));
}

interface MetaLike {
  title?: unknown;
  alternates?: { canonical?: unknown };
  openGraph?: { url?: unknown; images?: unknown };
  robots?: unknown;
}

/** deps 를 받지 않는 `generateMetadata` 는 홀더의 세계 저장소를 읽는다. */
async function metaOf(world: OmikujiTestWorld, shareId: string): Promise<MetaLike> {
  holder.world = world;
  holder.token = null;
  return (await generateMetadata({ params: Promise.resolve({ locale: "ko", shareId }) })) as MetaLike;
}

function imagesOf(meta: MetaLike): Array<{ url: string; width?: number; height?: number }> {
  const raw = meta.openGraph?.images;
  const list = Array.isArray(raw) ? raw : raw === undefined ? [] : [raw];
  return list.map((image) => {
    const item = image as { url?: unknown; width?: number; height?: number };
    return { url: String(item.url ?? ""), width: item.width, height: item.height };
  });
}

function robotsIndexOf(meta: MetaLike): unknown {
  const robots = meta.robots;
  return typeof robots === "object" && robots !== null ? (robots as { index?: unknown }).index : undefined;
}

describe("TC-omikuji-draw-i2-004 문구 풀", () => {
  const FIELDS = ["chojang", "jungjang", "jongjang", "reading", "todo"] as const;

  /** 머리: 하한 상수가 5 이고 흉 금지 목록이 불안 표현 열둘과 결제 유도 표현 일곱을 모두 담는다. */
  function expectPoolRules(): void {
    expect(OMIKUJI_MIN_VERSES_PER_GRADE, "단계마다 글 하한").toBe(5);
    for (const term of [...ANXIETY_TERMS, ...PUSH_TERMS]) expect(HYUNG_FORBIDDEN_TERMS, `흉 금지 목록의 「${term}」`).toContain(term);
  }

  it("TC-omikuji-draw-i2-004 단계마다 서로 다른 시조·풀이가 5편 이상이고 글 번호가 겹치지 않으며 검증 함수가 빈 배열을 낸다", () => {
    expectPoolRules();

    expect(validateOmikujiVerses(), "validateOmikujiVerses 결과").toEqual([]);
    for (const grade of GRADES) {
      const verses = OMIKUJI_VERSES_KO[grade];
      const live = verses.filter((verse) => verse.retired !== true);
      expect(live.length, `${grade} 뽑을 수 있는 글 수`).toBeGreaterThanOrEqual(5);
      expect(new Set(live.map((verse) => [verse.chojang, verse.jungjang, verse.jongjang].join("|"))).size, `${grade} 시조 세 줄이 서로 다른 글 수`).toBe(live.length);
      expect(new Set(live.map((verse) => verse.reading)).size, `${grade} 풀이가 서로 다른 글 수`).toBe(live.length);
      for (const verse of live) for (const field of FIELDS) expect(verse[field].trim(), `${grade} #${verse.no} ${field}`).not.toBe("");
      expect(new Set(verses.map((verse) => verse.no)).size, `${grade} 글 번호 종류`).toBe(verses.length);
      for (const verse of verses) expect(verseFor(grade, verse.no), `${grade} #${verse.no} verseFor`).not.toBeNull();
    }
  });

  it("TC-omikuji-draw-i2-004 흉 세 단계의 모든 글(내린 글 포함)에 불안·결제 유도 표현과 금액이 한 번도 나오지 않는다", () => {
    expectPoolRules();

    for (const grade of HYUNG) {
      for (const verse of OMIKUJI_VERSES_KO[grade]) {
        const text = FIELDS.map((field) => verse[field]).join("\n");
        expect([...ANXIETY_TERMS, ...PUSH_TERMS].filter((term) => text.includes(term)), `${grade} #${verse.no} 걸린 낱말`).toEqual([]);
        expect(PRICE_RE.test(text), `${grade} #${verse.no} 금액 꼴`).toBe(false);
      }
    }
  });
});

/** 대운의 뽑을 수 있는 첫 두 글 번호와 기록 넷, 공유 ID 넷이다(테스트 계획 TC-007 전제). */
async function seedFour(world: OmikujiTestWorld) {
  const live = OMIKUJI_VERSES_KO.daeun.filter((verse) => verse.retired !== true);
  const n1 = live[0]?.no as number;
  const n2 = live[1]?.no as number;
  const ra = await seed(world, { grade: "daeun", token: TOKEN_A, drawIndex: 1, verseNo: n1 });
  const rb = await seed(world, { grade: "daeun", token: TOKEN_A, drawIndex: 2, verseNo: n1 });
  const rc = await seed(world, { grade: "daeun", token: TOKEN_A, drawIndex: 3, verseNo: n2 });
  const rd = await seed(world, { grade: "sohyung", token: TOKEN_B, drawIndex: 1 });
  const [sa, sb, sc, sd] = await Promise.all([ra, rb, rc, rd].map((record) => world.store.ensureShareId(record.drawId, newShareId)));
  return { n1, n2, ra, rb, rc, rd, sa: sa as string, sb: sb as string, sc: sc as string, sd: sd as string };
}

/** 뽑기 화면 기본 export 가 낸 오늘 남은 횟수 줄이다. 시계는 T0 로 옮긴다. */
async function remainingLine(world: OmikujiTestWorld, token: string | null): Promise<string> {
  holder.world = world;
  holder.token = token;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(T0));
  try {
    const rendered = renderHtml(await OmikujiDrawPage({ params: Promise.resolve({ locale: "ko" }) }));
    return rendered.text(oldKey("01.remaining"));
  } finally {
    vi.useRealTimers();
  }
}

describe.each(DB_KINDS)("TC-omikuji-draw-i2-007 결과별 공유 페이지 (%s)", (db: DbKind) => {
  it(`TC-omikuji-draw-i2-007 공유 페이지는 날짜·단계 이름·시조 세 줄·수묵화·풀이 첫 문장과 「나도 뽑아 보기」 를 그리고 개인 값은 싣지 않는다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    const { n1, ra, sa } = await seedFour(world);
    const verse = verseFor("daeun", n1);

    const anonymous = await renderShared(world, sa);
    const withToken = await renderShared(world, sa, TOKEN_A);

    expect(anonymous.bodyText(), "날짜 줄").toContain(DAY0_KO);
    expect(anonymous.all(key("03.grade_name")), "단계 이름 요소 수").toHaveLength(1);
    expect(anonymous.first(key("03.grade_name"))?.tagName, "단계 이름 태그").toBe("H1");
    expect(anonymous.text(key("03.grade_name")), "단계 이름 글").toBe("대운");
    const art = anonymous.first(key("03.result_art"));
    expect(art, "화선지 판").not.toBeNull();
    const ink = art?.querySelector(`[data-ux-key="${key("03.ink_art")}"]`);
    expect(ink?.tagName, "수묵화 태그").toBe("IMG");
    expect(ink?.getAttribute("alt"), "수묵화 대체 글").toBe(INK_ALT.daeun);
    expect(verse, "대운 첫 글").not.toBeNull();
    const lines = [verse?.chojang, verse?.jungjang, verse?.jongjang] as string[];
    ["03.sijo_chojang", "03.sijo_jungjang", "03.sijo_jongjang"].forEach((name, index) => {
      expect(anonymous.all(key(name)), `${name} 요소 수`).toHaveLength(1);
      expect(anonymous.text(key(name)), `${name} 글`).toBe(norm(lines[index] as string));
      expect(art?.querySelector(`[data-ux-key="${key(name)}"]`) ?? null, `${name} 가 화선지 판 안에 있다`).not.toBeNull();
    });
    const order = anonymous.keys();
    expect(order.indexOf(key("03.ink_art")), "수묵화가 초장 앞").toBeLessThan(order.indexOf(key("03.sijo_chojang")));
    expect(order.indexOf(key("03.sijo_chojang")), "초장이 중장 앞").toBeLessThan(order.indexOf(key("03.sijo_jungjang")));
    expect(order.indexOf(key("03.sijo_jungjang")), "중장이 종장 앞").toBeLessThan(order.indexOf(key("03.sijo_jongjang")));
    expect(anonymous.text(key("03.reading_summary")), "풀이 요약").toBe(norm(firstSentence(verse?.reading ?? "")));
    const tryDraw = anonymous.all(key("03.try_draw"));
    expect(tryDraw, "나도 뽑아 보기 요소 수").toHaveLength(1);
    expect(tryDraw[0]?.tagName, "나도 뽑아 보기 태그").toBe("A");
    expect(anonymous.text(key("03.try_draw")), "나도 뽑아 보기 글").toBe(TRY_BUTTON);
    const href = new URL(tryDraw[0]?.getAttribute("href") ?? "", PROD_ORIGIN);
    expect(href.pathname, "나도 뽑아 보기 경로").toBe(DRAW_PATH);
    expect(href.search, "나도 뽑아 보기 쿼리").toBe("");
    for (const rendered of [anonymous, withToken]) {
      const owned = rendered.keys().filter((name) => name.startsWith(key("02.")) || name.startsWith(`${OLD_KEY_HEAD}02.`) || name === key("03.burned_title"));
      expect(owned, "결과 화면 Key 와 재 상태 제목").toEqual([]);
      for (const value of leaks(ra)) expect(rendered.html.includes(value), `새면 안 되는 값 ${value.slice(0, 8)}`).toBe(false);
    }
  });

  it(`TC-omikuji-draw-i2-007 공유 페이지를 열어도 뽑기 기록 행 수가 그대로이고 새 브라우저의 남은 횟수는 3번이다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    const { sa } = await seedFour(world);
    const before = (await world.store.listDrawRows()).length;

    const opened = await renderShared(world, sa);
    await renderShared(world, sa, TOKEN_A);

    expect(opened.text(key("03.grade_name")), "공유 페이지가 그 결과를 그렸다").toBe("대운");
    expect((await world.store.listDrawRows()).length, "공유 페이지를 연 뒤 행 수").toBe(before);
    expect(await world.store.countDraws(TOKEN_A, DAY0), "TOKEN_A 오늘 행 수").toBe(3);
    expect(await remainingLine(world, null), "토큰 없는 뽑기 화면 남은 횟수").toBe("오늘 남은 뽑기 3번");
    expect(await remainingLine(world, TOKEN_A), "TOKEN_A 뽑기 화면 남은 횟수").toBe("오늘 남은 뽑기 0번");
    expect((await world.store.listDrawRows()).length, "뽑기 화면을 연 뒤 행 수").toBe(before);
  });

  it(`TC-omikuji-draw-i2-007 네 결과의 공유 메타는 800×400 미리보기 하나와 utm 없는 대표 주소를 내고 같은 조합만 같은 미리보기를 쓴다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    const { ra, sa, sb, sc, sd } = await seedFour(world);

    const [metaA, metaB, metaC, metaD] = await Promise.all([sa, sb, sc, sd].map((shareId) => metaOf(world, shareId)));

    for (const meta of [metaA, metaB, metaC, metaD]) {
      const images = imagesOf(meta as MetaLike);
      expect(images, "미리보기 이미지 수").toHaveLength(1);
      expect(images[0]?.width, "미리보기 너비").toBe(800);
      expect(images[0]?.height, "미리보기 높이").toBe(400);
      expect(images[0]?.url.startsWith(PROD_ORIGIN), "미리보기 절대 주소").toBe(true);
    }
    const urlOf = (meta: MetaLike | undefined) => imagesOf(meta as MetaLike)[0]?.url;
    expect(urlOf(metaA), "같은 조합(sa·sb)의 미리보기").toBe(urlOf(metaB));
    expect(urlOf(metaA), "같은 단계 다른 글(sa·sc)의 미리보기").not.toBe(urlOf(metaC));
    expect(urlOf(metaA), "다른 단계(sa·sd)의 미리보기").not.toBe(urlOf(metaD));
    const canonical = `${PROD_ORIGIN}/omikuji/s/${sa}`;
    expect(String(metaA?.alternates?.canonical ?? ""), "대표 주소").toBe(canonical);
    expect(String(metaA?.openGraph?.url ?? ""), "og:url").toBe(canonical);
    expect(canonical.includes("?") || canonical.includes("utm_"), "대표 주소에 쿼리가 없다").toBe(false);
    expect(metaA?.robots === undefined || robotsIndexOf(metaA as MetaLike) !== false, "색인을 막지 않는다").toBe(true);
    expect(JSON.stringify(metaA?.title ?? null), "제목에 단계 이름").toContain("대운");
    for (const value of leaks(ra)) expect(JSON.stringify(metaA), `메타에 새면 안 되는 값 ${value.slice(0, 8)}`).not.toContain(value);
  });

  it(`TC-omikuji-draw-i2-007 미리보기 주소가 가리키는 PNG 가 저장소 public 아래에 있고 모두 800×400 이다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    const { sa, sb, sc, sd } = await seedFour(world);
    const metas = await Promise.all([sa, sb, sc, sd].map((shareId) => metaOf(world, shareId)));

    const urls = metas.flatMap((meta) => imagesOf(meta).map((image) => image.url));

    expect(urls, "네 메타의 미리보기 주소 수").toHaveLength(4);
    for (const url of urls) {
      const path = new URL(url).pathname;
      const file = new URL(`../../../apps/web/public${path}`, import.meta.url);
      expect(existsSync(file), `${path} 파일`).toBe(true);
      expect(pngSize(readFileSync(file)), `${path} 크기`).toEqual({ width: 800, height: 400 });
    }
  });

  it(`TC-omikuji-draw-i2-007 꼴이 틀리거나 기록이 없거나 한국어가 아닌 공유 주소는 404 로 응답한다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    const { sa } = await seedFour(world);
    const cases = [
      { label: "기록 없음", shareId: MISSING_ID, locale: "ko" },
      { label: "꼴이 틀림", shareId: "bad", locale: "ko" },
      { label: "한국어가 아님", shareId: sa, locale: "en" },
    ];

    for (const { label, shareId, locale } of cases) {
      const outcome = await outcomeOf(() => renderOmikujiSharedPage({ locale, shareId }, pd(world, null, "pay")));
      expect(outcomeLabel(outcome), `${label} 렌더 결과`).toBe("notFound");
    }
  });

  it(`TC-omikuji-draw-i2-007 없는 공유 ID 의 메타는 색인을 막는다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    await seedFour(world);

    const meta = await metaOf(world, MISSING_ID);

    expect(robotsIndexOf(meta), "없는 ID 메타의 robots.index").toBe(false);
  });
});

describe("TC-omikuji-draw-i2-007 찾을 수 없음 화면", () => {
  it("TC-omikuji-draw-i2-007 찾을 수 없음 화면은 제목·안내·뽑기 화면으로 가는 버튼을 그린다", () => {
    expectSharedHead();

    const rendered = renderHtml(React.createElement(NotFound));

    expect(rendered.first(key("03.not_found_title"))?.tagName, "제목 태그").toBe("H1");
    expect(rendered.text(key("03.not_found_title")), "제목 글").toBe(NOT_FOUND_TITLE);
    expect(rendered.text(key("03.not_found_message")), "안내 글").toBe(NOT_FOUND_MESSAGE);
    const link = rendered.first(key("03.not_found_link"));
    expect(link, "버튼").not.toBeNull();
    expect(pathOf(link?.getAttribute("href") ?? ""), "버튼 경로").toBe(DRAW_PATH);
    expect(rendered.text(key("03.not_found_link")), "버튼 글").toBe(NOT_FOUND_LINK);
  });
});

describe.each(DB_KINDS)("TC-omikuji-draw-i2-020 공유 페이지는 쿠키를 읽지 않는다 (%s)", (db: DbKind) => {
  const VIEW_KEYS = ["burned", "gradeName", "grade", "inkAlt", "inkSrc", "kstDay", "previewPath", "readingSummary", "sijo"];

  it(`TC-omikuji-draw-i2-020 쿠키가 없거나 다른 사람의 것이어도 공유 페이지는 같은 화면과 같은 보기를 내고 기록을 바꾸지 않는다 (${db})`, async () => {
    expectSharedHead();
    const world = makeWorld(db);
    const record = await seed(world, { grade: "botong" });
    const shareId = await world.store.ensureShareId(record.drawId, newShareId);
    const cookies = [null, cookieOf(TOKEN_A), cookieOf(TOKEN_B)];
    const rowsBefore = { draws: await world.store.listDrawRows(), shares: await world.store.listShareRows() };

    const views = [];
    const pages: RenderedHtml[] = [];
    for (const cookieHeader of cookies) {
      const deps = { ...pd(world, null, "pay"), cookieHeader };
      views.push(await loadSharedView(shareId, deps));
      pages.push(renderHtml(await renderOmikujiSharedPage({ locale: "ko", shareId }, deps)));
    }

    for (const page of pages) expect(page.text(key("03.grade_name")), "공유 페이지가 그 결과를 그렸다").toBe("보통");
    expect(pages[1]?.html, "TOKEN_A 쿠키로 연 화면").toBe(pages[0]?.html);
    expect(pages[2]?.html, "TOKEN_B 쿠키로 연 화면").toBe(pages[0]?.html);
    expect(views[1], "TOKEN_A 쿠키의 보기").toEqual(views[0]);
    expect(views[2], "TOKEN_B 쿠키의 보기").toEqual(views[0]);
    expect(Object.keys(views[0] ?? {}).sort(), "보기 키 집합").toEqual([...VIEW_KEYS].sort());
    for (const page of pages) {
      expect(page.keys().filter((name) => name.startsWith(key("02."))), "결과 화면 Key").toEqual([]);
    }
    expect(await world.store.listDrawRows(), "뽑기 행 목록").toEqual(rowsBefore.draws);
    expect(await world.store.listShareRows(), "공유 행 목록").toEqual(rowsBefore.shares);
  });
});

describe("TC-omikuji-draw-i2-013 처리방침 새 판", () => {
  const PREV = "2026-11-06";
  const PREV_PATH = `${pathOf(legalHref("ko", PRIVACY_SLUG))}/editions/${PREV}`;
  const DRAW_MARKS = ["뽑기", "omikuji_token"];
  const COLLECT_RE = /처리하는 개인정보 항목|수집.*(항목|정보)/;
  const KEEP_RE = /(보유|보관).*기간/;
  /** 새 판의 시행일이 배포일이라 정해지지 않았다. 어느 배포일이든 시행 중이도록 먼 시각으로 옮긴다. */
  const LATER = "2027-06-01T03:00:00.000Z";

  /** 지금 판의 시행일을 판 데이터에서 읽는다(`pickLegalEdition` 이 고르는 한국 판과 같은 데이터다). */
  function currentEffectiveDate(): string {
    return legalDocs("ko", null).find((doc) => doc.slug === PRIVACY_SLUG)?.updatedAt ?? "";
  }

  function koreanDateOf(iso: string): string {
    const [year, month, day] = iso.split("-").map(Number);
    return `${year}년 ${month}월 ${day}일`;
  }

  async function withLater<T>(run: () => Promise<T>): Promise<T> {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(LATER));
    try {
      return await run();
    } finally {
      vi.useRealTimers();
    }
  }

  /** 지금 판 처리방침을 그리고 시행일이 보이는지 먼저 본다. */
  async function renderCurrentPrivacy(): Promise<RenderedHtml> {
    const effective = currentEffectiveDate();
    expect(effective, "지금 판 시행일 꼴").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(effective > PREV, "지금 판 시행일이 이전 판보다 늦다").toBe(true);
    const rendered = renderHtml(await withLater(async () => LegalPage({ params: Promise.resolve({ locale: "ko", slug: PRIVACY_SLUG }) })));
    expect([effective, koreanDateOf(effective)].some((text) => rendered.bodyText().includes(text)), "화면에 시행일이 보인다").toBe(true);
    return rendered;
  }

  it("TC-omikuji-draw-i2-013 이전 판 주소는 처리방침 주소 뒤에 /editions/시행일 을 붙인 꼴이다", () => {
    expect(pathOf(legalEditionHref("ko", PRIVACY_SLUG, PREV)), "legalEditionHref 의 경로").toBe(PREV_PATH);
  });

  it("TC-omikuji-draw-i2-013 지금 판 첫머리에 뽑기와 130일을 말하는 바뀐 점 요약이 있다", async () => {
    const rendered = await renderCurrentPrivacy();

    const lead = leadText(rendered.doc);

    expect(lead, "첫 h2 앞 글").not.toBeNull();
    expect(lead ?? "", "첫머리 글").toContain("뽑기");
    expect(lead ?? "", "첫머리 글").toContain("130일");
  });

  it("TC-omikuji-draw-i2-013 지금 판 첫머리에 이전 판으로 가는 링크가 하나 있다", async () => {
    const rendered = await renderCurrentPrivacy();

    const previous = linksBeforeFirstH2(rendered.doc).filter((href) => pathOf(href) === PREV_PATH);

    expect(previous, "첫머리의 이전 판 링크").toHaveLength(1);
  });

  it("TC-omikuji-draw-i2-013 지금 판 수집 항목 절에 뽑기 토큰 쿠키나 뽑기 표지가 있다", async () => {
    const rendered = await renderCurrentPrivacy();

    const collect = sectionText(rendered.doc, COLLECT_RE);

    expect(collect, "수집 항목 절").not.toBeNull();
    expect(DRAW_MARKS.some((mark) => (collect ?? "").includes(mark)), "수집 항목 절의 뽑기 표지").toBe(true);
  });

  it("TC-omikuji-draw-i2-013 지금 판 보유 기간 절에 뽑기와 130일이 함께 있다", async () => {
    const rendered = await renderCurrentPrivacy();

    const keep = sectionText(rendered.doc, KEEP_RE);

    expect(keep, "보유 기간 절").not.toBeNull();
    expect(keep ?? "", "보유 기간 절").toContain("뽑기");
    expect(keep ?? "", "보유 기간 절").toContain("130일");
  });

  it("TC-omikuji-draw-i2-013 이전 판 화면은 2026년 11월 6일 판이고 뽑기 문단이 한 번도 나오지 않는다", async () => {
    const params = Promise.resolve({ locale: "ko", slug: PRIVACY_SLUG, date: PREV });

    const rendered = renderHtml(await LegalEditionPage({ params }));

    expect(["2026년 11월 6일", PREV].some((text) => rendered.bodyText().includes(text)), "화면에 이전 판 시행일").toBe(true);
    for (const mark of DRAW_MARKS) expect(countOf(rendered.bodyText(), mark), `이전 판 화면의 「${mark}」`).toBe(0);
  });

  it("TC-omikuji-draw-i2-013 이전 판 화면 메타는 색인을 막는다", async () => {
    const params = Promise.resolve({ locale: "ko", slug: PRIVACY_SLUG, date: PREV });

    const meta = (await legalEditionMetadata({ params } as never)) as MetaLike;

    expect(robotsIndexOf(meta), "이전 판 메타의 robots.index").toBe(false);
  });

  it("TC-omikuji-draw-i2-013 findPastEdition 은 2026-11-06 판 글을 내고 그 글에 뽑기 표지가 없다", () => {
    const past = findPastEdition({ locale: "ko", country: "KR", slug: PRIVACY_SLUG, effectiveDate: PREV });

    expect(past, "findPastEdition 결과").not.toBeNull();
    expect(past?.effectiveDate, "시행일").toBe(PREV);
    for (const mark of DRAW_MARKS) expect(countOf(JSON.stringify(past?.body ?? null), mark), `지난 판 글의 「${mark}」`).toBe(0);
  });

  it("TC-omikuji-draw-i2-013 없는 시행일의 이전 판 화면은 404 로 응답한다", async () => {
    const params = Promise.resolve({ locale: "ko", slug: PRIVACY_SLUG, date: "2020-01-01" });

    const outcome = await outcomeOf(() => LegalEditionPage({ params }));

    expect(outcomeLabel(outcome), "없는 날짜 렌더 결과").toBe("notFound");
  });
});
