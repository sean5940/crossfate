// @vitest-environment node
/**
 * 메인 결과 수 인수 테스트다. TC-epic-20261102-008·009·010·011·012 를 본다.
 *
 * 새 첫 화면은 결과 수 줄을 그리지 않는다. 그래서 셈·캐시·쉼은 `getHomeReadingCount` 를 바로 불러 보고
 * 화면은 원천이 실패하거나 늦어도 제때 그려지는지만 본다.
 * 머리 단언: 각 시험 첫 줄이 `assertHead()` 를 불러 영어가 켜졌는지 본다.
 * 컨트롤은 렌더한 문서에 `main` 이 있다는 것과, 시드를 직접 SQL·`store.json` 키 수로 센 값이 기대 수와 같다는 것이다.
 * 이 두 가지는 스텁 원천(늘 0)을 거치지 않아 스텁 위에서도 통과한다.
 * 모든 시험은 `resetReadingCountCache()` 로 시작하고 `HOME_READING_COUNT` 를 정하지 않는다.
 * 시계는 `Date` 만 옮기고 500ms 겨루기와 2초 지연은 실제 타이머로 돈다.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";
import { isLocaleEnabled } from "@/i18n/config";
import { d1Store, type D1Database } from "@/lib/db/d1";
import {
  READING_COUNT_MIN,
  READING_COUNT_RETRY_AFTER_MS,
  READING_COUNT_TIMEOUT_MS,
  READING_COUNT_TTL_MS,
  getHomeReadingCount,
  resetReadingCountCache,
} from "@/server/home/reading-count";

import { settle } from "../open-to-unlock/support/assert-helpers";
import { restoreEnv, stubEnglishEnv } from "./support/context-parts";
import { BIRTH_FIXTURE, NOW, NOW_ISO, restoreClock, useFixedNow } from "./support/fixtures";
import { byKey, epicKey } from "./support/keys";
import {
  countSeededFile,
  d1ReadingWorld,
  delayedSource,
  fileReadingWorld,
  fixedSource,
  removeWorld,
  resetReadingCountDoubles,
  seedD1,
  seedFile,
  throwingSource,
  useReadingCountSource,
} from "./support/reading-count";
import { renderStreamDocument, type StreamDocument } from "./support/tc-helpers";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/context-parts")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count-source", async (importOriginal) =>
  (await import("./support/reading-count")).readingCountSourceModuleOf(await importOriginal<object>()),
);

vi.setConfig({ testTimeout: 120_000 });

const opened: StreamDocument[] = [];
const dirs: string[] = [];

beforeEach(() => {
  stubEnglishEnv();
  // 그룹 카드는 그룹 단계가 열렸을 때만 그린다. 운영처럼 연 상태에서 카드 셋을 본다.
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  resetReadingCountCache();
});

afterEach(async () => {
  for (const doc of opened.splice(0)) doc.close();
  for (const dir of dirs.splice(0)) await removeWorld(dir);
  restoreClock();
  restoreEnv();
  resetReadingCountDoubles();
  vi.restoreAllMocks();
});

function assertHead(): void {
  expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
}

/** 메인을 렌더한다. 던지면 assertion 으로 끝낸다. */
async function renderHome(locale: "ko" | "en"): Promise<Document> {
  const rendered = await settle(() => renderStreamDocument(homePageElement(locale)));
  expect(rendered.ok, `${locale} 메인 렌더가 던지지 않아야 한다`).toBe(true);
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  expect(rendered.value.document.querySelector("main"), `${locale} 메인 문서에 main 이 있어야 한다`).not.toBeNull();
  return rendered.value.document;
}

async function sqlCount(db: D1Database, table: "readings" | "matches"): Promise<number> {
  const row = await db.prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
  return row?.n ?? -1;
}

async function insertReading(db: D1Database, id: string): Promise<void> {
  await db
    .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
    .bind(id, null, JSON.stringify(BIRTH_FIXTURE), NOW_ISO)
    .run();
}

/** 골라 둔 원천으로 결과 수를 읽는다. 던지면 assertion 으로 끝낸다. */
async function readCount(): Promise<number | null> {
  const result = await settle(() => getHomeReadingCount());
  expect(result.ok, "getHomeReadingCount 는 던지지 않는다").toBe(true);
  if (!result.ok) throw result.error;
  return result.value;
}

function expectThreeCards(document: Document, what: string): void {
  for (const id of ["personal", "group", "match"] as const) {
    expect(byKey(document, epicKey(`01.card_${id}`)), `${what} ${id} 카드`).not.toBeNull();
  }
}

describe("메인 결과 수", () => {
  it("TC-epic-20261102-008 결과 수는 남아 있는 개인·궁합 결과의 합이고 두 저장소가 같은 수를 낸다", async () => {
    assertHead();
    const d1 = await d1ReadingWorld();
    const file = await fileReadingWorld();
    dirs.push(file.dir);
    const d1Ids = await seedD1(d1.db, { personal: 1200, match: 40 });
    const fileIds = await seedFile(file.dir, { personal: 1200, match: 40 });

    // 첫 결과는 궁합 시드가 양쪽으로 쓰므로 지우지 않는다. 지울 5건은 열한 번째부터다.
    const d1Store_ = d1Store(d1.db);
    for (const id of d1Ids.readingIds.slice(10, 15)) await d1Store_.deleteReading(id);
    const filePath = path.join(file.dir, "store.json");
    const parsed = JSON.parse(await readFile(filePath, "utf8")) as { readings: Record<string, unknown> };
    for (const id of fileIds.readingIds.slice(10, 15)) delete parsed.readings[id];
    await writeFile(filePath, JSON.stringify(parsed), "utf8");

    // 컨트롤: 구현 원천을 거치지 않고 센 값이 1195·40 이다.
    expect([await sqlCount(d1.db, "readings"), await sqlCount(d1.db, "matches")]).toEqual([1195, 40]);
    expect(await countSeededFile(file.dir)).toEqual({ personal: 1195, match: 40 });

    for (const [name, source] of [["D1", d1.source], ["파일", file.source]] as const) {
      const counts = await settle(() => source.countReadings());
      expect(counts.ok ? counts.value : counts.error, `${name} countReadings`).toEqual({ personal: 1195, match: 40 });
      resetReadingCountCache();
      const total = await settle(() => getHomeReadingCount({ source }));
      expect(total.ok ? total.value : total.error, `${name} getHomeReadingCount`).toBe(1235);
    }
  });

  it("TC-epic-20261102-009 결과 수가 99 면 값이 없고 하나 더해 100 이 되면 갱신 뒤 100 을 낸다", async () => {
    assertHead();
    useFixedNow();
    const { db, source } = await d1ReadingWorld();
    await seedD1(db, { personal: 60, match: 39 });
    expect([await sqlCount(db, "readings"), await sqlCount(db, "matches")], "컨트롤: 시드 60·39").toEqual([60, 39]);
    useReadingCountSource(source);

    expect(READING_COUNT_MIN).toBe(100);
    expect(await readCount(), "99 일 때").toBeNull();
    const before = await renderHome("ko");
    const beforeText = before.body.textContent ?? "";
    expect(beforeText).not.toContain("지금까지");
    expect(beforeText).not.toContain("99번");
    expectThreeCards(before, "99 일 때");

    await insertReading(db, "seed-r-extra");
    vi.setSystemTime(new Date(NOW().getTime() + READING_COUNT_TTL_MS + 1));
    expect(await readCount(), "100 이 된 뒤").toBe(100);

    resetReadingCountCache();
    const low = fixedSource({ personal: 99, match: 0 });
    const lowResult = await settle(() => getHomeReadingCount({ source: low }));
    expect(lowResult.ok ? lowResult.value : lowResult.error, "99 → null").toBeNull();
    resetReadingCountCache();
    const high = fixedSource({ personal: 0, match: 100 });
    const highResult = await settle(() => getHomeReadingCount({ source: high }));
    expect(highResult.ok ? highResult.value : highResult.error, "100 → 100").toBe(100);
  });

  it("TC-epic-20261102-010 결과 수 조회가 실패해도 메인이 정상 렌더된다", async () => {
    assertHead();
    const source = throwingSource(new Error("d1 down"));
    useReadingCountSource(source);
    const logged = [vi.spyOn(console, "error").mockImplementation(() => undefined), vi.spyOn(console, "warn").mockImplementation(() => undefined)];

    expect(await readCount(), "실패 때").toBeNull();
    expect(source.calls, "컨트롤: 실패하는 원천을 불렀다").toBe(1);

    const first = await renderHome("ko");
    expect(first.body.textContent ?? "").not.toContain("지금까지");
    expectThreeCards(first, "실패 때");
    expect(logged.reduce((sum, spy) => sum + spy.mock.calls.length, 0), "서버 로그 기록").toBeGreaterThanOrEqual(1);

    const callsAfterFirst = source.calls;
    expect(await readCount(), "쉼 안의 값").toBeNull();
    expect(source.calls, `쉼(${READING_COUNT_RETRY_AFTER_MS}ms) 안에서는 원천을 다시 부르지 않는다`).toBe(callsAfterFirst);
  });

  it("TC-epic-20261102-011 결과 수 조회가 2초 걸려도 메인이 1초 안에 렌더된다", async () => {
    assertHead();
    const source = delayedSource({ personal: 500, match: 0 }, 2000);
    useReadingCountSource(source);

    expect(READING_COUNT_TIMEOUT_MS).toBe(500);
    const startedAt = performance.now();
    const first = await renderHome("ko");
    const elapsed = performance.now() - startedAt;
    expect(elapsed, "렌더 걸린 시간(ms)").toBeLessThan(1000);
    expectThreeCards(first, "늦은 조회");

    // 화면이 결과 수를 부르든 안 부르든 같은 상태에서 시작하려고 캐시를 비우고 바로 부른다.
    resetReadingCountCache();
    const readStartedAt = performance.now();
    expect(await readCount(), "늦은 조회의 값").toBeNull();
    expect(performance.now() - readStartedAt, "늦은 조회를 기다린 시간(ms)").toBeLessThan(1000);

    await new Promise((resolve) => setTimeout(resolve, 2100));
    const callsAfterWait = source.calls;
    expect(await readCount(), "늦게 끝난 값").toBe(500);
    expect(source.calls, "늦게 끝난 값은 캐시에 남는다").toBe(callsAfterWait);
  }, 30_000);

  it("TC-epic-20261102-012 결과가 늘면 60분 안에 결과 수가 따라간다", async () => {
    assertHead();
    useFixedNow();
    const { db, source } = await d1ReadingWorld();
    await seedD1(db, { personal: 500, match: 0 });
    expect(await sqlCount(db, "readings"), "컨트롤: 시드 500").toBe(500);
    useReadingCountSource(source);

    expect(await readCount(), "처음 읽은 값").toBe(500);

    for (let i = 0; i < 10; i += 1) await insertReading(db, `seed-r-extra-${i}`);
    vi.setSystemTime(new Date(NOW().getTime() + 60 * 60 * 1000));
    expect(await readCount(), "60분 뒤 값").toBe(510);
    expect(READING_COUNT_TTL_MS).toBeLessThanOrEqual(3_600_000);
  });
});
