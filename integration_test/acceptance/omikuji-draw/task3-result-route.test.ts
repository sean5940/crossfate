// @vitest-environment node
/**
 * 결과 라우트 인수 테스트(TC-omikuji-draw-005, TASK-3 이 채우는 서버 쪽).
 * 같은 요청 키를 다시 보내거나 결과 화면을 새로고침해도 결과와 남은 횟수가 바뀌지 않고 기록이 없는 요청은 뽑기 화면으로 돌려보낸다.
 * 저장소를 도는 TC 라 `STORE_KINDS` 로 d1·file 두 `it` 를 만든다.
 * 머리 단언은 TASK-0a 가 채운 고정 문구만 견준다. 던질 수 있는 호출은 `settle` 로 받아 값으로 견준다.
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ReactElement } from "react";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import type { DrawStore } from "@/server/omikuji/draw-store";
import { handleDrawRequest } from "@/server/omikuji/handle-draw";
import { createSeededRandom, drawOutcome, type RandomSource } from "@/server/omikuji/random";

import { React, ReactDOMServer, requireFromWeb } from "../open-to-unlock/support/web-modules";
import { resetRequestHost, setRequestHost } from "../seo-geo-aeo/support/request-host";
import {
  DAY0,
  DRAW_PATH,
  GRADE_NAMES,
  K,
  PROD_ORIGIN,
  RESULT_TEXT,
  T0,
  T_NEXT,
  TOKEN_A,
  TOKEN_B,
  TOKEN_COOKIE,
} from "./support/constants";
import {
  STORE_KINDS,
  clockAt,
  describeError,
  drawHolder,
  drawReq,
  freezeNow,
  makeStore,
  norm,
  pathOf,
  resetDrawHolder,
  rk,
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
// 결과 화면 모듈이 붓글씨 글꼴을 불러온다. 시험에서는 글꼴 객체만 낸다.
vi.mock("@/node_modules/next/font/google/index.js", () => ({
  Nanum_Brush_Script: () => ({ className: "brush", style: { fontFamily: "Brush" } }),
}));
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/helpers")).holderDrawStoreModule(await importOriginal<object>()));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const RESULT_PAGE = "apps/web/app/[locale]/omikuji/result/[day]/[n]/page.tsx";
const RESULT_PARAMS = { locale: "ko", day: DAY0, n: "1" } as const;
/** 두 번 렌더한 결과가 같아야 하는 칸이다. */
const SAME_TEXT_KEYS = [K.gradeName, K.sijoChojang, K.sijoJungjang, K.sijoJongjang, K.reading, K.todoLine] as const;

const { isRedirectError } = requireFromWeb("next/dist/client/components/redirect-error") as { isRedirectError: (error: unknown) => boolean };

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
}

/** 요청을 처리기에 보내고 상태와 본문을 낸다. 처리기가 던지면 assertion 실패로 멈춘다. */
async function send(store: DrawStore, iso: string, options: DrawReqOptions, random: RandomSource, label: string): Promise<Sent> {
  const result = await settle(() => handleDrawRequest(drawReq(options), { store, clock: clockAt(iso), random }));
  expect(result.ok, `${label} 처리기가 던지지 않는다: ${result.ok ? "" : describeError(result.error)}`).toBe(true);
  const value = result.ok ? result.value : null;
  return { status: value?.status ?? 0, body: (value?.body ?? {}) as Record<string, unknown> };
}

/** 같은 난수를 두 번 이어 불러 두 결과가 다른 첫 시드다. 1000 안에 없으면 `found` 가 거짓이고 시드는 1 이다. */
function findSeed(): { seed: number; found: boolean } {
  for (let seed = 1; seed <= 1000; seed += 1) {
    const random = createSeededRandom(seed);
    const first = drawOutcome(random);
    const second = drawOutcome(random);
    if (first.grade !== second.grade || first.verseNo !== second.verseNo) return { seed, found: true };
  }
  return { seed: 1, found: false };
}

/** 요소를 `data-ux-key` 로 찾는다. 없으면 빈 배열이다. */
function byKey(root: ParentNode, key: string): Element[] {
  return [...root.querySelectorAll(`[data-ux-key="${key}"]`)];
}

function textsOf(doc: Document, key: string): string[] {
  return byKey(doc, key).map((el) => norm(el.textContent ?? ""));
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
async function renderOk(label: string): Promise<string> {
  const rendered = await settle(() => renderRoute(RESULT_PAGE, { ...RESULT_PARAMS }));
  expect(rendered.ok, `${label} 렌더가 던지지 않는다: ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

/** Next `redirect` 가 던진 이동 오류의 목적지다. 이동 오류가 아니면 null 이다. */
function redirectTarget(error: unknown): string | null {
  if (!isRedirectError(error)) return null;
  return (error as { digest: string }).digest.split(";").slice(2, -2).join(";");
}

describe("TC-omikuji-draw-005 새로고침과 같은 요청 키 재시도", () => {
  for (const kind of STORE_KINDS) {
    it(`TC-omikuji-draw-005 새로고침과 같은 요청 키 재시도는 결과를 바꾸지 못하고 횟수도 줄이지 않는다 (${kind})`, async () => {
      expect(OMIKUJI_RESULT_COPY_KO.redraw(2)).toBe(RESULT_TEXT.redraw[2]);

      const seed = findSeed();
      const made = await makeTracked(kind);
      const random = createSeededRandom(seed.seed);
      const cookieA = `${TOKEN_COOKIE}=${TOKEN_A}`;

      // (1) 첫 요청이다.
      const first = await send(made.store, T0, { requestKey: rk(1), cookie: cookieA }, random, "(1) rk(1)");
      expect(first.status, "(1) 상태").toBe(200);
      expect(first.body.drawIndex, "(1) 회차").toBe(1);
      expect(first.body.remaining, "(1) 남은 횟수").toBe(2);
      expect(first.body.replay, "(1) 다시 받기 여부").toBe(false);
      const firstRow = (await made.store.listDrawRows())[0];

      // (2) 같은 쿠키와 요청 키를 같은 난수로 다시 보낸다.
      const again = await send(made.store, T0, { requestKey: rk(1), cookie: cookieA }, random, "(2) rk(1) 다시");
      expect(again.status, "(2) 상태").toBe(200);
      expect(again.body.kstDay, "(2) 날짜").toBe(DAY0);
      expect(again.body.drawIndex, "(2) 회차").toBe(1);
      expect(again.body.remaining, "(2) 남은 횟수").toBe(2);
      expect(again.body.replay, "(2) 다시 받기 여부").toBe(true);
      const rowsAfterAgain = await made.store.listDrawRows();
      expect(rowsAfterAgain, "(2) 저장된 행").toHaveLength(1);
      expect([rowsAfterAgain[0]?.grade, rowsAfterAgain[0]?.verseNo], "(2) 행의 단계와 문구 번호").toEqual([firstRow?.grade, firstRow?.verseNo]);

      // (3) 날짜가 바뀐 뒤에도 같은 요청 키는 앞 발급을 돌려준다.
      const nextDay = await send(made.store, T_NEXT, { requestKey: rk(1), cookie: cookieA }, random, "(3) rk(1) 다음 날");
      expect(nextDay.status, "(3) 상태").toBe(200);
      expect(nextDay.body.kstDay, "(3) 날짜").toBe(DAY0);
      expect(nextDay.body.drawIndex, "(3) 회차").toBe(1);
      expect(nextDay.body.replay, "(3) 다시 받기 여부").toBe(true);
      expect(await made.store.listDrawRows(), "(3) 저장된 행").toHaveLength(1);

      // (4) 결과 화면을 새로고침해 두 번 렌더한다.
      setRequestHost(PROD_ORIGIN);
      stubProdOrigin();
      freezeNow(T0);
      drawHolder.store = made.store;
      drawHolder.token = TOKEN_A;
      const html1 = await renderOk("(4) 첫 렌더");
      const html2 = await renderOk("(4) 새로고침");
      const doc1 = new JSDOM(html1).window.document;
      const doc2 = new JSDOM(html2).window.document;
      for (const key of SAME_TEXT_KEYS) {
        expect(byKey(doc1, key), `(4) 첫 렌더 ${key} 개수`).toHaveLength(1);
        expect(textsOf(doc2, key), `(4) 새로고침 ${key} 글`).toEqual(textsOf(doc1, key));
      }
      expect(byKey(doc1, K.inkArt), "(4) 첫 렌더 수묵화 개수").toHaveLength(1);
      const ink1 = byKey(doc1, K.inkArt)[0];
      const ink2 = byKey(doc2, K.inkArt)[0];
      expect([ink2?.getAttribute("src"), ink2?.getAttribute("alt")], "(4) 수묵화 src 와 alt").toEqual([ink1?.getAttribute("src"), ink1?.getAttribute("alt")]);
      const row = (await made.store.listDrawRows())[0];
      expect(textsOf(doc1, K.gradeName), "(4) 단계 이름").toEqual([row === undefined ? "(행 없음)" : GRADE_NAMES[row.grade]]);
      expect(textsOf(doc1, K.redraw), "(4) 다시 뽑기 글").toEqual([RESULT_TEXT.redraw[2]]);
      expect(await made.store.listDrawRows(), "(4) 렌더 뒤 저장된 행").toHaveLength(1);
      expect(await made.store.countDraws(TOKEN_A, DAY0), "(4) 렌더 뒤 그날 횟수").toBe(1);
      expect(html1.split(TOKEN_A).length - 1, "(4) HTML 에 나온 TOKEN_A 횟수").toBe(0);
      expect(row === undefined ? 1 : html1.split(row.drawId).length - 1, "(4) HTML 에 나온 뽑기 ID 횟수").toBe(0);

      const pageModule = (await import(/* @vite-ignore */ resolve(REPO_ROOT, RESULT_PAGE))) as {
        generateMetadata?: (props: { params: Promise<unknown> }) => Promise<{ robots?: unknown }> | { robots?: unknown };
      };
      const metadata = await settle(async () => pageModule.generateMetadata?.({ params: Promise.resolve({ ...RESULT_PARAMS }) }));
      expect(metadata.ok, `(4) generateMetadata 가 던지지 않는다: ${metadata.ok ? "" : describeError(metadata.error)}`).toBe(true);
      const robots = metadata.ok ? metadata.value?.robots : undefined;
      expect((robots as { index?: unknown } | undefined)?.index, "(4) robots 의 index").toBe(false);

      // (5) 기록이 없거나 꼴이 틀린 주소는 뽑기 화면으로 보낸다.
      const redirectCases: ReadonlyArray<{ label: string; token: string | null; day: string; n: string }> = [
        { label: "다른 브라우저(TOKEN_B)", token: TOKEN_B, day: DAY0, n: "1" },
        { label: "쿠키 없음", token: null, day: DAY0, n: "1" },
        { label: "꼴이 틀린 날짜", token: TOKEN_A, day: "2026-13-40", n: "1" },
        { label: "범위 밖 회차", token: TOKEN_A, day: DAY0, n: "4" },
      ];
      for (const item of redirectCases) {
        drawHolder.token = item.token;
        const rendered = await settle(() => renderRoute(RESULT_PAGE, { locale: "ko", day: item.day, n: item.n }));
        expect(rendered.ok, `(5) ${item.label} 렌더가 이동 오류를 던진다`).toBe(false);
        const target = rendered.ok ? null : redirectTarget(rendered.error);
        const shown = target === null ? `(이동 오류가 아님: ${rendered.ok ? "렌더 성공" : describeError(rendered.error)})` : pathOf(target);
        expect(shown, `(5) ${item.label} 이동 목적지`).toBe(DRAW_PATH);
      }

      // 마지막으로 시드 찾기가 1000 안에서 됐는지 본다. 못 찾았으면 위 단계는 시드 1 로 돌았다.
      expect(seed.found, "같은 난수를 이어 두 번 불렀을 때 결과가 다른 시드가 1000 안에 있다").toBe(true);
    });
  }
});
