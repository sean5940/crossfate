// @vitest-environment node
/**
 * TC-omikuji-draw-i2-008 광고 모드에서만 흉 결과에 불태우기 묶음이 보이고 서명이 맞는 SSV 콜백 뒤에만 재가 된다.
 * 재 상태는 결과 화면과 공유 페이지 모두에서 시조·저장·공유가 없다 (verifies AC-omikuji-draw-i2-005, oracle integration).
 *
 * 저장소 둘(`sqlite`·`file`)에서 같은 단언으로 돈다. 이름 끝에 `(sqlite)`·`(file)` 이 붙는다.
 * 머리 단언은 TASK-0a 가 채운 값(`BURN_*`·`OMIKUJI_BURN_COPY_KO`·`OMIKUJI_SHARED_COPY_KO`)만 견준다.
 * 호출이 던지면 `must` 가 단언 실패로 바꾼다. 표가 아직 없는 저장소에서도 import·SQL 예외가 아니라 기대값 불일치로 실패하게 하려는 것이다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { generateMetadata, renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { renderOmikujiResultPage } from "@/app/[locale]/omikuji/result/[day]/[n]/page";
import { OMIKUJI_BURN_COPY_KO, OMIKUJI_SHARED_COPY_KO } from "@/components/omikuji/copy";
import { handleSsvCallback } from "@/server/ad-unlock/handlers";
import { createMemoryAdUnlockStore } from "@/server/ad-unlock/memory-store";
import { monetizationConfig } from "@/server/ad-unlock/mode";
import { handleBurnRequest, handleBurnStatus, OMIKUJI_BURNS_ENDPOINT } from "@/server/omikuji/burn";
import { BURN_REQUEST_ID_PATTERN } from "@/server/omikuji/burn-store";
import type { DrawRecord } from "@/server/omikuji/draw-store";
import { OMIKUJI_BURNED_PREVIEW_PATH } from "@/server/omikuji/paths";
import { BURN_FORBIDDEN_TERMS, BURN_TIME_PATTERN, burnCopyViolations, verseFor } from "@/server/omikuji/verses";
import { adModeEnv, createTestSsvSigner, type TestSsvSigner } from "@/test-support/ad-unlock";

import {
  AD_HOST_RE,
  ANXIETY_TERMS,
  DAY0,
  DAY0_KO,
  FATE_TERMS,
  GRADE_NAMES,
  HYUNG,
  NOT_HYUNG,
  PROD_ORIGIN,
  SHARE_ID_RE,
  T0,
  TIME_RE,
  TOKEN_A,
  TOKEN_B,
  URGE_TERMS,
  key,
} from "./support/constants";
import { burnReq, cookieOf, norm, pathOf, pd, type AdMode } from "./support/helpers";
import { renderHtml, type RenderedHtml } from "./support/html";
import { holder, resetHolder } from "./support/modules";
import { DB_KINDS, disposeWorlds, makeWorld, seed, type DbKind, type OmikujiTestWorld } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
vi.mock("@/server/omikuji/burn-store", async (importOriginal) => (await import("./support/modules")).burnStoreModule(await importOriginal<object>()));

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

const TC = "TC-omikuji-draw-i2-008";

/** 시험 안 독립 상수다. 문구 값은 UX-omikuji-draw-i2-02·03 3절 표에서 글자 그대로 옮겼다. */
const OFFER_TITLE = "원하면 이 종이를 태워 보낼 수 있어요";
const NOTICE = "광고 한 편을 끝까지 보면 이 결과가 적힌 종이가 타서 재가 돼요. 태우지 않아도 풀이는 그대로 볼 수 있어요.";
const BUTTON = "광고 보고 불태우기";
const BURNED_TITLE = "태워 보낸 뽑기";
const BURNED_ART_ALT = "재 그림: 타고 남은 화선지 재 몇 줌";

/** 머리: 이 TC 가 쓰는 TASK-0a 값과 도우미 성질이다. */
function expectHead(): void {
  expect(monetizationConfig(adModeEnv("ad")).mode, "머리: adModeEnv('ad') 가 광고 모드를 켠다").toBe("ad");
  expect(BURN_REQUEST_ID_PATTERN.source, "머리: BURN_REQUEST_ID_PATTERN").toBe("^burn-[0-9a-f]{32}$");
  for (const term of [...ANXIETY_TERMS, ...URGE_TERMS, ...FATE_TERMS]) {
    expect(BURN_FORBIDDEN_TERMS, `머리: BURN_FORBIDDEN_TERMS 가 담는 ${term}`).toContain(term);
  }
  expect(BURN_TIME_PATTERN.test("30초"), "머리: BURN_TIME_PATTERN").toBe(true);
  expect(OMIKUJI_BURN_COPY_KO.offerTitle, "머리: offerTitle").toBe(OFFER_TITLE);
  expect(OMIKUJI_BURN_COPY_KO.notice, "머리: notice").toBe(NOTICE);
  expect(OMIKUJI_BURN_COPY_KO.button, "머리: button").toBe(BUTTON);
  expect(OMIKUJI_BURN_COPY_KO.burnedTitle, "머리: burnedTitle").toBe(BURNED_TITLE);
  expect(OMIKUJI_BURN_COPY_KO.burnedArtAlt, "머리: burnedArtAlt").toBe(BURNED_ART_ALT);
}

/** 호출이 던지면 단언 실패로 바꾼다. 던지지 않았을 때만 값을 돌려준다. */
async function must<T>(label: string, fn: () => Promise<T>): Promise<T> {
  let thrown: string | undefined;
  let value: T | undefined;
  try {
    value = await fn();
  } catch (error) {
    thrown = String(error);
  }
  expect(thrown, `${label} 이 던진 오류`).toBeUndefined();
  return value as T;
}

function burnDeps(world: OmikujiTestWorld, mode: AdMode) {
  return { draws: world.store, burns: world.burns, clock: world.clock, config: monetizationConfig(adModeEnv(mode)) };
}

function ssvReq(query: string): Request {
  return new Request(`${PROD_ORIGIN}/api/ad-unlock/ssv?${query}`);
}

function statusReq(requestId: string, token: string): Request {
  return new Request(`${PROD_ORIGIN}${OMIKUJI_BURNS_ENDPOINT}/${requestId}`, { headers: { cookie: cookieOf(token) } });
}

/** 결과 화면을 서버 렌더로 그려 HTML 로 읽는다. */
async function renderResult(world: OmikujiTestWorld, token: string | null, mode: AdMode, n = 1): Promise<RenderedHtml> {
  const element = await must("결과 화면 렌더", () => renderOmikujiResultPage({ locale: "ko", day: DAY0, n: String(n) }, pd(world, token, mode)));
  return renderHtml(element);
}

/** 공유 페이지를 서버 렌더로 그려 HTML 로 읽는다. 공유 페이지 deps 의 토큰은 늘 null 이다. */
async function renderShared(world: OmikujiTestWorld, shareId: string, mode: AdMode): Promise<RenderedHtml> {
  const element = await must("공유 페이지 렌더", () => renderOmikujiSharedPage({ locale: "ko", shareId }, pd(world, null, mode)));
  return renderHtml(element);
}

/** 모드 `'ad'` 에서 쿠키 토큰으로 불태우기를 요청한다. */
async function requestBurn(world: OmikujiTestWorld, input: { token: string; mode: AdMode; drawIndex: 1 | 2 | 3 }) {
  return must("불태우기 요청 처리기", () =>
    handleBurnRequest(burnReq({ kstDay: DAY0, drawIndex: input.drawIndex, cookie: cookieOf(input.token) }), burnDeps(world, input.mode)),
  );
}

/** 요청이 만들어졌다고 단언하고 요청 ID 를 돌려준다. */
async function createdRequestId(world: OmikujiTestWorld, rec: DrawRecord): Promise<string> {
  const res = await requestBurn(world, { token: TOKEN_A, mode: "ad", drawIndex: rec.drawIndex });
  expect(res.status, "불태우기 요청 응답 상태").toBe(200);
  expect(res.body, "불태우기 요청 응답 본문").toMatchObject({ status: "created" });
  return String((res.body as { requestId?: unknown }).requestId);
}

/** SSV 콜백 처리기를 광고 모드 deps 로 부른다. 서명 키와 불태우기 저장소만 시험 값이다. */
async function sendSsv(world: OmikujiTestWorld, signer: TestSsvSigner, query: string) {
  return must("SSV 콜백 처리기", () =>
    handleSsvCallback(ssvReq(query), {
      store: createMemoryAdUnlockStore(),
      clock: world.clock,
      config: monetizationConfig(adModeEnv("ad")),
      keys: signer.keySource,
      omikujiBurns: world.burns,
    } as never),
  );
}

/** 불태우기를 요청하고 맞는 콜백으로 재가 되게 한다. 두 단계가 모두 정한 응답인지 단언한다. */
async function burnToAsh(world: OmikujiTestWorld, signer: TestSsvSigner, rec: DrawRecord): Promise<string> {
  const requestId = await createdRequestId(world, rec);
  const granted = await sendSsv(world, signer, signer.signedQuery({ customData: requestId, transactionId: "tx-1" }));
  expect(granted.body, "맞는 콜백 응답").toEqual({ status: "granted" });
  return requestId;
}

/** 시조 세 줄을 `norm` 으로 접은 값이다. */
function sijoLines(rec: DrawRecord): string[] {
  const verse = verseFor(rec.grade, rec.verseNo);
  expect(verse, `머리: ${rec.grade}#${rec.verseNo} 글`).not.toBeNull();
  return [verse?.chojang ?? "", verse?.jungjang ?? "", verse?.jongjang ?? ""].map(norm);
}

function adScripts(rendered: RenderedHtml): string[] {
  return rendered.scriptSrcs().filter((src) => AD_HOST_RE.test(src));
}

/** 이 TC 가 읽는 `og:image` 경로다. 문자열·URL·`{ url }` 어느 꼴이든 경로로 바꾼다. */
function ogImagePaths(metadata: unknown): string[] {
  const images = (metadata as { openGraph?: { images?: unknown } } | null)?.openGraph?.images;
  const list = Array.isArray(images) ? images : images === undefined ? [] : [images];
  return list.map((image) => pathOf(String(typeof image === "object" && image !== null && "url" in image ? (image as { url: unknown }).url : image)));
}

function expectAshView(rendered: RenderedHtml, screen: "02" | "03", label: string): void {
  const title = rendered.all(key(`${screen}.burned_title`));
  expect(title, `${label} ${screen}.burned_title 개수`).toHaveLength(1);
  expect(title[0]?.tagName, `${label} ${screen}.burned_title 요소`).toBe("H1");
  expect(rendered.text(key(`${screen}.burned_title`)), `${label} ${screen}.burned_title 글`).toBe(BURNED_TITLE);
  const art = rendered.all(key(`${screen}.burned_art`));
  expect(art, `${label} ${screen}.burned_art 개수`).toHaveLength(1);
  expect(art[0]?.tagName, `${label} ${screen}.burned_art 요소`).toBe("IMG");
  expect(art[0]?.getAttribute("alt"), `${label} ${screen}.burned_art alt`).toBe(BURNED_ART_ALT);
  expect(rendered.all(key(`${screen}.burned_note`)), `${label} ${screen}.burned_note 개수`).toHaveLength(1);
}

for (const db of DB_KINDS) runCases(db);

function runCases(db: DbKind): void {
  it(`${TC} 광고 모드의 흉 결과(소흉·중흉·대흉)는 풀이와 저장 사이에 불태우기 묶음을 한 번 그린다 (${db})`, async () => {
    expectHead();

    for (const grade of HYUNG) {
      const world = makeWorld(db);
      await seed(world, { grade });
      const rendered = await renderResult(world, TOKEN_A, "ad");

      const block = rendered.all(key("02.burn_block"));
      expect(block, `${grade} 02.burn_block 개수`).toHaveLength(1);
      expect(block[0]?.contains(rendered.first(key("02.burn_offer"))), `${grade} 제안 제목이 묶음 안에 있다`).toBe(true);
      expect(rendered.first(key("02.burn_offer"))?.tagName, `${grade} 02.burn_offer 요소`).toBe("H2");
      expect(rendered.text(key("02.burn_offer")), `${grade} 02.burn_offer 글`).toBe(OFFER_TITLE);
      expect(rendered.text(key("02.burn_notice")), `${grade} 02.burn_notice 글`).toBe(NOTICE);
      expect(rendered.first(key("02.burn_button"))?.tagName, `${grade} 02.burn_button 요소`).toBe("BUTTON");
      expect(rendered.text(key("02.burn_button")), `${grade} 02.burn_button 글`).toBe(BUTTON);
      expect(rendered.all(key("02.reading")), `${grade} 02.reading 개수`).toHaveLength(1);
      expect(rendered.all(key("02.todo_line")), `${grade} 02.todo_line 개수`).toHaveLength(1);

      const keys = rendered.keys();
      const todo = keys.indexOf(key("02.todo_line"));
      const burn = keys.indexOf(key("02.burn_block"));
      const save = keys.indexOf(key("02.save_image"));
      expect(todo, `${grade} 02.todo_line 위치`).toBeGreaterThanOrEqual(0);
      expect(burn, `${grade} 02.burn_block 위치`).toBeGreaterThan(todo);
      expect(save, `${grade} 02.save_image 위치`).toBeGreaterThan(burn);
      expect(adScripts(rendered), `${grade} 광고 스크립트`).toEqual([]);
    }
  });

  it(`${TC} 광고 모드의 길·보통 결과는 불태우기 묶음과 불태우기 글이 없다 (${db})`, async () => {
    expectHead();

    for (const grade of NOT_HYUNG) {
      const world = makeWorld(db);
      await seed(world, { grade });
      const rendered = await renderResult(world, TOKEN_A, "ad");

      expect(rendered.text(key("02.grade_name")), `${grade} 결과가 그려졌다(02.grade_name)`).toBe(GRADE_NAMES[grade]);
      expect(rendered.all(key("02.burn_block")), `${grade} 02.burn_block 개수`).toHaveLength(0);
      expect(
        rendered.keys().filter((name) => name.startsWith(key("02.burn_"))),
        `${grade} 02.burn_* Key`,
      ).toEqual([]);
      expect(rendered.bodyText().includes("불태우기"), `${grade} 화면 글의 불태우기`).toBe(false);
      expect(adScripts(rendered), `${grade} 광고 스크립트`).toEqual([]);
    }
  });

  it(`${TC} 같은 흉 결과도 결제 모드와 모드 미설정에서는 불태우기 묶음을 그리지 않는다 (${db})`, async () => {
    expectHead();

    for (const grade of HYUNG) {
      const world = makeWorld(db);
      await seed(world, { grade });
      const ad = await renderResult(world, TOKEN_A, "ad");
      expect(ad.all(key("02.burn_block")), `${grade} 광고 모드 대조 02.burn_block 개수`).toHaveLength(1);

      for (const mode of ["pay", "unset"] as const) {
        const rendered = await renderResult(world, TOKEN_A, mode);
        expect(rendered.text(key("02.grade_name")), `${grade}·${mode} 결과가 그려졌다`).toBe(GRADE_NAMES[grade]);
        expect(rendered.all(key("02.burn_block")), `${grade}·${mode} 02.burn_block 개수`).toHaveLength(0);
        expect(
          rendered.keys().filter((name) => name.startsWith(key("02.burn_"))),
          `${grade}·${mode} 02.burn_* Key`,
        ).toEqual([]);
        expect(rendered.bodyText().includes("불태우기"), `${grade}·${mode} 화면 글의 불태우기`).toBe(false);
        expect(adScripts(rendered), `${grade}·${mode} 광고 스크립트`).toEqual([]);
      }
    }
  });

  it(`${TC} 불태우기 묶음에 그려진 글과 불태우기 문구 상수에는 금지 낱말과 시간 표시가 없다 (${db})`, async () => {
    expectHead();
    const world = makeWorld(db);
    await seed(world, { grade: "sohyung" });
    const rendered = await renderResult(world, TOKEN_A, "ad");
    expect(rendered.all(key("02.burn_block")), "02.burn_block 개수").toHaveLength(1);

    const constants = [
      ...Object.values(OMIKUJI_BURN_COPY_KO).filter((value): value is string => typeof value === "string"),
      OMIKUJI_SHARED_COPY_KO.burnedTitle,
      OMIKUJI_SHARED_COPY_KO.burnedNote,
    ];
    const texts = [...constants, rendered.text(key("02.burn_block"))];

    const terms = [...ANXIETY_TERMS, ...URGE_TERMS, ...FATE_TERMS];
    expect(
      terms.filter((term) => texts.some((text) => text.includes(term))),
      "걸린 금지 낱말",
    ).toEqual([]);
    expect(
      texts.filter((text) => TIME_RE.test(text)),
      "시간 표시에 걸린 글",
    ).toEqual([]);
    expect(burnCopyViolations(texts), "burnCopyViolations").toEqual([]);
  });

  it(`${TC} 광고 모드에서 쿠키 주인이 흉 결과의 불태우기를 요청하면 요청 ID 를 받고 상태가 대기 중이다 (${db})`, async () => {
    expectHead();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });

    const res = await requestBurn(world, { token: TOKEN_A, mode: "ad", drawIndex: 1 });
    expect(res.status, "응답 상태").toBe(200);
    expect(res.body, "응답 본문").toMatchObject({ status: "created" });
    const requestId = String((res.body as { requestId?: unknown }).requestId);
    expect(BURN_REQUEST_ID_PATTERN.test(requestId), `요청 ID 꼴 ${requestId}`).toBe(true);
    // 쿠키를 쓰지 않는다는 뜻이다. 칸이 없거나 null 이면 된다(발급 처리기처럼 setCookie: null 을 내도 맞다).
    expect((res as { setCookie?: unknown }).setCookie ?? null, "응답의 setCookie").toBeNull();

    const status = await must("상태 처리기", () => handleBurnStatus(statusReq(requestId, TOKEN_A), requestId, burnDeps(world, "ad")));
    expect(status.body, "상태 응답").toEqual({ status: "pending" });
    const rows = await must("요청 행 목록", () => world.burns.listBurnRequestRows());
    expect(
      rows.map((row) => ({ requestId: row.requestId, drawId: row.drawId, token: row.token, granted: row.grantedAt })),
      "요청 행",
    ).toEqual([{ requestId, drawId: rh.drawId, token: TOKEN_A, granted: null }]);
  });

  it(`${TC} 서명이 틀린 콜백은 재를 만들지 않고 결과 화면은 풀이를 그대로 그린다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    const requestId = await createdRequestId(world, rh);

    const forged = await sendSsv(world, signer, signer.badSignatureQuery({ customData: requestId, transactionId: "tx-bad" }));
    expect(forged.body, "틀린 서명 콜백 응답").not.toEqual({ status: "granted" });
    expect(await must("findBurn", () => world.burns.findBurn(rh.drawId)), "태운 기록").toBeNull();

    const rendered = await renderResult(world, TOKEN_A, "ad");
    expect(rendered.text(key("02.grade_name")), "02.grade_name 글").toBe(GRADE_NAMES.sohyung);
    for (const line of sijoLines(rh)) expect(rendered.bodyText(), `시조 줄 ${line}`).toContain(line);
    expect(rendered.all(key("02.burned_title")), "02.burned_title 개수").toHaveLength(0);
  });

  it(`${TC} 서명이 맞는 콜백은 태운 시각을 기록하고 요청 상태가 확인됨이 된다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    const requestId = await createdRequestId(world, rh);

    const granted = await sendSsv(world, signer, signer.signedQuery({ customData: requestId, transactionId: "tx-1" }));
    expect(granted.status, "응답 상태").toBe(200);
    expect(granted.body, "응답 본문").toEqual({ status: "granted" });
    const burnedAt = await must("findBurn", () => world.burns.findBurn(rh.drawId));
    expect(burnedAt?.toISOString(), "태운 시각").toBe(T0);
    const status = await must("상태 처리기", () => handleBurnStatus(statusReq(requestId, TOKEN_A), requestId, burnDeps(world, "ad")));
    expect(status.body, "상태 응답").toEqual({ status: "granted" });
    const rows = await must("요청 행 목록", () => world.burns.listBurnRequestRows());
    expect(
      rows.map((row) => ({ transactionId: row.transactionId, granted: row.grantedAt?.toISOString() ?? null })),
      "요청 행의 거래 ID 와 확인 시각",
    ).toEqual([{ transactionId: "tx-1", granted: T0 }]);
  });

  it(`${TC} 태운 뒤 결과 화면은 광고 모드와 결제 모드 모두 재 상태만 그리고 시조·저장·공유가 없다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    await burnToAsh(world, signer, rh);
    const lines = sijoLines(rh);

    for (const mode of ["ad", "pay"] as const) {
      const rendered = await renderResult(world, TOKEN_A, mode);
      expectAshView(rendered, "02", mode);
      expect(rendered.text(key("02.burned_note")), `${mode} 02.burned_note 글`).toBe(norm(OMIKUJI_BURN_COPY_KO.burnedNote));
      for (const gone of ["grade_name", "sijo_chojang", "sijo_jungjang", "sijo_jongjang", "reading", "save_image", "share_box", "copy_link", "native_share", "burn_block"]) {
        expect(rendered.all(key(`02.${gone}`)), `${mode} 02.${gone} 개수`).toHaveLength(0);
      }
      for (const line of lines) expect(rendered.bodyText().includes(line), `${mode} 화면 글의 시조 줄 ${line}`).toBe(false);
      expect(rendered.all(key("02.redraw")), `${mode} 02.redraw 개수`).toHaveLength(1);
      expect(rendered.text(key("02.redraw")), `${mode} 02.redraw 글`).toMatch(/오늘\s*2번\s*남음/);
      expect(rendered.all(key("02.saju_cta")), `${mode} 02.saju_cta 개수`).toHaveLength(1);
    }
  });

  it(`${TC} 같은 콜백을 한 번 더 보내면 무시하고 태운 기록은 한 행 그대로다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    const requestId = await burnToAsh(world, signer, rh);

    const again = await sendSsv(world, signer, signer.signedQuery({ customData: requestId, transactionId: "tx-1" }));
    expect(again.status, "두 번째 응답 상태").toBe(200);
    expect(again.body, "두 번째 응답 본문").toEqual({ status: "ignored" });
    const burnRows = await must("태운 행 목록", () => world.burns.listBurnRows());
    expect(burnRows.map((row) => ({ drawId: row.drawId, burnedAt: row.burnedAt.toISOString() })), "태운 행").toEqual([{ drawId: rh.drawId, burnedAt: T0 }]);
  });

  it(`${TC} 태운 뽑기의 공유 페이지는 날짜 줄과 재 상태만 그리고 시조가 없다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    await burnToAsh(world, signer, rh);
    const shareId = await must("공유 ID 붙이기", () => world.store.ensureShareId(rh.drawId));
    expect(SHARE_ID_RE.test(shareId), `공유 ID 꼴 ${shareId}`).toBe(true);

    const rendered = await renderShared(world, shareId, "ad");

    expect(rendered.bodyText(), "날짜 줄").toContain(DAY0_KO);
    expectAshView(rendered, "03", "공유 페이지");
    expect(rendered.all(key("03.try_draw")), "03.try_draw 개수").toHaveLength(1);
    for (const gone of ["grade_name", "sijo_chojang", "sijo_jungjang", "sijo_jongjang", "reading_summary"]) {
      expect(rendered.all(key(`03.${gone}`)), `03.${gone} 개수`).toHaveLength(0);
    }
    for (const line of sijoLines(rh)) expect(rendered.bodyText().includes(line), `화면 글의 시조 줄 ${line}`).toBe(false);
  });

  it(`${TC} 태운 뽑기의 공유 페이지 미리보기 그림은 재 미리보기 경로다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    await burnToAsh(world, signer, rh);
    const shareId = await must("공유 ID 붙이기", () => world.store.ensureShareId(rh.drawId));
    holder.world = world;
    holder.token = null;

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(T0));
    const metadata = await must("공유 페이지 메타", () => generateMetadata({ params: Promise.resolve({ locale: "ko", shareId }) }));

    expect(ogImagePaths(metadata), "og:image 경로").toEqual([OMIKUJI_BURNED_PREVIEW_PATH]);
  });

  it(`${TC} 결제 모드·흉이 아닌 단계·남의 브라우저의 불태우기 요청은 거절하고 요청 행을 만들지 않는다 (${db})`, async () => {
    expectHead();
    const world = makeWorld(db);
    await seed(world, { grade: "sohyung" });
    await seed(world, { grade: "daeun", drawIndex: 2 });

    const payMode = await requestBurn(world, { token: TOKEN_A, mode: "pay", drawIndex: 1 });
    const notHyung = await requestBurn(world, { token: TOKEN_A, mode: "ad", drawIndex: 2 });
    const otherBrowser = await requestBurn(world, { token: TOKEN_B, mode: "ad", drawIndex: 1 });

    expect({ status: payMode.status, body: payMode.body }, "결제 모드 요청").toEqual({ status: 409, body: { status: "error", code: "ad_mode_off" } });
    expect({ status: notHyung.status, body: notHyung.body }, "흉이 아닌 단계 요청").toEqual({ status: 409, body: { status: "error", code: "not_hyung" } });
    expect({ status: otherBrowser.status, body: otherBrowser.body }, "남의 브라우저 요청").toEqual({ status: 404, body: { status: "error", code: "not_found" } });
    expect(await must("요청 행 목록", () => world.burns.listBurnRequestRows()), "요청 행").toEqual([]);
  });

  it(`${TC} 이미 태운 뽑기에 다시 요청하면 이미 태웠다고 답하고 요청 행이 늘지 않는다 (${db})`, async () => {
    expectHead();
    const signer = await createTestSsvSigner();
    const world = makeWorld(db);
    const rh = await seed(world, { grade: "sohyung" });
    await burnToAsh(world, signer, rh);
    const before = await must("요청 행 목록", () => world.burns.listBurnRequestRows());
    expect(before, "태우기까지 쌓인 요청 행 수").toHaveLength(1);

    const again = await requestBurn(world, { token: TOKEN_A, mode: "ad", drawIndex: 1 });

    expect({ status: again.status, body: again.body }, "다시 요청한 응답").toEqual({ status: 200, body: { status: "already_burned" } });
    expect(await must("요청 행 목록", () => world.burns.listBurnRequestRows()), "다시 요청 뒤 요청 행").toHaveLength(1);
  });
}
