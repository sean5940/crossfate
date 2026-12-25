// @vitest-environment node
/**
 * 결과 화면 서버 인수 시험이다. TC-omikuji-draw-i4-001·002·003 을 다룬다(oracle: integration).
 * 001 은 개인 결과 주소의 색인 제외·링크 따라가기 제외와 찾을 수 없음 본문의 지시, 사이트맵·llms.txt 제외, 공유 페이지의 색인 허용을 본다.
 * 002 는 지난 날짜 결과에 횟수 숫자 줄이 없고 횟수 없는 뽑기 링크가 있으며 같은 날에는 그날 남은 횟수가 보이는지 본다.
 * 003 은 일곱 단계의 수묵화 파일 규격과 결과 화면의 그림 틀을 본다.
 * 001·002 는 `sqlite`·`file` 두 세계에서 같은 단언으로 돌고 이름 끝에 `(sqlite)`·`(file)` 이 붙는다. 003 은 `sqlite` 만 쓴다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`notFoundTitle`·`notFoundLink`·`redrawPast`·`OMIKUJI_RESULT_ROBOTS`·`inkArtSrc`·`inkAlt`)만 견준다.
 * 이 에픽 Key 는 `k4`, 앞 증분 결과 화면 Key 는 `o3`, 첫 증분 뽑기 화면 Key 는 `old01` 로 만든다.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_RESULT_ROBOTS } from "@/server/omikuji/paths";
import { inkArtSrc, loadResultView } from "@/server/omikuji/result-view";
import { verseFor } from "@/server/omikuji/verses";

import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import {
  COUNT_LINE_RE,
  DAY0,
  DRAW_LINK_TEXT,
  DRAW_PATH,
  GRADES,
  INK_ALT,
  NOT_FOUND_TITLE,
  PROD_ORIGIN,
  T0,
  T1,
  T_EDGE_NEXT,
  T_EDGE_SAME,
  TOKEN_A,
  k4,
  o3,
  old01,
  type Grade,
} from "./support/constants";
import { expectOk, imageSize, inkPathOf, leaks, norm, pathOf, pd, tokensOf } from "./support/helpers";
import { holder, resetHolder } from "./support/modules";
import { callResultDefault, renderDrawPage, renderFound, renderHtml, renderNotFound, type RenderedHtml } from "./support/pages";
import { DB_KINDS, disposeWorlds, makeWorld, seed, sid, type DbKind, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
// 뽑기 화면 기본 export 가 뽑기 패널을 서버에서 그리므로 `useRouter` 가 앱 라우터 없이 불려도 서도록 바꾼다. `notFound` 는 원래 값을 쓴다.
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/santong",
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
});

afterEach(() => {
  resetHolder();
  disposeWorlds();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

/** 옮겨 간 결과 화면 Key 의 옛 이름(앞 증분 머리)이 화면에 0개다. */
function expectNoOldKeys(screen: RenderedHtml, names: readonly string[], label: string): void {
  for (const name of names) expect(screen.all(o3(name)), `${label} 옛 Key ${o3(name)} 개수`).toHaveLength(0);
}

// ---- TC-omikuji-draw-i4-001 ----

const T001 = "TC-omikuji-draw-i4-001 개인 결과 주소는 색인 제외와 링크 따라가기 제외를 함께 달고 기록에 없는 뽑기는 404 본문에도 달며 사이트맵·llms.txt 에 없고 공유 페이지는 색인 제외가 없다";

/** 머리: 찾을 수 없음 제목·링크 문구와 결과 주소 robots 상수가 계획 값과 같다. */
function expectHead001(): void {
  expect(OMIKUJI_RESULT_COPY_KO.notFoundTitle, "머리: notFoundTitle").toBe(NOT_FOUND_TITLE);
  expect(OMIKUJI_RESULT_COPY_KO.notFoundLink, "머리: notFoundLink").toBe(DRAW_LINK_TEXT);
  expect({ ...OMIKUJI_RESULT_ROBOTS }, "머리: OMIKUJI_RESULT_ROBOTS").toEqual({ index: false, follow: false });
}

// 결과 화면의 오류 상태다. 글과 Key 는 TC-epic-20261220-i2-017 과 UX-epic-20261220-i2-02 3절 값이다.
const OPEN_FAIL = "ux.epic_20261220_i2.02.open_fail";
const BACK_TO_DRAW = "ux.epic_20261220_i2.02.back_to_draw";
const OPEN_FAIL_TEXT = "결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요.";
const BACK_TO_DRAW_TEXT = "뽑기 화면으로 가기";

/** 찾을 수 없음 화면이다: robots 지시 `meta` 가 두 값을 담고 오류 글과 뽑기 화면 링크가 있으며 옛 Key 가 없다. */
function expectNotFoundWithRobots(screen: RenderedHtml, label: string): void {
  const metas = [...screen.doc.querySelectorAll('meta[name="robots"]')];
  expect(metas.length, `${label} meta[name="robots"] 개수`).toBeGreaterThanOrEqual(1);
  const tokens = new Set(metas.flatMap((meta) => [...tokensOf(meta.getAttribute("content"))]));
  expect([tokens.has("noindex"), tokens.has("nofollow")], `${label} robots 지시가 noindex 와 nofollow 를 담는다`).toEqual([true, true]);
  expect(screen.all(OPEN_FAIL), `${label} open_fail 개수`).toHaveLength(1);
  expect(screen.text(OPEN_FAIL), `${label} open_fail 글`).toBe(OPEN_FAIL_TEXT);
  const links = screen.all(BACK_TO_DRAW);
  expect(links, `${label} back_to_draw 개수`).toHaveLength(1);
  expect(links[0]?.tagName, `${label} back_to_draw 요소`).toBe("A");
  expect(screen.text(BACK_TO_DRAW), `${label} back_to_draw 글`).toBe(BACK_TO_DRAW_TEXT);
  expect(pathOf(links[0]?.getAttribute("href") ?? ""), `${label} back_to_draw 의 경로`).toBe(DRAW_PATH);
  for (const name of ["02.not_found_title", "02.not_found_link"]) {
    expect(screen.all(k4(name)), `${label} 옛 Key ${k4(name)} 개수`).toHaveLength(0);
  }
  expectNoOldKeys(screen, ["02.not_found_title", "02.not_found_link"], label);
}

/** 글에 `needle` 이 나온 횟수다. */
function countOf(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

describe.each(DB_KINDS)("TC-omikuji-draw-i4-001 결과 주소의 색인 지시 (%s)", (db: DbKind) => {
  it(`${T001} (${db})`, async () => {
    expectHead001();
    const world = makeWorld(db);
    const rec = await seed(world, { grade: "daeun" });
    const ss = await sid(world, rec);
    const rowsBefore = (await world.store.listDrawRows()).length;

    // (1) 결과 라우트의 generateMetadata
    const page = await import("@/app/[locale]/santong/result/[day]/[n]/page");
    const meta = await expectOk(() => page.generateMetadata({ params: Promise.resolve({ locale: "ko", day: "2026-11-20", n: "1" }) }), "(1) 결과 라우트 generateMetadata");
    const robots = (meta as { robots?: unknown } | undefined)?.robots;
    expect(typeof robots === "object" && robots !== null, "(1) robots 가 객체다").toBe(true);
    const flags = robots as { index?: unknown; follow?: unknown };
    expect(flags.index, "(1) robots.index").toBe(false);
    expect(flags.follow, "(1) robots.follow").toBe(false);

    // (2) 기록에 없는 뽑기: 진입점의 not_found 요소, 기본 export, 같은 디렉터리 not-found.tsx
    const missing = { day: "2000-01-01", n: "1" };
    expectNotFoundWithRobots(await renderNotFound(world, TOKEN_A, missing, "(2) 진입점"), "(2) 진입점 not_found 요소");
    const outcome = await callResultDefault(world, TOKEN_A, { locale: "ko", ...missing }, T0);
    expect(outcome.kind, "(2) 기본 export 는 찾을 수 없음 오류를 던지고 리디렉트하지 않는다").toBe("not_found");
    const notFound = await import("@/app/[locale]/santong/result/[day]/[n]/not-found");
    const nfElement = await expectOk(() => React.createElement(notFound.default), "(2) not-found 요소");
    expectNotFoundWithRobots(renderHtml(nfElement), "(2) not-found.tsx");

    // (3) 사이트맵 주소와 llms.txt 본문
    const sitemap = await import("@/app/sitemap");
    const entries = await expectOk(() => sitemap.default(), "(3) 사이트맵");
    const sitemapText = JSON.stringify((entries as Array<{ url?: unknown }>).map((entry) => entry.url));
    expect(countOf(sitemapText, "/santong/result"), "(3) 사이트맵 주소에 나온 /santong/result 횟수").toBe(0);
    const llms = await import("@/app/llms.txt/route");
    const llmsText = await expectOk(async () => (await llms.GET()).text(), "(3) llms.txt");
    expect(countOf(llmsText, "/santong/result"), "(3) llms.txt 본문에 나온 /santong/result 횟수").toBe(0);

    // (4) 기록이 있는 공유 ID 의 공유 페이지 generateMetadata
    holder.world = world;
    const shared = await import("@/app/[locale]/santong/s/[shareId]/page");
    const sharedMeta = await expectOk(() => shared.generateMetadata({ params: Promise.resolve({ locale: "ko", shareId: ss }) }), "(4) 공유 페이지 generateMetadata");
    const sharedRobots = JSON.stringify((sharedMeta as { robots?: unknown } | undefined)?.robots ?? null);
    expect(countOf(sharedRobots, "noindex"), "(4) 공유 페이지 robots 의 noindex 횟수").toBe(0);
    expect(countOf(sharedRobots, '"index":false'), '(4) 공유 페이지 robots 의 "index":false 횟수').toBe(0);

    expect((await world.store.listDrawRows()).length, "모든 경우 뒤 기록 행 수").toBe(rowsBefore);
  });
});

// ---- TC-omikuji-draw-i4-002 ----

const T002 = "TC-omikuji-draw-i4-002 지난 날짜의 결과에는 횟수 숫자 줄이 없고 횟수 없는 뽑기 링크가 있으며 같은 날에는 그날 남은 횟수가 보이고 열어도 기록과 남은 횟수가 바뀌지 않는다";

/** 결과 화면을 `now` 시각으로 그리고 `loadResultView` 를 같은 시각으로 부른다. */
async function renderAt(world: OmikujiTestWorld, now: string, n: string, label: string) {
  world.clock.set(new Date(now));
  const screen = await renderFound(world, TOKEN_A, { day: DAY0, n }, label);
  const view = await expectOk(() => loadResultView(TOKEN_A, DAY0, Number(n) as 1 | 2 | 3, pd(world, TOKEN_A)), `${label} loadResultView`);
  return { screen, view };
}

/** 같은 날 문맥이다: `02.redraw` 가 그날 남은 횟수로 1개이고 `02.redraw_past` 가 없으며 `isPast` 가 거짓이다. */
function expectSameDay(screen: RenderedHtml, view: { isPast?: unknown } | null, label: string): void {
  expect(view?.isPast, `${label} view.isPast`).toBe(false);
  expect(screen.all(k4("02.redraw")), `${label} 02.redraw 개수`).toHaveLength(1);
  expect(screen.text(k4("02.redraw")), `${label} 02.redraw 글`).toBe("다시 뽑기(오늘 2번 남음)");
  expect(screen.all(k4("02.redraw_past")), `${label} 02.redraw_past 개수`).toHaveLength(0);
}

/** 지난 날짜 문맥이다: 횟수 숫자 줄과 `다시 뽑기` 가 없고 숫자 없는 뽑기 링크 하나가 뽑기 화면으로 간다. */
function expectPast(screen: RenderedHtml, label: string): void {
  expect(screen.all(k4("02.redraw")), `${label} 02.redraw 개수`).toHaveLength(0);
  const links = screen.all(k4("02.redraw_past"));
  expect(links, `${label} 02.redraw_past 개수`).toHaveLength(1);
  expect(links[0]?.tagName, `${label} 02.redraw_past 요소`).toBe("A");
  expect(screen.text(k4("02.redraw_past")), `${label} 02.redraw_past 글`).toBe(DRAW_LINK_TEXT);
  expect(pathOf(links[0]?.getAttribute("href") ?? ""), `${label} 02.redraw_past 의 경로`).toBe(DRAW_PATH);
  expect(/\d/.test(screen.text(k4("02.redraw_past"))), `${label} 02.redraw_past 글에 숫자가 있다`).toBe(false);
  const body = screen.bodyText();
  expect(body.match(new RegExp(COUNT_LINE_RE.source, "g")) ?? [], `${label} 화면 글의 횟수 숫자 줄`).toEqual([]);
  expect(countOf(body, "다시 뽑기"), `${label} 화면 글의 「다시 뽑기」 횟수`).toBe(0);
}

/** 그날의 판·풀이·그림이 첫 렌더와 같다. */
function expectSameContent(screen: RenderedHtml, v: NonNullable<ReturnType<typeof verseFor>>, label: string): void {
  expect(screen.text(k4("02.grade_name")), `${label} 02.grade_name 글`).toBe("중흉");
  expect([screen.text(o3("02.sijo_chojang")), screen.text(o3("02.sijo_jungjang")), screen.text(o3("02.sijo_jongjang"))], `${label} 시조 세 줄`).toEqual([norm(v.chojang), norm(v.jungjang), norm(v.jongjang)]);
  expect(screen.text(k4("02.reading")), `${label} 02.reading 글`).toBe(norm(v.reading));
  expect(screen.text(k4("02.today_task")), `${label} 02.today_task 글`).toBe(norm(`오늘 해 볼 일: ${v.todo}`));
  const arts = screen.all(k4("02.result_art"));
  expect(arts, `${label} 02.result_art 개수`).toHaveLength(1);
  expect(arts[0]?.querySelectorAll(`[data-ux-key="${k4("02.ink_art")}"]`).length, `${label} 02.result_art 안 02.ink_art 개수`).toBe(1);
}

describe.each(DB_KINDS)("TC-omikuji-draw-i4-002 지난 날짜의 결과 (%s)", (db: DbKind) => {
  it(`${T002} (${db})`, async () => {
    expect(OMIKUJI_RESULT_COPY_KO.redrawPast, "머리: redrawPast").toBe(DRAW_LINK_TEXT);
    const world = makeWorld(db, T0);
    const r1 = await seed(world, { grade: "junghyung" });
    const verse = verseFor("junghyung", r1.verseNo);
    expect(verse, "기록의 단계·문구 번호로 찾은 글").not.toBeNull();
    const v = verse as NonNullable<typeof verse>;
    const before = (await world.store.listDrawRows()).length;
    const sharesBefore = await world.store.listShareRows();
    const htmls: string[] = [];

    // (1) 같은 날(T0)
    const first = await renderAt(world, T0, "1", "(1) T0");
    htmls.push(first.screen.html);
    expectSameDay(first.screen, first.view, "(1) T0");
    expectSameContent(first.screen, v, "(1) T0");

    // (2) 같은 KST 날짜의 마지막 순간
    const edgeSame = await renderAt(world, T_EDGE_SAME, "1", "(2) T_EDGE_SAME");
    htmls.push(edgeSame.screen.html);
    expectSameDay(edgeSame.screen, edgeSame.view, "(2) T_EDGE_SAME");

    // (3) KST 자정을 넘긴 첫 순간(UTC 날짜는 아직 같다)
    const edgeNext = await renderAt(world, T_EDGE_NEXT, "1", "(3) T_EDGE_NEXT");
    htmls.push(edgeNext.screen.html);
    expect(edgeNext.view?.isPast, "(3) view.isPast").toBe(true);
    expectPast(edgeNext.screen, "(3) T_EDGE_NEXT");
    expectSameContent(edgeNext.screen, v, "(3) T_EDGE_NEXT");

    // (4) 다음 날 낮과 새로고침
    for (const label of ["(4) T1", "(4) T1 새로고침"]) {
      const next = await renderAt(world, T1, "1", label);
      htmls.push(next.screen.html);
      expect(next.view?.isPast, `${label} view.isPast`).toBe(true);
      expectPast(next.screen, label);
      expectSameContent(next.screen, v, label);
      expectNoOldKeys(next.screen, ["02.redraw", "02.grade_name"], label);
    }
    expectNoOldKeys(first.screen, ["02.redraw", "02.grade_name"], "(1) T0");

    // (6) 시계를 T0 로 되돌려 뽑기 화면을 그린다
    world.clock.set(new Date(T0));
    const drawPage = await renderDrawPage(world, TOKEN_A, T0, "(6) 뽑기 화면");
    expect(drawPage.text(old01("remaining")), "(6) old01.remaining 글").toBe("오늘 남은 뽑기 2번");

    expect((await world.store.listDrawRows()).length, "모든 렌더 뒤 기록 행 수").toBe(before);
    const added = (await world.store.listShareRows()).filter((row) => !sharesBefore.some((old) => old.drawId === row.drawId));
    expect(added.length, "늘어난 공유 행 수").toBeLessThanOrEqual(1);
    for (const row of added) expect(row.drawId, "늘어난 공유 행은 r1 의 것이다").toBe(r1.drawId);
    for (const html of htmls) for (const needle of leaks(r1)) expect(html.includes(needle), `렌더 HTML 에 ${needle} 이 새지 않는다`).toBe(false);

    // (5) 남은 횟수가 0 인 지난 날짜: 3회차까지 시드한 새 세계를 T1 에서 그린다
    const spent = makeWorld(db, T0);
    await seed(spent, { grade: "junghyung", drawIndex: 1 });
    await seed(spent, { grade: "daeun", drawIndex: 2 });
    await seed(spent, { grade: "soun", drawIndex: 3 });
    const third = await renderAt(spent, T1, "3", "(5) 3회차 T1");
    expect(third.screen.all(k4("02.redraw_past")), "(5) 02.redraw_past 개수").toHaveLength(1);
    expect(third.screen.all(k4("02.redraw")), "(5) 02.redraw 개수").toHaveLength(0);
    expect(third.screen.bodyText().match(new RegExp(COUNT_LINE_RE.source, "g")) ?? [], "(5) 화면 글의 횟수 숫자 줄").toEqual([]);
  });
});

// ---- TC-omikuji-draw-i4-003 ----

const T003 = "TC-omikuji-draw-i4-003 일곱 단계의 수묵화 파일이 있고 규격에 맞으며 결과 화면의 그림이 그 파일을 가리키고 대체 글이 눈에 보이지 않는다";

/** 테스트 파일에서 `apps/web` 까지 올라가 정한 정적 자산 폴더다. */
const PUBLIC_DIR = fileURLToPath(new URL("../../../apps/web/public", import.meta.url));
const MAX_BYTES = 204_800;

/** 인라인 스타일이나 클래스에 375 보다 큰 고정 픽셀 너비·최소 너비가 있는가. */
function hasWideFixedWidth(el: Element): boolean {
  const style = el.getAttribute("style") ?? "";
  const fromStyle = [...style.matchAll(/(?:^|;)\s*(?:min-)?width\s*:\s*(\d+(?:\.\d+)?)px/g)].map((match) => Number(match[1]));
  const cls = el.getAttribute("class") ?? "";
  const fromClass = [...cls.matchAll(/(?:^|\s)(?:min-)?w-\[(\d+(?:\.\d+)?)px\]/g)].map((match) => Number(match[1]));
  return [...fromStyle, ...fromClass].some((px) => px > 375);
}

/** 그림 틀이 가로세로 2:1 이고 너비가 100% 인가. */
function frameIs2by1Full(frame: Element | null): { ratio: boolean; full: boolean } {
  const style = frame?.getAttribute("style") ?? "";
  const cls = frame?.getAttribute("class") ?? "";
  const ratio = /aspect-ratio\s*:\s*2\s*\/\s*1/.test(style) || /(?:^|\s)aspect-\[2\/1\](?:\s|$)/.test(cls) || /(?:^|\s)aspect-\[2_\/_1\](?:\s|$)/.test(cls);
  const full = /(?:^|;)\s*width\s*:\s*100%/.test(style) || /(?:^|\s)w-full(?:\s|$)/.test(cls);
  return { ratio, full };
}

describe("TC-omikuji-draw-i4-003 수묵화 일곱 장", () => {
  it(`${T003} (sqlite)`, async () => {
    for (const g of GRADES) {
      expect(inkArtSrc(g), `머리: inkArtSrc(${g})`).toBe(inkPathOf(g));
      expect((OMIKUJI_RESULT_COPY_KO.inkAlt as Record<string, string>)[g], `머리: inkAlt.${g}`).toBe(INK_ALT[g]);
    }

    // 파일 규격
    for (const g of GRADES) {
      const file = PUBLIC_DIR + inkPathOf(g);
      const stat = statSync(file, { throwIfNoEntry: false });
      expect(stat?.isFile() ?? false, `${g} 파일 ${inkPathOf(g)} 이 정규 파일이다`).toBe(true);
      const bytes = stat?.isFile() ? new Uint8Array(readFileSync(file)) : new Uint8Array();
      const size = imageSize(bytes);
      expect(size, `${g} 이미지 머리를 읽을 수 있다`).not.toBeNull();
      expect(size?.width ?? 0, `${g} 가로`).toBeGreaterThanOrEqual(1200);
      expect(size?.width, `${g} 가로가 세로의 두 배다(세로 ${size?.height})`).toBe((size?.height ?? 0) * 2);
      expect(bytes.length, `${g} 파일 크기`).toBeLessThanOrEqual(MAX_BYTES);
      expect(size?.alpha, `${g} 투명 바탕(알파)`).toBe(true);
    }
    const inkDir = `${PUBLIC_DIR}/omikuji/ink`;
    const regular = existsSync(inkDir) ? readdirSync(inkDir).filter((name) => statSync(`${inkDir}/${name}`).isFile()) : [];
    expect(regular.sort(), "omikuji/ink 아래 정규 파일").toEqual(GRADES.map((g) => inkPathOf(g).split("/").at(-1)).sort());

    // 결과 화면의 그림
    for (const g of GRADES) {
      const world = makeWorld("sqlite");
      await seed(world, { grade: g as Grade });
      const screen = await renderFound(world, TOKEN_A, { day: DAY0, n: "1" }, `${g} 결과 화면`);
      const arts = screen.all(k4("02.result_art"));
      expect(arts, `${g} 02.result_art 개수`).toHaveLength(1);
      const art = arts[0] as Element;
      const inks = screen.all(k4("02.ink_art"));
      expect(inks, `${g} 02.ink_art 개수`).toHaveLength(1);
      const ink = inks[0] as Element;
      expect(ink.tagName, `${g} 02.ink_art 요소`).toBe("IMG");
      expect(pathOf(ink.getAttribute("src") ?? ""), `${g} 02.ink_art 경로`).toBe(inkPathOf(g));
      expect(ink.getAttribute("alt"), `${g} 02.ink_art alt`).toBe(INK_ALT[g]);
      expect(art.contains(ink), `${g} 02.ink_art 가 02.result_art 안에 있다`).toBe(true);
      expect(countOf(norm(art.textContent ?? ""), INK_ALT[g]), `${g} 02.result_art 글에 나온 대체 글 횟수`).toBe(0);
      const frame = ink.parentElement;
      expect(norm(frame?.textContent ?? ""), `${g} 그림 틀 안의 글`).toBe("");
      const dashed = [art, ...art.querySelectorAll("*")].filter((el) => /(?:^|\s)border-dashed(?:\s|$)/.test(el.getAttribute("class") ?? "") || /dashed/.test(el.getAttribute("style") ?? ""));
      expect(dashed, `${g} 점선 자리표시`).toHaveLength(0);
      expect(frameIs2by1Full(frame), `${g} 02.ink_art 부모 틀의 2:1 비율과 100% 너비`).toEqual({ ratio: true, full: true });
      const chain: Element[] = [];
      for (let el: Element | null = ink; el !== null && el !== art; el = el.parentElement) chain.push(el);
      expect(chain.filter(hasWideFixedWidth).map((el) => el.tagName), `${g} 그림과 그 조상의 375px 넘는 고정 너비`).toEqual([]);
      expect(screen.all(o3("02.ink_art")), `${g} 옛 Key ${o3("02.ink_art")} 개수`).toHaveLength(0);
    }
  });
});
