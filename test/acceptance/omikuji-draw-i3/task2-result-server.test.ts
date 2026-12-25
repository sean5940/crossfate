// @vitest-environment node
/**
 * 결과 화면 서버 인수 시험이다. TC-omikuji-draw-i3-001·005 를 다룬다(oracle: integration).
 * 001 은 같은 요청 키 재시도와 결과 화면 새로고침이 결과·기록·남은 횟수를 바꾸지 않는지 본다.
 * 005 는 기록에 없는 뽑기의 결과 주소가 404 찾을 수 없음 화면을 보이고 단계 이름 없이 뽑기 화면으로 이어지는지 본다.
 * 저장소를 도는 TC 라 `sqlite`·`file` 두 세계에서 같은 단언으로 돌고 이름 끝에 `(sqlite)`·`(file)` 이 붙는다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`REQUEST_KEY_PATTERN`·`OMIKUJI_RESULT_COPY_KO` 의 찾을 수 없음 문구 셋)만 견준다.
 * 결과 화면 진입점은 아직 채워지지 않아 늘 not_found 를 낸다. 그래서 `outcomeOf`·`expectOk` 로 값으로 받고 요소를 쓰기 전에 종류를 단언한다.
 * 결과 라우트 기본 export 는 시험 세계를 `holder` 에 넣고 부른다. 시계를 받지 않으므로 `Date` 만 가짜로 옮긴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { REQUEST_KEY_PATTERN, handleDrawRequest } from "@/server/omikuji/handle-draw";
import type { RandomSource } from "@/server/omikuji/random";
import { createSeededRandom } from "@/test-support/seeded-random";
import { slipContent } from "@/server/omikuji/slip-content";
import { verseFor } from "@/server/omikuji/verses";

import { React, ReactDOMServer } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import { CUTOFF, DAY0, DAY_OLD, DRAW_PATH, GRADES, GRADE_NAMES, PROD_ORIGIN, T0, T_OLD, TOKEN_A, TOKEN_B, key, oldKey, resultPathOf } from "./support/constants";
import { cookieOf, drawReq, expectOk, findSeed, leaks, norm, outcomeOf, pathOf, pd, rk } from "./support/helpers";
import { renderHtml, type RenderedHtml } from "./support/html";
import { holder, resetHolder } from "./support/modules";
import { DB_KINDS, disposeWorlds, makeWorld, seed, type DbKind, type OmikujiTestWorld } from "./support/world";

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

/**
 * 결과 화면 진입점(`resolveOmikujiResultPage`)을 불러 판정 종류와 요소를 낸다.
 * 던지면 단언 실패로 멈춘다. `kind` 를 단언하는 일은 부른 쪽이 한다.
 */
async function resolveResult(world: OmikujiTestWorld, token: string | null, params: { day: string; n: string }, label: string) {
  const page = await import("@/app/[locale]/santong/result/[day]/[n]/page");
  const out = await outcomeOf(() => page.resolveOmikujiResultPage(params, pd(world, token)));
  expect(out.kind, `${label} 결과 화면 진입점 호출 결과`).toBe("value");
  return out.kind === "value" ? out.value : null;
}

/** 결과 화면 진입점이 `found` 를 낸다고 단언하고 그 요소를 HTML 로 읽는다. */
async function renderFound(world: OmikujiTestWorld, token: string | null, day: string, n: number, label: string): Promise<RenderedHtml> {
  const resolved = await resolveResult(world, token, { day, n: String(n) }, label);
  expect(resolved?.kind, `${label} out.kind`).toBe("found");
  const element = await expectOk(() => (resolved as NonNullable<typeof resolved>).element, `${label} 요소`);
  return renderHtml(element);
}

/** 결과 화면 진입점이 `not_found` 를 낸다고 단언하고 그 요소를 HTML 로 읽는다. */
async function renderNotFound(world: OmikujiTestWorld, token: string | null, params: { day: string; n: string }, label: string): Promise<RenderedHtml> {
  const resolved = await resolveResult(world, token, params, label);
  expect(resolved?.kind, `${label} out.kind`).toBe("not_found");
  const element = await expectOk(() => (resolved as NonNullable<typeof resolved>).element, `${label} 요소`);
  return renderHtml(element);
}

// ---- TC-omikuji-draw-i3-001 ----

/** 쪽지 결과 화면의 항목별 풀이 목록 Key 다. */
const ITEM_LIST_KEY = "ux.epic_20261220.02.item_list";

interface Sent {
  status: number;
  body: Record<string, unknown>;
}

/** 요청을 처리기에 보내고 상태와 본문을 낸다. 처리기가 던지면 단언 실패로 멈춘다. */
async function send(world: OmikujiTestWorld, requestKey: string, token: string, random: RandomSource, label: string): Promise<Sent> {
  const handled = await expectOk(() => handleDrawRequest(drawReq({ requestKey, cookie: cookieOf(token) }), { store: world.store, clock: world.clock, random }), `${label} 처리기`);
  return { status: handled.status, body: handled.body as unknown as Record<string, unknown> };
}

/** 응답의 경로 값을 `pathOf` 로 접는다. 문자열이 아니면 빈 글이다. */
function pathText(value: unknown): string {
  return typeof value === "string" ? pathOf(value) : "";
}

/** 뽑기 화면 기본 export(`/santong`)를 그려 「오늘 남은 뽑기」 줄의 글을 낸다. 시각은 `T0` 에 맞춘다. */
async function drawPageRemaining(world: OmikujiTestWorld, token: string, label: string): Promise<string> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(T0));
  holder.world = world;
  holder.token = token;
  const html = await expectOk(async () => {
    const page = (await import("@/app/[locale]/santong/page")) as { default: (props: { params: Promise<unknown> }) => Promise<ReactElement> };
    const element = await page.default({ params: Promise.resolve({ locale: "ko" }) });
    const { I18nProvider } = await import("@/i18n/client");
    const { getMessages, pickClientMessages } = await import("@/i18n/messages");
    const wrapped = React.createElement(I18nProvider, { locale: "ko" as never, messages: pickClientMessages(getMessages("ko").ui) }, element);
    const stream = await ReactDOMServer.renderToReadableStream(wrapped);
    await stream.allReady;
    return new Response(stream).text();
  }, label);
  vi.useRealTimers();
  const rendered = renderHtmlFromText(html);
  return rendered.text(oldKey("01.remaining"));
}

/** 이미 문자열인 HTML 을 `[data-ux-key]` 로 찾을 수 있는 꼴로 읽는다. */
function renderHtmlFromText(html: string): RenderedHtml {
  return renderHtml(React.createElement("div", { dangerouslySetInnerHTML: { __html: html } }));
}

describe.each(DB_KINDS)("TC-omikuji-draw-i3-001 같은 요청 키 재시도와 결과 화면 새로고침 (%s)", (db: DbKind) => {
  it(`TC-omikuji-draw-i3-001 같은 요청 키 재시도와 결과 화면 새로고침은 결과·기록·남은 횟수를 바꾸지 않는다 (${db})`, async () => {
    // 머리 단언
    expect(REQUEST_KEY_PATTERN.test(rk(1)), "머리: rk(1) 이 요청 키 꼴에 맞는다").toBe(true);
    const picked = findSeed();
    expect(picked.found, "머리: 같은 난수를 이어 두 번 불렀을 때 결과가 다른 시드가 1000 안에 있다").toBe(true);

    const world = makeWorld(db);
    const random = createSeededRandom(picked.seed);

    // (1) 첫 요청
    const first = await send(world, rk(1), TOKEN_A, random, "(1)");
    expect(first.status, "(1) 상태").toBe(200);
    expect(first.body.kstDay, "(1) 날짜").toBe(DAY0);
    expect(first.body.drawIndex, "(1) 회차").toBe(1);
    expect(first.body.replay, "(1) 다시 받기 여부").toBe(false);
    expect(pathText(first.body.resultPath), "(1) 결과 경로").toBe(resultPathOf(DAY0, 1));
    // 새 뽑기는 쪽지 표에 쌓인다. 그래서 저장된 기록을 쪽지 조회로 읽는다.
    const slip = await world.store.findSlipByDay(TOKEN_A, DAY0, 1);
    expect(slip, "(1) 저장된 첫 쪽지").not.toBeNull();
    if (slip === null) return;

    // (2) 같은 쿠키·같은 요청 키를 같은 난수로 한 번 더 보낸다
    const again = await send(world, rk(1), TOKEN_A, random, "(2)");
    expect(again.status, "(2) 상태").toBe(200);
    expect([again.body.kstDay, again.body.drawIndex, pathText(again.body.resultPath)], "(2) 날짜·회차·결과 경로가 (1) 과 같다").toEqual([
      first.body.kstDay,
      first.body.drawIndex,
      pathText(first.body.resultPath),
    ]);
    expect(again.body.replay, "(2) 다시 받기 여부").toBe(true);
    expect(Object.keys(first.body).filter((name) => name === "grade" || name === "verseNo"), "(1) 응답 본문의 단계·문구 번호 키").toEqual([]);
    expect(Object.keys(again.body).filter((name) => name === "grade" || name === "verseNo"), "(2) 응답 본문의 단계·문구 번호 키").toEqual([]);
    expect(await world.store.listTokenDraws(TOKEN_A), "(2) 저장된 행").toHaveLength(1);
    expect(await world.store.findSlipByDay(TOKEN_A, DAY0, 1), "(2) 쪽지의 뽑기 ID·단계·시조·줄 번호가 (1) 직후와 같다").toEqual(slip);

    // (4) 뽑기 화면 렌더(TOKEN_A) 를 결과 화면 새로고침 앞에서 한 번
    expect(await drawPageRemaining(world, TOKEN_A, "(4) 새로고침 앞 뽑기 화면"), "(4) 새로고침 앞 남은 횟수").toBe("오늘 남은 뽑기 2번");

    // (3) 결과 화면을 두 번 그린다(새로고침)
    const content = slipContent(slip);
    const one = await renderFound(world, TOKEN_A, DAY0, 1, "(3) 첫 렌더");
    const two = await renderFound(world, TOKEN_A, DAY0, 1, "(3) 새로고침 렌더");
    // 쪽지 결과 화면은 풀이 한 덩어리 자리에 항목별 풀이 목록을 둔다.
    const textKeys = [key("02.grade_name"), key("02.sijo_chojang"), key("02.sijo_jungjang"), key("02.sijo_jongjang"), ITEM_LIST_KEY];
    for (const uxKey of textKeys) {
      expect(one.all(uxKey), `(3) 첫 렌더 ${uxKey} 개수`).toHaveLength(1);
      expect(two.text(uxKey), `(3) 새로고침 ${uxKey} 글이 첫 렌더와 같다`).toBe(one.text(uxKey));
    }
    expect(one.all(key("02.result_art")), "(3) 첫 렌더 결과 그림 개수").toHaveLength(1);
    const artOf = (html: RenderedHtml) => {
      const images = [...(html.first(key("02.result_art"))?.querySelectorAll("img") ?? [])];
      expect(images, "(3) 결과 그림 안의 img 개수").toHaveLength(1);
      return { src: images[0]?.getAttribute("src") ?? "", alt: images[0]?.getAttribute("alt") ?? "" };
    };
    // 쪽지에 적힌 그림 번호와 상관없이 그 등급의 그림 한 장을 쓴다.
    expect(artOf(one).src, "(3) 결과 그림 src 가 기록의 등급 그림이다").toBe(`/omikuji/grade/${slip.grade}.svg`);
    expect(artOf(one).alt.startsWith(`${content.gradeName} 그림: `), `(3) 결과 그림 alt 가 기록의 등급 이름으로 시작한다 (지금 ${artOf(one).alt})`).toBe(true);
    expect(artOf(two), "(3) 결과 그림 src·alt 가 첫 렌더와 같다").toEqual(artOf(one));
    expect(one.text(key("02.grade_name")), "(3) 02.grade_name 글").toBe(content.gradeName);
    expect([one.text(key("02.sijo_chojang")), one.text(key("02.sijo_jungjang")), one.text(key("02.sijo_jongjang"))], "(3) 시조 세 줄").toEqual(content.poem.map(norm));
    expect(content.items, "(3) 기록의 항목 풀이 개수").toHaveLength(10);
    for (const item of content.items) {
      expect(one.all(item.uxKey), `(3) 항목 ${item.label} 개수`).toHaveLength(1);
      expect(one.text(item.uxKey), `(3) 항목 ${item.label} 풀이`).toContain(norm(item.line));
    }
    expect([one.text(key("02.redraw")), two.text(key("02.redraw"))], "(3) 02.redraw 글").toEqual(["다시 뽑기(오늘 2번 남음)", "다시 뽑기(오늘 2번 남음)"]);
    expect(await world.store.listTokenDraws(TOKEN_A), "(3) 렌더 뒤 행").toHaveLength(1);
    expect(await world.store.findSlipByDay(TOKEN_A, DAY0, 1), "(3) 렌더 뒤 쪽지가 (1) 직후와 같다").toEqual(slip);

    // (4) 뽑기 화면 렌더(TOKEN_A) 를 결과 화면 새로고침 뒤에 한 번
    expect(await drawPageRemaining(world, TOKEN_A, "(4) 새로고침 뒤 뽑기 화면"), "(4) 새로고침 뒤 남은 횟수").toBe("오늘 남은 뽑기 2번");
    const needles = leaks(slip);
    for (const [label, html] of [["첫 렌더", one.html], ["새로고침 렌더", two.html]] as const) {
      for (const needle of needles) expect(html.includes(needle), `(4) ${label} HTML 에 ${needle} 이 새지 않는다`).toBe(false);
    }
  });
});

// ---- TC-omikuji-draw-i3-005 ----

const NOT_FOUND_TITLE = "이 뽑기를 찾을 수 없어요";
const NOT_FOUND_MESSAGE = "주소가 잘못됐거나 보관 기간이 지나 지워진 뽑기예요.";
const NOT_FOUND_LINK = "오늘의 운세 뽑으러 가기";

/** 머리: 찾을 수 없음 문구 셋이 구현의 같은 칸과 글자째 같다. */
function expectHead005(): void {
  expect(OMIKUJI_RESULT_COPY_KO.notFoundTitle, "머리: notFoundTitle 문구").toBe(NOT_FOUND_TITLE);
  expect(OMIKUJI_RESULT_COPY_KO.notFoundMessage, "머리: notFoundMessage 문구").toBe(NOT_FOUND_MESSAGE);
  expect(OMIKUJI_RESULT_COPY_KO.notFoundLink, "머리: notFoundLink 문구").toBe(NOT_FOUND_LINK);
}

// 결과 화면의 오류 상태다. 글과 Key 는 TC-epic-20261220-i2-017 과 UX-epic-20261220-i2-02 3절 값이다.
const OPEN_FAIL = "ux.epic_20261220_i2.02.open_fail";
const OPEN_RETRY = "ux.epic_20261220_i2.02.open_retry";
const BACK_TO_DRAW = "ux.epic_20261220_i2.02.back_to_draw";
const OPEN_FAIL_TEXT = "결과를 열지 못했어요. 잠시 뒤 다시 열어 주세요.";
const OPEN_RETRY_TEXT = "다시 열기";
const BACK_TO_DRAW_TEXT = "뽑기 화면으로 가기";

/** 찾을 수 없음 화면이다: 오류 글·다시 열기·뽑기 화면 링크가 있고 옛 화면의 Key·단계 이름·결과 구성 요소가 하나도 없다. */
function expectNotFoundScreen(screen: RenderedHtml, label: string): void {
  for (const [uxKey, text] of [
    [OPEN_FAIL, OPEN_FAIL_TEXT],
    [OPEN_RETRY, OPEN_RETRY_TEXT],
    [BACK_TO_DRAW, BACK_TO_DRAW_TEXT],
  ] as const) {
    expect(screen.all(uxKey), `${label} ${uxKey} 개수`).toHaveLength(1);
    expect(screen.text(uxKey), `${label} ${uxKey} 글`).toBe(text);
  }
  const back = screen.first(BACK_TO_DRAW);
  expect(back?.tagName, `${label} back_to_draw 요소`).toBe("A");
  expect(pathOf(back?.getAttribute("href") ?? ""), `${label} back_to_draw 의 경로`).toBe(DRAW_PATH);
  for (const name of ["02.not_found_title", "02.not_found_message", "02.not_found_link"]) {
    expect(screen.all(key(name)), `${label} 옛 Key ${name} 개수`).toHaveLength(0);
  }
  const body = screen.bodyText();
  for (const grade of GRADES) expect(body.split(GRADE_NAMES[grade]).length - 1, `${label} 화면 글에 나온 단계 이름 ${GRADE_NAMES[grade]} 횟수`).toBe(0);
  for (const name of ["02.grade_name", "02.result_art", "02.reading", "02.save_image", "02.share_box", "02.redraw", "02.main_path"]) {
    expect(screen.all(key(name)), `${label} ${name} 개수`).toHaveLength(0);
  }
  expect(screen.all(ITEM_LIST_KEY), `${label} 항목 풀이 목록 개수`).toHaveLength(0);
}

/** `rp`(보관 기간이 지난 `jungun`)와 `ra`(남길 `daeun`)를 시드한다. 시드 시각은 세계 시계라서 시계를 옮겼다가 `T0` 로 되돌린다. */
async function seedOldAndNew(world: OmikujiTestWorld) {
  world.clock.set(new Date(T_OLD));
  const rp = await seed(world, { grade: "jungun", token: TOKEN_A, kstDay: DAY_OLD, drawIndex: 1 });
  world.clock.set(new Date(T0));
  const ra = await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { rp, ra };
}

/** 결과 라우트 기본 export 를 그 토큰·언어로 부른다. 시계를 받지 않으므로 `Date` 만 `T0` 로 옮긴다. */
async function callDefaultExport(world: OmikujiTestWorld, token: string, params: { locale: string; day: string; n: string }) {
  holder.world = world;
  holder.token = token;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(T0));
  try {
    const page = await import("@/app/[locale]/santong/result/[day]/[n]/page");
    return await outcomeOf(() => page.default({ params: Promise.resolve(params) }));
  } finally {
    vi.useRealTimers();
  }
}

describe.each(DB_KINDS)("TC-omikuji-draw-i3-005 기록에 없는 뽑기의 결과 주소 (%s)", (db: DbKind) => {
  const T005 = "TC-omikuji-draw-i3-005 기록에 없는 뽑기의 결과 주소는 404 찾을 수 없음 화면을 보이고 단계 이름이 없으며 뽑기 화면으로 이어진다";

  it(`${T005} — (가) 토큰이 없으면 찾을 수 없음 화면이다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    await seedOldAndNew(world);

    const screen = await renderNotFound(world, null, { day: DAY0, n: "1" }, "(가) 토큰 없음");

    expectNotFoundScreen(screen, "(가)");
  });

  it(`${T005} — (나) 다른 브라우저의 토큰이면 찾을 수 없음 화면이고 남의 시조가 나오지 않는다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    const { ra } = await seedOldAndNew(world);

    const screen = await renderNotFound(world, TOKEN_B, { day: DAY0, n: "1" }, "(나) 다른 브라우저");

    expectNotFoundScreen(screen, "(나)");
    const verse = verseFor("daeun", ra.verseNo);
    expect(verse, "(나) ra 의 글").not.toBeNull();
    for (const line of [verse?.chojang, verse?.jungjang, verse?.jongjang]) {
      expect(screen.html.split(line ?? "").length - 1, `(나) 렌더 HTML 에 나온 ra 의 시조 줄 「${line}」 횟수`).toBe(0);
    }
  });

  it(`${T005} — (다) 기록 없는 회차면 찾을 수 없음 화면이다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    await seedOldAndNew(world);

    const screen = await renderNotFound(world, TOKEN_A, { day: DAY0, n: "3" }, "(다) 기록 없는 회차");

    expectNotFoundScreen(screen, "(다)");
  });

  it(`${T005} — (라) 보관 기간 뒤 지운 뽑기는 찾을 수 없음 화면이고 남길 뽑기는 그대로다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    const { rp, ra } = await seedOldAndNew(world);

    await world.store.purgeIssuedBefore(CUTOFF);
    const rows = await world.store.listDrawRows();
    expect(rows.filter((row) => row.drawId === rp.drawId), "(라) 직후 rp 행").toHaveLength(0);
    expect(rows.filter((row) => row.drawId === ra.drawId), "(라) 직후 ra 행").toHaveLength(1);
    const screen = await renderNotFound(world, TOKEN_A, { day: DAY_OLD, n: "1" }, "(라) 지운 뽑기");

    expectNotFoundScreen(screen, "(라)");
  });

  it(`${T005} — (마) 날짜나 회차 꼴이 틀리면 찾을 수 없음 화면이다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    await seedOldAndNew(world);

    for (const params of [
      { day: "2026-13-40", n: "1" },
      { day: DAY0, n: "4" },
    ]) {
      const screen = await renderNotFound(world, TOKEN_A, params, `(마) ${params.day} ${params.n}`);
      expectNotFoundScreen(screen, `(마) ${params.day} ${params.n}`);
    }
  });

  it(`${T005} — (바) 기본 export 는 다른 토큰·산통 화면이 없는 언어에서 404 로 끝나고 404 화면이 같은 문구를 그린다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    await seedOldAndNew(world);

    const otherBrowser = await callDefaultExport(world, TOKEN_B, { locale: "ko", day: DAY0, n: "1" });
    const otherLocale = await callDefaultExport(world, TOKEN_A, { locale: "th", day: DAY0, n: "1" });
    expect([otherBrowser.kind, otherLocale.kind], "(바) 두 호출의 결과 종류").toEqual(["not_found", "not_found"]);
    const notFound = await import("@/app/[locale]/santong/result/[day]/[n]/not-found");
    const element = await expectOk(() => React.createElement(notFound.default), "(바) not-found 요소");
    const screen = renderHtml(element);

    expectNotFoundScreen(screen, "(바) not-found.tsx");
  });

  it(`${T005} — 모든 경우를 거친 뒤 행은 지운 하나만 줄고 공유 행은 늘지 않으며 남길 뽑기는 대운으로 그려진다 (${db})`, async () => {
    expectHead005();
    const world = makeWorld(db);
    await seedOldAndNew(world);
    const before = (await world.store.listDrawRows()).length;
    const sharesBefore = (await world.store.listShareRows()).length;

    for (const [token, params] of [
      [null, { day: DAY0, n: "1" }],
      [TOKEN_B, { day: DAY0, n: "1" }],
      [TOKEN_A, { day: DAY0, n: "3" }],
    ] as const) {
      const resolved = await resolveResult(world, token, params, `경우 ${token ?? "토큰 없음"} ${params.day} ${params.n}`);
      expect(resolved?.kind, `경우 ${token ?? "토큰 없음"} ${params.day} ${params.n} out.kind`).toBe("not_found");
    }
    await world.store.purgeIssuedBefore(CUTOFF);
    const purged = await resolveResult(world, TOKEN_A, { day: DAY_OLD, n: "1" }, "지운 뽑기");
    expect(purged?.kind, "지운 뽑기 out.kind").toBe("not_found");
    for (const params of [
      { day: "2026-13-40", n: "1" },
      { day: DAY0, n: "4" },
    ]) {
      const resolved = await resolveResult(world, TOKEN_A, params, `꼴이 틀린 ${params.day} ${params.n}`);
      expect(resolved?.kind, `꼴이 틀린 ${params.day} ${params.n} out.kind`).toBe("not_found");
    }
    const redirected = await callDefaultExport(world, TOKEN_B, { locale: "ko", day: DAY0, n: "1" });
    expect(redirected.kind, "기본 export 호출 결과가 리디렉트가 아니다").not.toBe("redirect");

    expect((await world.store.listDrawRows()).length, "모든 경우 뒤 행 수").toBe(before - 1);
    expect((await world.store.listShareRows()).length, "모든 경우 뒤 공유 행 수").toBe(sharesBefore);

    const control = await renderFound(world, TOKEN_A, DAY0, 1, "대조 호출");
    expect(control.text(key("02.grade_name")), "대조 호출의 02.grade_name 글").toBe("대운");
  });
});
