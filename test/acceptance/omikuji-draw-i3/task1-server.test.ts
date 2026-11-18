// @vitest-environment node
/**
 * 문구 풀·공유 ID·방문 구분 서버 인수 시험이다. TC-omikuji-draw-i3-004·008·012 를 다룬다(oracle: integration).
 * 004 는 문구 풀 규칙(단계마다 5편 이상·흉 글 금지 표현 없음)을 본다.
 * 008 은 같은 뽑기의 공유 ID 와 공유 주소를 본다.
 * 012 는 omikuji_draw 의 visit 판정이 앞 증분 규칙 그대로인지 본다.
 * 004·012 는 지금 동작이 그대로인지 보는 TC 라 쓰자마자 통과한다(baseline: green).
 * 008 의 결과 보기·공유 보기 칸 단언은 TASK-1 이 `burned` 칸을 걷을 때까지 실패한다.
 * 저장소를 도는 TC(008·012)는 `sqlite`·`file` 두 세계에서 같은 단언으로 돌고 이름 끝에 `(sqlite)`·`(file)` 이 붙는다.
 *
 * 머리 단언은 TASK-0a 가 채운 값(`HYUNG_FORBIDDEN_TERMS`·`SHARE_ID_*`·`OMIKUJI_SHARE_QUERY`·`OMIKUJI_VISITS`·`RETURN_WINDOW_DAYS`)만 견준다.
 * 호출이 던질 수 있는 진입점은 `settle`·`expectOk`·`outcomeOf` 로 감싸 값으로 받는다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { OMIKUJI_VERSES_KO } from "@/content/omikuji/verses.ko";
import { SHARE_ID_MAX_ATTEMPTS, ShareIdConflictError } from "@/server/omikuji/draw-store";
import { OMIKUJI_VISITS } from "@/server/omikuji/grades";
import { handleDrawRequest } from "@/server/omikuji/handle-draw";
import { OMIKUJI_SHARE_QUERY, displayShareUrl, omikujiSharePath, omikujiShareUrl } from "@/server/omikuji/paths";
import { createSeededRandom, type RandomSource } from "@/server/omikuji/random";
import { loadResultView, loadSharedView } from "@/server/omikuji/result-view";
import { SHARE_ID_PATTERN, newShareId } from "@/server/omikuji/share-id";
import { HYUNG_FORBIDDEN_TERMS, validateOmikujiVerses, verseFor } from "@/server/omikuji/verses";
import { RETURN_WINDOW_DAYS, drawVisit } from "@/server/omikuji/visit";

import { ANXIETY_TERMS, DAY0, GRADES, HYUNG, PRICE_RE, PROD_ORIGIN, PUSH_TERMS, SHARE_ID_RE, SHARE_QUERY, TOKEN_A, TOKEN_B, i2Key } from "./support/constants";
import { cookieOf, dayPlus, drawReq, expectOk, kstTime, leaks, norm, outcomeOf, pd, rk, settle } from "./support/helpers";
import { renderHtml } from "./support/html";
import { resetHolder } from "./support/modules";
import { DB_KINDS, disposeWorlds, makeWorld, seed, type DbKind, type OmikujiTestWorld } from "./support/world";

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

// ---- TC-omikuji-draw-i3-004 ----

describe("TC-omikuji-draw-i3-004 문구 풀", () => {
  const FIELDS = ["chojang", "jungjang", "jongjang", "reading", "todo"] as const;

  /** 머리: 흉 금지 목록이 불안 표현 열둘과 결제 유도 표현 일곱을 모두 담는다. */
  function expectForbiddenList(): void {
    for (const term of [...ANXIETY_TERMS, ...PUSH_TERMS]) expect(HYUNG_FORBIDDEN_TERMS, `흉 금지 목록의 「${term}」`).toContain(term);
  }

  it("TC-omikuji-draw-i3-004 단계마다 서로 다른 시조·풀이가 5편 이상이고 글 번호가 겹치지 않으며 검증 함수가 빈 배열을 낸다", () => {
    expectForbiddenList();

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

  it("TC-omikuji-draw-i3-004 흉 세 단계의 모든 글(내린 글 포함)에 불안·결제 유도 표현과 금액이 한 번도 나오지 않는다", () => {
    expectForbiddenList();

    for (const grade of HYUNG) {
      for (const verse of OMIKUJI_VERSES_KO[grade]) {
        const text = FIELDS.map((field) => verse[field]).join("\n");
        expect([...ANXIETY_TERMS, ...PUSH_TERMS].filter((term) => text.includes(term)), `${grade} #${verse.no} 걸린 낱말`).toEqual([]);
        expect(PRICE_RE.test(text), `${grade} #${verse.no} 금액 꼴`).toBe(false);
      }
    }
  });
});

// ---- TC-omikuji-draw-i3-008 ----

/** 머리: 공유 ID 꼴·재시도 상한·공유 주소 검색어가 계획 값과 같다. */
function expectShareHead(): void {
  expect(SHARE_ID_PATTERN.source, "머리: SHARE_ID_PATTERN").toBe(SHARE_ID_RE.source);
  expect(SHARE_ID_MAX_ATTEMPTS, "머리: SHARE_ID_MAX_ATTEMPTS").toBe(3);
  expect(OMIKUJI_SHARE_QUERY, "머리: OMIKUJI_SHARE_QUERY").toBe(SHARE_QUERY);
}

/** 기록 `r1`~`r5` 를 시드한다(테스트 계획 TC-008 전제와 동작 (3)). `r4`·`r5` 는 `TOKEN_B` 의 둘째·셋째 뽑기다. */
async function seedShareRecords(world: OmikujiTestWorld) {
  const r1 = await seed(world, { grade: "daeun", token: TOKEN_A, drawIndex: 1 });
  const r2 = await seed(world, { grade: "daeun", token: TOKEN_A, drawIndex: 2, verseNo: r1.verseNo });
  const r3 = await seed(world, { grade: "sohyung", token: TOKEN_B, drawIndex: 1 });
  const r4 = await seed(world, { grade: "botong", token: TOKEN_B, drawIndex: 2 });
  const r5 = await seed(world, { grade: "botong", token: TOKEN_B, drawIndex: 3 });
  return { r1, r2, r3, r4, r5 };
}

describe.each(DB_KINDS)("TC-omikuji-draw-i3-008 공유 ID (%s)", (db: DbKind) => {
  const T008 = "TC-omikuji-draw-i3-008 같은 뽑기는 몇 번·동시에 그려도 같은 공유 ID 이고 충돌하면 새 ID 로 다시 넣으며 utm 없는 공유 주소는 그 뽑기의 공유 페이지다";

  it(`${T008} — 같은 뽑기는 차례로 두 번·동시에 다섯 번 불러도 같은 ID 이고 뽑기마다 따로이며 충돌하면 새 ID 를 받는다 (${db})`, async () => {
    expectShareHead();
    const world = makeWorld(db);
    const { r1, r2, r3, r4, r5 } = await seedShareRecords(world);

    // (1) 같은 뽑기에 차례로 두 번 부르고 이어서 동시에 다섯 번 부른다
    const sequential = [await world.store.ensureShareId(r1.drawId, newShareId), await world.store.ensureShareId(r1.drawId, newShareId)];
    const parallel = await Promise.all(Array.from({ length: 5 }, () => world.store.ensureShareId(r1.drawId, newShareId)));
    const id1 = sequential[0] ?? "";
    expect([...sequential, ...parallel], "(1) 일곱 반환값").toEqual(Array(7).fill(id1));
    expect(id1, "(1) 공유 ID 꼴").toMatch(SHARE_ID_RE);
    expect((await world.store.listShareRows()).filter((row) => row.drawId === r1.drawId), "(1) r1 의 공유 행").toHaveLength(1);

    // (2) 같은 단계·같은 글이어도 뽑기마다 따로다
    const id2 = await world.store.ensureShareId(r2.drawId, newShareId);
    const id3 = await world.store.ensureShareId(r3.drawId, newShareId);
    expect(new Set([id1, id2, id3]).size, "(2) 세 ID 가 모두 다르다").toBe(3);
    for (const id of [id1, id2, id3]) {
      expect(id, "(2) 공유 ID 꼴").toMatch(SHARE_ID_RE);
      for (const needle of [TOKEN_A, TOKEN_B, r1.drawId, r2.drawId, r3.drawId]) expect(id.includes(needle), `(2) ${id} 가 ${needle} 을 담지 않는다`).toBe(false);
    }

    // (3) 충돌 주입: r4 는 첫 호출이 id1 이고 다음부터 새 ID 를 낸다. r5 는 늘 id1 만 낸다.
    let calls = 0;
    const collideOnce = (): string => {
      calls += 1;
      return calls === 1 ? id1 : newShareId();
    };
    const id4 = await world.store.ensureShareId(r4.drawId, collideOnce);
    expect(id4, "(3) r4 가 받은 ID 가 id1 과 다르다").not.toBe(id1);
    expect(id4, "(3) r4 가 받은 ID 꼴").toMatch(SHARE_ID_RE);
    expect((await world.store.listShareRows()).find((row) => row.drawId === r1.drawId)?.shareId, "(3) r1 행의 ID 는 그대로다").toBe(id1);
    const stuck = await settle(() => world.store.ensureShareId(r5.drawId, () => id1));
    expect(stuck.ok, "(3) r5 는 던진다").toBe(false);
    expect(!stuck.ok && stuck.error instanceof ShareIdConflictError, "(3) r5 가 던진 오류 종류").toBe(true);
    const rows = await world.store.listShareRows();
    expect(rows.filter((row) => row.drawId === r5.drawId), "(3) r5 의 공유 행").toHaveLength(0);
    expect(rows.find((row) => row.drawId === r1.drawId)?.shareId, "(3) r5 가 거부된 뒤에도 r1 행의 ID").toBe(id1);
  });

  it(`${T008} — 결과 보기는 두 번 불러도 같은 공유 ID 를 내고 불태우기·토큰·뽑기 ID 칸이 없다 (${db})`, async () => {
    expectShareHead();
    const world = makeWorld(db);
    const { r1 } = await seedShareRecords(world);
    const id1 = await world.store.ensureShareId(r1.drawId, newShareId);

    const first = await expectOk(() => loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A)), "(4) loadResultView 첫 호출");
    const second = await expectOk(() => loadResultView(TOKEN_A, DAY0, 1, pd(world, TOKEN_A)), "(4) loadResultView 둘째 호출");

    for (const [label, view] of [["첫 호출", first], ["둘째 호출", second]] as const) {
      expect(view, `(4) ${label} 결과 보기`).not.toBeNull();
      expect(view?.shareId, `(4) ${label} view.shareId`).toBe(id1);
      const names = Object.keys(view ?? {});
      expect(names.filter((name) => ["burned", "token", "drawId"].includes(name)), `(4) ${label} 보기에 든 불태우기·토큰·뽑기 ID 칸`).toEqual([]);
    }
  });

  it(`${T008} — utm 없는 공유 주소는 그 뽑기의 공유 페이지 경로이고 개인 값이 새지 않는다 (${db})`, async () => {
    expectShareHead();
    const world = makeWorld(db);
    const { r1 } = await seedShareRecords(world);
    const id1 = await world.store.ensureShareId(r1.drawId, newShareId);

    const u = omikujiShareUrl(PROD_ORIGIN, id1);

    const url = new URL(u);
    expect(url.origin, "(5) 공유 주소 origin").toBe(PROD_ORIGIN);
    expect(url.pathname, "(5) 공유 주소 경로").toBe(`/omikuji/s/${id1}`);
    expect(url.search, "(5) 공유 주소 검색어").toBe(`?${SHARE_QUERY}`);
    for (const needle of leaks(r1)) expect(u.includes(needle), `(5) 공유 주소에 ${needle} 이 새지 않는다`).toBe(false);
    expect(omikujiSharePath(id1), "(5) omikujiSharePath").toBe(`/omikuji/s/${id1}`);
    expect(displayShareUrl(u), "(5) displayShareUrl").toBe(u.replace("https://", ""));
  });

  it(`${T008} — 공유 주소가 가리키는 공유 페이지는 오류 없이 그 뽑기의 단계 이름과 초장을 그리고 개인 값을 싣지 않는다 (${db})`, async () => {
    expectShareHead();
    const world = makeWorld(db);
    const { r1 } = await seedShareRecords(world);
    const id1 = await world.store.ensureShareId(r1.drawId, newShareId);

    const outcome = await outcomeOf(() => renderOmikujiSharedPage({ locale: "ko", shareId: id1 }, pd(world, null)));

    expect(outcome.kind, "(6) 공유 페이지 렌더 결과").toBe("value");
    const rendered = outcome.kind === "value" ? renderHtml(outcome.value) : null;
    expect(rendered, "(6) 렌더한 공유 페이지").not.toBeNull();
    expect(rendered?.text(i2Key("03.grade_name")), "(6) 03.grade_name 글").toBe("대운");
    expect(rendered?.text(i2Key("03.sijo_chojang")), "(6) 03.sijo_chojang 글").toBe(norm(verseFor("daeun", r1.verseNo)?.chojang ?? ""));
    for (const needle of leaks(r1)) expect(rendered?.html.includes(needle), `(6) 렌더 HTML 에 ${needle} 이 새지 않는다`).toBe(false);
  });

  it(`${T008} — 공유 보기의 키 집합은 여덟 칸이고 불태우기 칸이 없다 (${db})`, async () => {
    expectShareHead();
    const world = makeWorld(db);
    const { r1 } = await seedShareRecords(world);
    const id1 = await world.store.ensureShareId(r1.drawId, newShareId);

    const shared = await expectOk(() => loadSharedView(id1, pd(world, null)), "(6) loadSharedView");

    expect(shared, "(6) 공유 보기").not.toBeNull();
    expect(Object.keys(shared ?? {}).sort(), "(6) 공유 보기 키 집합").toEqual(["grade", "gradeName", "inkAlt", "inkSrc", "kstDay", "previewPath", "readingSummary", "sijo"]);
  });
});

// ---- TC-omikuji-draw-i3-012 ----

describe("TC-omikuji-draw-i3-012 omikuji_draw 의 visit", () => {
  /** `DAY0` 에서 k 일 뒤의 날짜다. */
  const d = (k: number): string => dayPlus(DAY0, k);
  const at = (k: number, drawIndex: 1 | 2 | 3) => ({ kstDay: d(k), drawIndex });
  const TITLE = "TC-omikuji-draw-i3-012 omikuji_draw 의 visit 은 첫 뽑기 first, 첫 날 다음 날부터 7일 안의 다른 날 처음 다시 뽑기 return, 그 밖 repeat 이다";

  /** 머리: 방문 구분 목록과 돌아옴 창 길이가 앞 증분 값 그대로다. */
  function expectHead(): void {
    expect([...OMIKUJI_VISITS], "머리: OMIKUJI_VISITS").toEqual(["first", "return", "repeat"]);
    expect(RETURN_WINDOW_DAYS, "머리: RETURN_WINDOW_DAYS").toBe(7);
  }

  /** 발급 요청 하나를 처리기에 보내고 응답 본문을 낸다. 처리기가 던지면 단언 실패로 멈춘다. */
  async function send(world: OmikujiTestWorld, requestKey: string, random: RandomSource, label: string): Promise<{ status: number; body: Record<string, unknown> }> {
    const handled = await expectOk(() => handleDrawRequest(drawReq({ requestKey, cookie: cookieOf(TOKEN_A) }), { store: world.store, clock: world.clock, random }), `${label} 처리기`);
    return { status: handled.status, body: handled.body as unknown as Record<string, unknown> };
  }

  // 저장소를 쓰지 않는 순수 함수 시험이라 이름 끝에 저장소 이름을 붙이지 않는다.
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
        const sent = await send(world, rk(index + 1), random, `(2) t(${k},${hour})`);
        expect(sent.status, `(2) t(${k},${hour}) 상태`).toBe(200);
        visits.push(sent.body.visit);
      }

      expect(visits, "(2) 응답 visit").toEqual(["first", "repeat", "return", "repeat"]);
    });
  }
});
