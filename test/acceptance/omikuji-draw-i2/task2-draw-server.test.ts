// @vitest-environment node
/**
 * 뽑기 서버 인수 시험이다. TC-omikuji-draw-i2-001·006·018 을 다룬다(oracle: integration).
 * 001 은 같은 요청 키 재시도와 결과 화면 새로고침이 결과·기록·남은 횟수를 바꾸지 않는지,
 * 006 은 같은 뽑기의 공유 ID 가 몇 번을 그려도 같고 뽑기마다 따로인지,
 * 018 은 omikuji_draw 의 visit 판정이 앞 증분 규칙 그대로인지 본다.
 * 저장소를 도는 시험은 `sqlite`·`file` 두 세계에서 같은 단언으로 돌고 이름 끝에 `(sqlite)`·`(file)` 이 붙는다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`REQUEST_KEY_PATTERN`·`SHARE_ID_*`·결과 화면 문구 상수)만 구현과 견준다.
 * 결과 화면은 아직 채워지지 않은 진입점이라 던지지 않게 `expectOk` 로 받고, 본문 단언에서 assertion 으로 멈춘다.
 * 시계를 받지 않는 진입점(뽑기 화면 기본 export)은 `vi.useFakeTimers({ toFake: ['Date'] })` 로 시각을 옮긴다.
 */

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_VISITS } from "@/server/omikuji/grades";
import { REQUEST_KEY_PATTERN, handleDrawRequest } from "@/server/omikuji/handle-draw";
import { omikujiSharePath, omikujiShareUrl } from "@/server/omikuji/paths";
import { createSeededRandom, type RandomSource } from "@/server/omikuji/random";
import { SHARE_ID_LENGTH, SHARE_ID_PATTERN, newShareId } from "@/server/omikuji/share-id";
import { verseFor } from "@/server/omikuji/verses";
import { RETURN_WINDOW_DAYS, drawVisit } from "@/server/omikuji/visit";

import { React, ReactDOMServer } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import {
  DAY0,
  GRADE_NAMES,
  PROD_ORIGIN,
  SHARE_ID_RE,
  T0,
  TOKEN_A,
  TOKEN_B,
  key,
  oldKey,
  resultPathOf,
} from "./support/constants";
import { cookieOf, drawReq, leaks, norm, pathOf, pd, rk } from "./support/helpers";
import { renderHtml } from "./support/html";
import { holder, resetHolder } from "./support/modules";
import { dayPlus, expectOk, findSeed, kstTime } from "./support/task2";
import { DB_KINDS, disposeWorlds, makeWorld, seed, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
// 뽑기 화면 기본 export 가 뽑기 패널을 서버에서 그리므로 `useRouter` 가 앱 라우터 없이 불려도 서도록 바꾼다.
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/omikuji",
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
vi.mock("@/server/omikuji/burn-store", async (importOriginal) => (await import("./support/modules")).burnStoreModule(await importOriginal<object>()));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetHolder();
  disposeWorlds();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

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

/** 뽑기 화면 기본 export(`/omikuji`)를 `TOKEN_A` 쿠키로 그려 HTML 문서로 읽는다. 시각은 `T0` 에 맞춘다. */
async function renderDrawPage(world: OmikujiTestWorld, token: string, label: string): Promise<ReturnType<typeof renderHtml>> {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(T0));
  holder.world = world;
  holder.token = token;
  const html = await expectOk(async () => {
    const page = (await import("@/app/[locale]/omikuji/page")) as { default: (props: { params: Promise<unknown> }) => Promise<ReactElement> };
    const element = await page.default({ params: Promise.resolve({ locale: "ko" }) });
    const { I18nProvider } = await import("@/i18n/client");
    const { getMessages, pickClientMessages } = await import("@/i18n/messages");
    const wrapped = React.createElement(I18nProvider, { locale: "ko" as never, messages: pickClientMessages(getMessages("ko").ui) }, element);
    const stream = await ReactDOMServer.renderToReadableStream(wrapped);
    await stream.allReady;
    return new Response(stream).text();
  }, label);
  vi.useRealTimers();
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const all = (k: string): Element[] => [...doc.querySelectorAll(`[data-ux-key="${k}"]`)];
  return {
    html,
    doc,
    all,
    first: (k) => all(k)[0] ?? null,
    text: (k) => norm(all(k)[0]?.textContent ?? ""),
    keys: () => [...doc.querySelectorAll("[data-ux-key]")].map((node) => node.getAttribute("data-ux-key") ?? ""),
    bodyText: () => norm(doc.body.textContent ?? ""),
    scriptSrcs: () => [],
    close: () => dom.window.close(),
  };
}

/** 결과 화면 진입점(`renderOmikujiResultPage`)을 그려 HTML 문서로 읽는다. 던지면 단언 실패로 멈춘다. */
async function renderResult(world: OmikujiTestWorld, day: string, n: number, label: string): Promise<ReturnType<typeof renderHtml>> {
  const element = await expectOk(async () => {
    const page = await import("@/app/[locale]/omikuji/result/[day]/[n]/page");
    return page.renderOmikujiResultPage({ locale: "ko", day, n: String(n) }, pd(world, TOKEN_A, "pay"));
  }, label);
  return renderHtml(element);
}

describe("TC-omikuji-draw-i2-001 같은 요청 키 재시도와 결과 화면 새로고침", () => {
  for (const db of DB_KINDS) {
    it(`TC-omikuji-draw-i2-001 같은 요청 키 재시도와 결과 화면 새로고침은 결과·기록·남은 횟수를 바꾸지 않는다 (${db})`, async () => {
      // 머리 단언
      expect(REQUEST_KEY_PATTERN.test(rk(1)), "머리: rk(1) 이 요청 키 꼴에 맞는다").toBe(true);
      expect(OMIKUJI_RESULT_COPY_KO.redraw(2), "머리: 다시 뽑기 문구").toBe("다시 뽑기(오늘 2번 남음)");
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
      const rowAfterFirst = (await world.store.listDrawRows())[0];
      expect(rowAfterFirst, "(1) 저장된 첫 행").toBeDefined();

      // (2) 같은 쿠키·같은 요청 키를 같은 난수로 한 번 더 보낸다
      const again = await send(world, rk(1), TOKEN_A, random, "(2)");
      expect(again.status, "(2) 상태").toBe(200);
      expect([again.body.kstDay, again.body.drawIndex, pathText(again.body.resultPath)], "(2) 날짜·회차·결과 경로가 (1) 과 같다").toEqual([
        first.body.kstDay,
        first.body.drawIndex,
        pathText(first.body.resultPath),
      ]);
      expect(again.body.replay, "(2) 다시 받기 여부").toBe(true);
      expect(Object.keys(again.body).filter((name) => name === "grade" || name === "verseNo"), "(2) 응답 본문의 단계·문구 번호 키").toEqual([]);
      expect(Object.keys(first.body).filter((name) => name === "grade" || name === "verseNo"), "(1) 응답 본문의 단계·문구 번호 키").toEqual([]);
      const rows = await world.store.listDrawRows();
      expect(rows, "(2) 저장된 행").toHaveLength(1);
      expect([rows[0]?.grade, rows[0]?.verseNo], "(2) 행의 단계와 문구 번호가 (1) 직후와 같다").toEqual([rowAfterFirst?.grade, rowAfterFirst?.verseNo]);

      // (4) 뽑기 화면 렌더(TOKEN_A) 를 결과 화면 새로고침 앞에서 한 번
      const drawBefore = await renderDrawPage(world, TOKEN_A, "(4) 새로고침 앞 뽑기 화면");
      expect(drawBefore.text(oldKey("01.remaining")), "(4) 새로고침 앞 남은 횟수").toBe("오늘 남은 뽑기 2번");

      // (3) 결과 화면을 두 번 그린다(새로고침)
      const row = rows[0];
      const verse = row === undefined ? null : verseFor(row.grade, row.verseNo);
      expect(verse, "(3) 행의 단계·문구 번호로 찾은 글").not.toBeNull();
      const one = await renderResult(world, DAY0, 1, "(3) 첫 렌더");
      const two = await renderResult(world, DAY0, 1, "(3) 새로고침 렌더");
      const textKeys = ["02.grade_name", "02.sijo_chojang", "02.sijo_jungjang", "02.sijo_jongjang", "02.reading"] as const;
      for (const name of textKeys) {
        expect(one.all(key(name)), `(3) 첫 렌더 ${name} 개수`).toHaveLength(1);
        expect(two.text(key(name)), `(3) 새로고침 ${name} 글이 첫 렌더와 같다`).toBe(one.text(key(name)));
      }
      expect(one.all(key("02.ink_art")), "(3) 첫 렌더 수묵화 개수").toHaveLength(1);
      expect([two.first(key("02.ink_art"))?.getAttribute("src"), two.first(key("02.ink_art"))?.getAttribute("alt")], "(3) 수묵화 src·alt 가 첫 렌더와 같다").toEqual([
        one.first(key("02.ink_art"))?.getAttribute("src"),
        one.first(key("02.ink_art"))?.getAttribute("alt"),
      ]);
      const v = verse as NonNullable<typeof verse>;
      expect(one.text(key("02.grade_name")), "(3) 02.grade_name 글").toBe(row === undefined ? "" : GRADE_NAMES[row.grade]);
      expect([one.text(key("02.sijo_chojang")), one.text(key("02.sijo_jungjang")), one.text(key("02.sijo_jongjang"))], "(3) 시조 세 줄").toEqual([norm(v.chojang), norm(v.jungjang), norm(v.jongjang)]);
      expect(one.text(key("02.reading")), "(3) 02.reading 글").toBe(norm(v.reading));
      expect([one.text(key("02.redraw")), two.text(key("02.redraw"))], "(3) 02.redraw 글").toEqual(["다시 뽑기(오늘 2번 남음)", "다시 뽑기(오늘 2번 남음)"]);
      expect(await world.store.listDrawRows(), "(3) 렌더 뒤 행").toHaveLength(1);

      // (4) 뽑기 화면 렌더(TOKEN_A) 를 결과 화면 새로고침 뒤에 한 번
      const drawAfter = await renderDrawPage(world, TOKEN_A, "(4) 새로고침 뒤 뽑기 화면");
      expect(drawAfter.text(oldKey("01.remaining")), "(4) 새로고침 뒤 남은 횟수").toBe("오늘 남은 뽑기 2번");
      const needles = row === undefined ? [] : leaks(row);
      for (const [label, html] of [["첫 렌더", one.html], ["새로고침 렌더", two.html]] as const) {
        for (const needle of needles) expect(html.includes(needle), `(4) ${label} HTML 에 ${needle} 이 새지 않는다`).toBe(false);
      }
    });
  }
});

describe("TC-omikuji-draw-i2-006 공유 ID", () => {
  for (const db of DB_KINDS) {
    it(`TC-omikuji-draw-i2-006 같은 뽑기는 몇 번·동시에 그려도 같은 공유 ID 이고 뽑기마다 따로이며 공유 주소는 utm 을 단 공유 페이지 주소다 (${db})`, async () => {
      // 머리 단언
      expect(SHARE_ID_LENGTH, "머리: SHARE_ID_LENGTH").toBe(12);
      expect(SHARE_ID_PATTERN.source, "머리: SHARE_ID_PATTERN").toBe(SHARE_ID_RE.source);

      const world = makeWorld(db);
      const r1 = await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
      const r2 = await seed(world, { grade: "daeun", token: TOKEN_A, kstDay: DAY0, drawIndex: 2, verseNo: r1.verseNo });
      const r3 = await seed(world, { grade: "sohyung", token: TOKEN_B, kstDay: DAY0, drawIndex: 1 });

      // (1) newShareId 를 1000번 부른다
      const minted = Array.from({ length: 1000 }, () => newShareId());
      expect(minted.filter((id) => !SHARE_ID_RE.test(id)), "(1) 꼴에 맞지 않는 ID").toEqual([]);
      expect(new Set(minted).size, "(1) 서로 다른 ID 수").toBe(1000);

      // (2) 같은 뽑기에 차례로 두 번, 이어서 동시에 다섯 번
      const sequential = [await world.store.ensureShareId(r1.drawId, newShareId), await world.store.ensureShareId(r1.drawId, newShareId)];
      const parallel = await Promise.all(Array.from({ length: 5 }, () => world.store.ensureShareId(r1.drawId, newShareId)));
      const id1 = sequential[0] ?? "";
      expect([...sequential, ...parallel], "(2) 일곱 반환값").toEqual(Array(7).fill(id1));
      expect(id1, "(2) 공유 ID 꼴").toMatch(SHARE_ID_RE);
      expect((await world.store.listShareRows()).filter((row) => row.drawId === r1.drawId), "(2) r1 의 공유 행").toHaveLength(1);

      // (3) 같은 단계·같은 글이어도 뽑기마다 따로다
      const id2 = await world.store.ensureShareId(r2.drawId, newShareId);
      const id3 = await world.store.ensureShareId(r3.drawId, newShareId);
      expect(new Set([id1, id2, id3]).size, "(3) 세 ID 가 모두 다르다").toBe(3);
      for (const id of [id1, id2, id3]) {
        for (const needle of [TOKEN_A, TOKEN_B, r1.drawId, r2.drawId, r3.drawId]) expect(id.includes(needle), `(3) ${id} 가 ${needle} 을 담지 않는다`).toBe(false);
      }

      // (4) 충돌 주입: 이미 r1 이 가진 ID 를 먼저 내고 그다음부터 새 ID 를 낸다
      const r4 = await seed(world, { grade: "botong", token: TOKEN_A, kstDay: DAY0, drawIndex: 3 });
      let calls = 0;
      const collide = (): string => {
        calls += 1;
        return calls === 1 ? id1 : newShareId();
      };
      const id4 = await world.store.ensureShareId(r4.drawId, collide);
      expect(id4, "(4) 충돌한 뒤 받은 ID 가 id1 과 다르다").not.toBe(id1);
      expect(id4, "(4) 받은 ID 꼴").toMatch(SHARE_ID_RE);
      expect((await world.store.listShareRows()).find((row) => row.drawId === r1.drawId)?.shareId, "(4) r1 행의 ID 는 그대로다").toBe(id1);

      // (5) 결과 화면 보기가 같은 ID 를 낸다
      const { loadResultView } = await import("@/server/omikuji/result-view");
      const view = await expectOk(() => loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A, "pay")), "(5) loadResultView");
      expect(view, "(5) 결과 보기").not.toBeNull();
      expect(view?.shareId, "(5) view.shareId").toBe(id1);

      // (6) 공유 주소
      const url = new URL(omikujiShareUrl(PROD_ORIGIN, id1));
      expect([url.origin, url.pathname, url.searchParams.get("utm_source")], "(6) 공유 주소의 origin·경로·utm_source").toEqual([PROD_ORIGIN, `/omikuji/s/${id1}`, "omikuji_share"]);
      for (const needle of leaks(r1)) expect(url.href.includes(needle), `(6) 공유 주소에 ${needle} 이 새지 않는다`).toBe(false);
      expect(omikujiSharePath(id1), "(6) omikujiSharePath").toBe(`/omikuji/s/${id1}`);
    });
  }
});

describe("TC-omikuji-draw-i2-018 omikuji_draw 의 visit", () => {
  /** `DAY0` 에서 k 일 뒤의 날짜다. */
  const d = (k: number): string => dayPlus(DAY0, k);
  const at = (k: number, drawIndex: 1 | 2 | 3) => ({ kstDay: d(k), drawIndex });
  const TITLE = "TC-omikuji-draw-i2-018 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다";

  /** 머리 단언이다. 방문 구분 목록과 돌아옴 창 길이가 앞 증분 값 그대로다. */
  function expectHead(): void {
    expect([...OMIKUJI_VISITS], "머리: OMIKUJI_VISITS").toEqual(["first", "return", "repeat"]);
    expect(RETURN_WINDOW_DAYS, "머리: RETURN_WINDOW_DAYS").toBe(7);
  }

  it(`${TITLE} (순수 함수)`, () => {
    expectHead();

    const table = [
      { history: [], current: at(0, 1) },
      { history: [at(0, 1)], current: at(0, 2) },
      { history: [at(0, 1)], current: at(1, 1) },
      { history: [at(0, 1)], current: at(7, 1) },
      { history: [at(0, 1)], current: at(8, 1) },
      { history: [at(0, 1), at(2, 1)], current: at(5, 1) },
    ];

    expect(
      table.map((row) => drawVisit(row.history, row.current)),
      "drawVisit 여섯 줄",
    ).toEqual(["first", "repeat", "return", "return", "repeat", "repeat"]);
  });

  for (const db of DB_KINDS) {
    it(`${TITLE} (${db})`, async () => {
      expectHead();

      const world = makeWorld(db);
      const random = createSeededRandom(18);
      const times: ReadonlyArray<[number, number]> = [
        [0, 9],
        [0, 10],
        [3, 9],
        [5, 9],
      ];
      const visits: unknown[] = [];
      for (const [index, [k, hour]] of times.entries()) {
        world.clock.set(new Date(kstTime(d(k), hour)));
        const sent = await send(world, rk(index + 1), TOKEN_A, random, `(2) t(${k},${hour})`);
        expect(sent.status, `(2) t(${k},${hour}) 상태`).toBe(200);
        visits.push(sent.body.visit);
      }

      expect(visits, "(2) 응답 visit").toEqual(["first", "repeat", "return", "repeat"]);
    });
  }
});
