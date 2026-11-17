// @vitest-environment node
/**
 * 뽑기 서버 인수 테스트(TC-omikuji-draw-003·007·013, TASK-1 이 채우는 서버 쪽).
 * 003 은 하루 3번 한도와 쿠키·동시 요청·뽑기 화면 남은 횟수, 007 은 단계 비율·본문 무시·기록 칸, 013 은 omikuji_draw 의 visit 판정을 본다.
 * 저장소를 도는 단계는 `STORE_KINDS` 로 d1·file 두 `it` 를 만들고 저장소와 무관한 단계는 `it` 하나다.
 * 머리 단언은 TASK-0a 가 채운 값만 견주고 TASK-1 이 채울 값(`kstDayDiff` 등)은 본문 단언에 둔다.
 * 던질 수 있는 호출은 `settle` 로 받아 값으로 견주고 없는 값은 `?.` 로 읽어 기대값과 다른 값으로 비교되게 한다.
 */

import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { OMIKUJI_DRAW_COLUMNS, type DrawStore } from "@/server/omikuji/draw-store";
import { OMIKUJI_GRADES, OMIKUJI_GRADE_WEIGHTS, OMIKUJI_VISITS } from "@/server/omikuji/grades";
import { REQUEST_KEY_PATTERN, handleDrawRequest } from "@/server/omikuji/handle-draw";
import { createSeededRandom, drawOutcome, type RandomSource } from "@/server/omikuji/random";
import { DRAW_TOKEN_COOKIE, readDrawToken } from "@/server/omikuji/token";
import { verseFor } from "@/server/omikuji/verses";
import { RETURN_WINDOW_DAYS, drawVisit, kstDayDiff } from "@/server/omikuji/visit";

import { React, ReactDOMServer } from "../open-to-unlock/support/web-modules";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";
import {
  BAD_TOKEN,
  DAY0,
  DAY1,
  EXPECTED_SHARE,
  GRADES,
  K,
  PROD_ORIGIN,
  T0,
  T_LAST,
  T_NEXT,
  TOKEN_A,
  TOKEN_B,
  TOKEN_COOKIE,
  TOKEN_RE,
  remainingLine,
  resultPathOf,
  type Grade,
} from "./support/constants";
import {
  STORE_KINDS,
  clockAt,
  cookieValueOf,
  dayPlus,
  describeError,
  drawHolder,
  drawReq,
  freezeNow,
  kstTime,
  makeStore,
  norm,
  pathOf,
  resetDrawHolder,
  rk,
  seedRecord,
  seedStore,
  settle,
  stubProdOrigin,
  unfreezeNow,
  type DrawReqOptions,
  type MadeStore,
  type StoreKind,
} from "./support/helpers";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/helpers")).nextHeadersCookieModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/helpers")).holderDrawStoreModule(await importOriginal<object>()));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const DRAW_PAGE = "apps/web/app/[locale]/omikuji/page.tsx";

/** 기록 칸이다(테스트 안 독립 상수). */
const COLUMNS = ["draw_id", "request_key", "draw_token", "kst_day", "draw_index", "grade", "verse_no", "issued_at"] as const;
/** `DrawRecord` 키를 표의 칸 이름으로 바꾸는 표다. */
const KEY_TO_COLUMN: Readonly<Record<string, string>> = {
  drawId: "draw_id",
  requestKey: "request_key",
  token: "draw_token",
  kstDay: "kst_day",
  drawIndex: "draw_index",
  grade: "grade",
  verseNo: "verse_no",
  issuedAt: "issued_at",
};
const FORBIDDEN_COLUMN = /ip|sensor|accel|rotation|birth|wish|input/i;
const CLIENT_IP = "203.0.113.7";
const SHARE_SAMPLE = 100_000;

const madeStores: MadeStore[] = [];

async function makeTracked(kind: StoreKind): Promise<MadeStore> {
  const made = await makeStore(kind);
  madeStores.push(made);
  return made;
}

afterEach(async () => {
  for (const made of madeStores.splice(0)) await made.dispose();
  resetDrawHolder();
  resetRequestHost();
  unfreezeNow();
  vi.unstubAllEnvs();
});

interface Sent {
  status: number;
  body: Record<string, unknown>;
  setCookie: string | null;
}

/** 요청을 처리기에 보내고 상태·본문·쿠키 글을 낸다. 처리기가 던지면 assertion 실패로 멈춘다. */
async function send(store: DrawStore, iso: string, options: DrawReqOptions, random: RandomSource, label: string): Promise<Sent> {
  const result = await settle(() => handleDrawRequest(drawReq(options), { store, clock: clockAt(iso), random }));
  expect(result.ok, `${label} 처리기가 던지지 않는다: ${result.ok ? "" : describeError(result.error)}`).toBe(true);
  const value = result.ok ? result.value : null;
  return { status: value?.status ?? 0, body: (value?.body ?? {}) as Record<string, unknown>, setCookie: value?.setCookie ?? null };
}

/** 응답의 경로 값을 `pathOf` 로 접는다. 문자열이 아니면 빈 글이다. */
function pathText(value: unknown): string {
  return typeof value === "string" ? pathOf(value) : "";
}

async function rowsOf(store: DrawStore, token: string, kstDay?: string) {
  return (await store.listDrawRows()).filter((row) => row.token === token && (kstDay === undefined || row.kstDay === kstDay));
}

/** 요소를 `data-ux-key` 로 찾는다. 없으면 빈 배열이다. */
function byKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** 페이지 기본 export 를 `params` 로 불러 문구 공급자로 감싸 HTML 로 렌더한다. 던지면 그대로 던진다. */
async function renderRoute(modulePath: string, params: Record<string, string>): Promise<string> {
  const pageModule = (await import(/* @vite-ignore */ resolve(REPO_ROOT, modulePath))) as {
    default: (props: { params: Promise<unknown> }) => Promise<ReactElement> | ReactElement;
  };
  const element = await pageModule.default({ params: Promise.resolve(params) });
  const { I18nProvider } = await import("@/i18n/client");
  const { getMessages, pickClientMessages } = await import("@/i18n/messages");
  const wrapped = React.createElement(I18nProvider, { locale: "ko" as never, messages: pickClientMessages(getMessages("ko").ui) }, element);
  const stream = await ReactDOMServer.renderToReadableStream(wrapped);
  await stream.allReady;
  return new Response(stream).text();
}

/** 렌더가 던지지 않는다고 단언하고 HTML 을 낸다. 던졌으면 빈 글이다. */
async function renderOk(params: Record<string, string>, label: string): Promise<string> {
  const rendered = await settle(() => renderRoute(DRAW_PAGE, params));
  expect(rendered.ok, `${label} 렌더가 던지지 않는다: ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

function expectIssued(sent: Sent, want: { kstDay: string; drawIndex: number; remaining: number }, label: string): void {
  expect(sent.status, `${label} 상태`).toBe(200);
  expect(sent.body.status, `${label} 응답 종류`).toBe("issued");
  expect(sent.body.kstDay, `${label} 날짜`).toBe(want.kstDay);
  expect(sent.body.drawIndex, `${label} 회차`).toBe(want.drawIndex);
  expect(sent.body.remaining, `${label} 남은 횟수`).toBe(want.remaining);
  expect(sent.body.replay, `${label} 다시 받기 여부`).toBe(false);
  expect(pathText(sent.body.resultPath), `${label} 결과 경로`).toBe(resultPathOf(want.kstDay, want.drawIndex));
  expect(cookieValueOf(sent.setCookie), `${label} 쿠키 값`).toBe(TOKEN_A);
}

function expectExhausted(sent: Sent, lastIndex: number, label: string): void {
  expect(sent.status, `${label} 상태`).toBe(409);
  expect(sent.body.status, `${label} 응답 종류`).toBe("exhausted");
  expect(sent.body.kstDay, `${label} 날짜`).toBe(DAY0);
  expect(sent.body.remaining, `${label} 남은 횟수`).toBe(0);
  expect(pathText(sent.body.lastResultPath), `${label} 마지막 결과 경로`).toBe(resultPathOf(DAY0, lastIndex));
  expect(cookieValueOf(sent.setCookie), `${label} 쿠키 값`).toBe(TOKEN_A);
}

describe("TC-omikuji-draw-003 하루 3번 한도", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-omikuji-draw-003 같은 토큰은 KST 같은 날짜에 3번까지 받고 넷째는 소진이며 다음 날 0시에 다시 3번이고 토큰 없는 요청은 새 토큰으로 3에서 센다 (${kind})`, async () => {
      expect(DRAW_TOKEN_COOKIE).toBe("omikuji_token");
      expect(readDrawToken(`omikuji_token=${BAD_TOKEN}`)).toBeNull();
      expect(REQUEST_KEY_PATTERN.test(rk(1))).toBe(true);

      const made = await makeTracked(kind);
      const random = createSeededRandom(11);
      const cookieA = `${TOKEN_COOKIE}=${TOKEN_A}`;

      // (1) 같은 날 같은 토큰으로 넷을 보낸다.
      for (const n of [1, 2, 3]) {
        const sent = await send(made.store, T0, { requestKey: rk(n), cookie: cookieA }, random, `(1) rk(${n})`);
        expectIssued(sent, { kstDay: DAY0, drawIndex: n, remaining: 3 - n }, `(1) rk(${n})`);
      }
      expectExhausted(await send(made.store, T0, { requestKey: rk(4), cookie: cookieA }, random, "(1) rk(4)"), 3, "(1) 넷째");
      expect(await rowsOf(made.store, TOKEN_A, DAY0), "(1) TOKEN_A 의 DAY0 행").toHaveLength(3);

      // (2) KST 같은 날 23:59:59.999 에도 소진이다.
      const last = await send(made.store, T_LAST, { requestKey: rk(5), cookie: cookieA }, random, "(2) rk(5)");
      expect(last.status, "(2) 상태").toBe(409);
      expect(await rowsOf(made.store, TOKEN_A, DAY0), "(2) TOKEN_A 의 DAY0 행").toHaveLength(3);

      // (3) 다음 날 0시에는 같은 토큰으로 다시 3번이다.
      for (const n of [1, 2, 3]) {
        const sent = await send(made.store, T_NEXT, { requestKey: rk(5 + n), cookie: cookieA }, random, `(3) rk(${5 + n})`);
        expect(sent.status, `(3) rk(${5 + n}) 상태`).toBe(200);
        expect(sent.body.status, `(3) rk(${5 + n}) 응답 종류`).toBe("issued");
        expect(sent.body.kstDay, `(3) rk(${5 + n}) 날짜`).toBe(DAY1);
        expect(sent.body.drawIndex, `(3) rk(${5 + n}) 회차`).toBe(n);
      }
      const nextFourth = await send(made.store, T_NEXT, { requestKey: rk(9), cookie: cookieA }, random, "(3) rk(9)");
      expect(nextFourth.status, "(3) 넷째 상태").toBe(409);
      expect(await rowsOf(made.store, TOKEN_A, DAY1), "(3) TOKEN_A 의 DAY1 행").toHaveLength(3);

      // (4) 쿠키가 없거나 꼴이 틀리면 새 토큰으로 3에서 센다.
      const rowsBefore = (await rowsOf(made.store, TOKEN_A)).length;
      const withoutCookie = await send(made.store, T0, { requestKey: rk(10) }, random, "(4) rk(10)");
      const withBadCookie = await send(made.store, T0, { requestKey: rk(11), cookie: `${TOKEN_COOKIE}=${BAD_TOKEN}` }, random, "(4) rk(11)");
      const newTokens: string[] = [];
      for (const [label, sent] of [["쿠키 없음", withoutCookie], ["꼴이 틀린 토큰", withBadCookie]] as const) {
        expect(sent.status, `(4) ${label} 상태`).toBe(200);
        expect(sent.body.drawIndex, `(4) ${label} 회차`).toBe(1);
        expect(sent.body.remaining, `(4) ${label} 남은 횟수`).toBe(2);
        const value = cookieValueOf(sent.setCookie);
        expect(TOKEN_RE.test(value), `(4) ${label} 쿠키 값 꼴`).toBe(true);
        expect([TOKEN_A, BAD_TOKEN].includes(value), `(4) ${label} 쿠키 값이 옛 토큰이 아니다`).toBe(false);
        newTokens.push(value);
      }
      expect(newTokens[0], "(4) 두 새 토큰이 서로 다르다").not.toBe(newTokens[1]);
      expect((await rowsOf(made.store, TOKEN_A)).length, "(4) TOKEN_A 의 행 수").toBe(rowsBefore);

      // (5) 새 저장소에서 하루 2번을 쓴 토큰이 동시에 둘을 보낸다.
      const second = await makeTracked(kind);
      await seedStore(second.store, [
        seedRecord({ token: TOKEN_B, kstDay: DAY0, drawIndex: 1, grade: "daeun", drawId: "seed-id-b-1" }),
        seedRecord({ token: TOKEN_B, kstDay: DAY0, drawIndex: 2, grade: "botong", drawId: "seed-id-b-2" }),
      ]);
      const cookieB = `${TOKEN_COOKIE}=${TOKEN_B}`;
      const racing = await Promise.all([
        send(second.store, T0, { requestKey: rk(21), cookie: cookieB }, random, "(5) rk(21)"),
        send(second.store, T0, { requestKey: rk(22), cookie: cookieB }, random, "(5) rk(22)"),
      ]);
      expect(racing.map((sent) => sent.body.status).sort(), "(5) 두 응답의 종류").toEqual(["exhausted", "issued"]);
      expect(await rowsOf(second.store, TOKEN_B, DAY0), "(5) TOKEN_B 의 DAY0 행").toHaveLength(3);
      const perTokenDay = new Map<string, number>();
      for (const row of [...(await made.store.listDrawRows()), ...(await second.store.listDrawRows())]) {
        const key = `${row.token}|${row.kstDay}`;
        perTokenDay.set(key, (perTokenDay.get(key) ?? 0) + 1);
      }
      expect([...perTokenDay.entries()].filter(([, count]) => count >= 4), "(5) 행이 4개 이상인 토큰·날짜 짝").toEqual([]);

      // (6) 뽑기 화면 기본 export 를 시스템 시각 T0 에서 렌더한다.
      setRequestHost(PROD_ORIGIN);
      stubProdOrigin();
      freezeNow(T0);
      drawHolder.store = made.store;
      drawHolder.token = null;
      const freshHtml = await renderOk({ locale: "ko" }, "(6) 쿠키 없음");
      const freshDoc = new JSDOM(freshHtml).window.document;
      expect(byKey(freshDoc, K.remaining).map((el) => norm(el.textContent ?? "")), "(6) 쿠키 없음 남은 횟수").toEqual([remainingLine(3)]);

      drawHolder.token = TOKEN_A;
      const spentHtml = await renderOk({ locale: "ko" }, "(6) TOKEN_A");
      const spentDoc = new JSDOM(spentHtml).window.document;
      expect(byKey(spentDoc, K.remaining).map((el) => norm(el.textContent ?? "")), "(6) TOKEN_A 남은 횟수").toEqual([remainingLine(0)]);
      expect(byKey(spentDoc, K.exhaustedMessage), "(6) 소진 안내").toHaveLength(1);
      expect(byKey(spentDoc, K.lastResultLink), "(6) 마지막 결과 링크").toHaveLength(1);
      expect(spentHtml.split(TOKEN_A).length - 1, "(6) 응답 HTML 에 나온 TOKEN_A 횟수").toBe(0);
    });
  }
});

describe("TC-omikuji-draw-007 단계 비율과 기록 칸", () => {
  /** 머리 단언이다. TASK-0a 가 채운 단계 목록·가중치·기록 칸 상수를 독립 상수와 견준다. */
  function expectHead007(): void {
    expect([...OMIKUJI_GRADES]).toEqual([...GRADES]);
    for (const grade of GRADES) {
      expect(OMIKUJI_GRADE_WEIGHTS[grade] / 10000, `가중치 ${grade}`).toBeCloseTo(EXPECTED_SHARE[grade], 10);
    }
    expect(GRADES.reduce((sum, grade) => sum + OMIKUJI_GRADE_WEIGHTS[grade], 0)).toBe(10000);
    expect([...OMIKUJI_DRAW_COLUMNS]).toEqual([...COLUMNS]);
  }

  it("TC-omikuji-draw-007 단계 비율이 확률표와 0.5%p 안에서 같고 요청 본문은 결과를 바꾸지 못하며 기록 칸은 여덟뿐이다 (순수 함수)", () => {
    expectHead007();

    // (1) 시드 난수로 10만 번 뽑는다.
    const random = createSeededRandom(20261115);
    const counts: Record<Grade, number> = { daeun: 0, jungun: 0, soun: 0, botong: 0, sohyung: 0, junghyung: 0, daehyung: 0 };
    let unreadable = 0;
    for (let i = 0; i < SHARE_SAMPLE; i += 1) {
      const outcome = drawOutcome(random);
      counts[outcome.grade] += 1;
      const verse = verseFor(outcome.grade, outcome.verseNo);
      if (verse === null || verse.retired === true) unreadable += 1;
    }
    for (const grade of GRADES) {
      expect(Math.abs(counts[grade] / SHARE_SAMPLE - EXPECTED_SHARE[grade]), `단계 ${grade} 비율과 확률표의 차이`).toBeLessThanOrEqual(0.005);
    }
    expect(unreadable, "문구 풀에서 못 찾거나 뽑히지 않는 글인 결과 수").toBe(0);
  });

  for (const kind of STORE_KINDS) {
    it(`TC-omikuji-draw-007 단계 비율이 확률표와 0.5%p 안에서 같고 요청 본문은 결과를 바꾸지 못하며 기록 칸은 여덟뿐이다 (${kind})`, async () => {
      expectHead007();

      // (2) 같은 시드로 본문만 다른 두 요청을 새 저장소 둘에 보낸다.
      const plain = await makeTracked(kind);
      const loaded = await makeTracked(kind);
      const extra = { grade: "daeun", verseNo: 0, seed: 1, input: "shake", acceleration: { x: 40 }, birth: "1990-01-01" };
      const sentPlain = await send(plain.store, T0, { requestKey: rk(1) }, createSeededRandom(99), "(2) 본문 requestKey 만");
      const sentLoaded = await send(loaded.store, T0, { requestKey: rk(1), extra }, createSeededRandom(99), "(2) 본문에 칸 더함");
      expect(sentPlain.status, "(2) 본문 requestKey 만 상태").toBe(200);
      expect(sentLoaded.status, "(2) 본문에 칸 더한 상태").toBe(200);
      const plainRow = (await plain.store.listDrawRows())[0];
      const loadedRow = (await loaded.store.listDrawRows())[0];
      const expected = drawOutcome(createSeededRandom(99));
      expect([plainRow?.grade, plainRow?.verseNo], "(2) 본문 requestKey 만 보낸 행").toEqual([expected.grade, expected.verseNo]);
      expect([loadedRow?.grade, loadedRow?.verseNo], "(2) 본문에 칸을 더한 행").toEqual([expected.grade, expected.verseNo]);

      // (3) IP 머리를 단 요청의 행과 파일 어디에도 IP 가 남지 않는다.
      const withIp = await makeTracked(kind);
      const sentIp = await send(
        withIp.store,
        T0,
        { requestKey: rk(1), headers: { "cf-connecting-ip": CLIENT_IP, "x-forwarded-for": CLIENT_IP } },
        createSeededRandom(99),
        "(3) IP 머리",
      );
      expect(sentIp.status, "(3) IP 머리 요청 상태").toBe(200);
      const ipRows = await withIp.store.listDrawRows();
      expect(ipRows, "(3) 저장된 행").toHaveLength(1);
      expect(ipRows.flatMap((row) => Object.values(row).map(String)).filter((value) => value.includes(CLIENT_IP)), "(3) IP 가 든 칸 값").toEqual([]);
      if (kind === "file") {
        const texts = await allFileTexts(withIp.dir ?? "");
        expect(texts.length, "(3) 파일 저장소가 쓴 파일 수").toBeGreaterThan(0);
        expect(texts.filter((text) => text.includes(CLIENT_IP)), "(3) IP 가 든 파일").toEqual([]);
      }

      // (4) 기록 칸은 여덟뿐이다.
      const rowKeys = Object.keys(ipRows[0] ?? {}).map((key) => KEY_TO_COLUMN[key] ?? key);
      expect([...rowKeys].sort(), "(4) 행 객체 키를 칸 이름으로 바꾼 집합").toEqual([...COLUMNS].sort());
      if (kind === "d1") {
        const { tableColumns } = await import("@/lib/__tests__/sqliteD1");
        const columns = (await tableColumns(withIp.db as NonNullable<MadeStore["db"]>))["omikuji_draws"] ?? [];
        expect([...columns].sort(), "(4) omikuji_draws 칸 이름 집합").toEqual([...COLUMNS].sort());
        expect(columns, "(4) omikuji_draws 칸 차례").toEqual([...OMIKUJI_DRAW_COLUMNS]);
        expect(columns.filter((column) => FORBIDDEN_COLUMN.test(column)), "(4) 쓰지 않을 칸 이름").toEqual([]);
      }
    });
  }
});

/** 디렉터리 아래 모든 파일의 글이다. */
async function allFileTexts(dir: string): Promise<string[]> {
  const texts: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) texts.push(...(await allFileTexts(full)));
    else texts.push(await readFile(full, "utf8"));
  }
  return texts;
}

describe("TC-omikuji-draw-013 omikuji_draw 의 visit", () => {
  /** `DAY0` 에서 k 일 뒤의 날짜다. */
  const d = (k: number): string => dayPlus(DAY0, k);
  /** `d(k)` 의 KST h 시를 UTC `Z` 로 바꾼 시각이다. */
  const t = (k: number, hour: number): string => kstTime(d(k), hour);
  const key = (k: number, drawIndex: 1 | 2 | 3) => ({ kstDay: d(k), drawIndex });

  /** 머리 단언이다. TASK-0a 가 채운 방문 목록과 창 길이를 견준다. `kstDayDiff` 는 TASK-1 값이라 본문에서 본다. */
  function expectHead013(): void {
    expect([...OMIKUJI_VISITS]).toEqual(["first", "return", "repeat"]);
    expect(RETURN_WINDOW_DAYS).toBe(7);
  }

  it("TC-omikuji-draw-013 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다 (순수 함수)", () => {
    expectHead013();

    // (1) 순수 함수 표
    const table: ReadonlyArray<{ history: ReturnType<typeof key>[]; current: ReturnType<typeof key> }> = [
      { history: [], current: key(0, 1) },
      { history: [key(0, 1)], current: key(0, 2) },
      { history: [key(0, 1)], current: key(1, 1) },
      { history: [key(0, 1)], current: key(7, 1) },
      { history: [key(0, 1)], current: key(8, 1) },
      { history: [key(0, 1), key(2, 1)], current: key(5, 1) },
      { history: [key(0, 1), key(0, 2)], current: key(3, 1) },
      { history: [key(0, 1), key(3, 1), key(4, 1)], current: key(3, 1) },
      { history: [key(2, 1), key(0, 1)], current: key(0, 1) },
    ];
    expect(
      table.map((row) => drawVisit(row.history, row.current)),
      "drawVisit 표 아홉 줄",
    ).toEqual(["first", "repeat", "return", "return", "repeat", "repeat", "return", "return", "first"]);
    expect(kstDayDiff("2026-12-01", "2026-12-08"), "kstDayDiff 일곱 날 뒤").toBe(7);
    expect(kstDayDiff("2026-12-31", "2027-01-01"), "kstDayDiff 해를 넘긴 하루").toBe(1);
  });

  for (const kind of STORE_KINDS) {
    it(`TC-omikuji-draw-013 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다 (${kind})`, async () => {
      expectHead013();

      const made = await makeTracked(kind);
      const random = createSeededRandom(13);
      const cookieA = `${TOKEN_COOKIE}=${TOKEN_A}`;
      const cookieB = `${TOKEN_COOKIE}=${TOKEN_B}`;

      // (2) 같은 저장소에 두 토큰이 때를 달리해 보낸다.
      const timesA: ReadonlyArray<[number, number]> = [[0, 9], [0, 10], [3, 9], [3, 10], [5, 9]];
      const sentA: Sent[] = [];
      for (const [index, [k, hour]] of timesA.entries()) {
        sentA.push(await send(made.store, t(k, hour), { requestKey: rk(index + 1), cookie: cookieA }, random, `(2) TOKEN_A t(${k},${hour})`));
      }
      const sentB: Sent[] = [];
      for (const [index, [k, hour]] of ([[0, 9], [8, 9]] as const).entries()) {
        sentB.push(await send(made.store, t(k, hour), { requestKey: rk(index + 11), cookie: cookieB }, random, `(2) TOKEN_B t(${k},${hour})`));
      }
      expect(sentA.map((sent) => sent.status), "(2) TOKEN_A 응답 상태").toEqual([200, 200, 200, 200, 200]);
      expect(sentB.map((sent) => sent.status), "(2) TOKEN_B 응답 상태").toEqual([200, 200]);
      expect(sentA.map((sent) => sent.body.visit), "(2) TOKEN_A 응답 visit").toEqual(["first", "repeat", "return", "repeat", "repeat"]);
      expect(sentB.map((sent) => sent.body.visit), "(2) TOKEN_B 응답 visit").toEqual(["first", "repeat"]);

      // (3) 첫 요청 키를 며칠 뒤 다시 보내도 같은 행이라 visit 이 그대로다.
      const again = await send(made.store, t(5, 10), { requestKey: rk(1), cookie: cookieA }, random, "(3) 첫 요청 키 다시 보내기");
      expect(again.status, "(3) 상태").toBe(200);
      expect(again.body.replay, "(3) 다시 받기 여부").toBe(true);
      expect(again.body.visit, "(3) visit").toBe("first");
    });
  }
});
