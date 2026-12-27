// @vitest-environment node
/**
 * 화면 하나가 데이터베이스를 차례로 몇 번 오가는지 지킨다.
 *
 * 데이터베이스가 먼 곳에 있어 한 번 오가는 데 약 0.2초가 든다. 결과 화면은 열두 번을 차례로 오가 3초 넘게 걸린 적이 있다(2026-12-27).
 * 한꺼번에 시작한 일은 모두 합쳐 한 번으로 센다. 열람 기록은 응답 뒤로 미루므로 화면이 기다리면 한 번 늘어 떨어진다. Workers 가 요청 하나에 여는 연결은 여섯까지라 일곱째부터는 다음 번으로 넘긴다.
 */
import { afterAll, beforeAll, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import type { D1Database, D1PreparedStatement } from "@/lib/db/d1";

/** 이만큼 모았다가 한꺼번에 답한다. 소유 쿠키의 서명을 확인하고 시작하는 읽기도 같은 번에 든다. */
const GATHER_MS = 150;
const CONNECTIONS = 6;

const held = vi.hoisted(() => ({ db: null as unknown, cookie: "", request: 0 }));

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: () => ({ env: { DB: held.db, OWNER_SECRET: "round-trips" }, ctx: { waitUntil: () => undefined } }),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ cookie: held.cookie, "user-agent": "Mozilla/5.0" }),
  cookies: async () => {
    const all = held.cookie.split("; ").filter(Boolean).map((part) => ({ name: part.slice(0, part.indexOf("=")), value: part.slice(part.indexOf("=") + 1) }));
    return {
      get: (name: string) => all.find((c) => c.name === name),
      getAll: () => all,
      has: (name: string) => all.some((c) => c.name === name),
      set: () => undefined,
    };
  },
}));
vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<object>()), connection: async () => undefined }));
// 시험의 react 는 브라우저판이라 cache 가 기억하지 않는다. 서버처럼 요청 하나 동안만 기억하게 한다.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  cache: <A extends unknown[], R>(run: (...args: A) => R) => {
    let request = -1;
    let seen = new Map<string, R>();
    return (...args: A): R => {
      if (request !== held.request) [request, seen] = [held.request, new Map()];
      const key = JSON.stringify(args);
      if (!seen.has(key)) seen.set(key, run(...args));
      return seen.get(key) as R;
    };
  },
}));

let far = false;
let trips = 0;
let writes: string[] = [];
const waiting: (() => void)[] = [];

function answer(): void {
  trips += 1;
  for (const go of waiting.splice(0, CONNECTIONS)) go();
  if (waiting.length > 0) setTimeout(answer, GATHER_MS);
}

/** 읽기도 쓰기도 모았다가 늦게 답한다. 묶음(batch)은 문장이 몇이든 한 번이다. 시험 자료를 넣는 동안에는 바로 답한다. */
function farAway(real: D1Database): D1Database {
  const inside = new Map<D1PreparedStatement, { sql: string; statement: D1PreparedStatement }>();
  const travel = async (sqls: readonly string[]) => {
    if (!far) return;
    writes.push(...sqls.filter((sql) => !/^\s*select\b/i.test(sql)));
    await new Promise<void>((go) => {
      if (waiting.push(go) === 1) setTimeout(answer, GATHER_MS);
    });
  };
  const wrap = (sql: string, statement: D1PreparedStatement): D1PreparedStatement => {
    const wrapped: D1PreparedStatement = {
      bind: (...values) => wrap(sql, statement.bind(...values)),
      first: async <T,>() => (await travel([sql]), statement.first<T>()),
      run: async <T,>() => (await travel([sql]), statement.run<T>()),
    };
    inside.set(wrapped, { sql, statement });
    return wrapped;
  };
  return {
    ...real,
    prepare: (sql) => wrap(sql, real.prepare(sql)),
    batch: async <T,>(statements: D1PreparedStatement[]) => {
      const all = statements.map((one) => inside.get(one)!);
      await travel(all.map((one) => one.sql));
      return real.batch<T>(all.map((one) => one.statement));
    },
  };
}

type Page = (props: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<object> }) => Promise<unknown>;

async function open(page: "result" | "match" | "invite" | "group", locale: string, id: string, owned: readonly string[] = []): Promise<number> {
  const { ownerCookieHeader } = await import("@/lib/ownership");
  const pages = {
    result: () => import("@/app/[locale]/result/[id]/page"),
    match: () => import("@/app/[locale]/match/[id]/page"),
    invite: () => import("@/app/[locale]/invite/[id]/page"),
    group: () => import("@/app/[locale]/group/[id]/page"),
  };
  const render = (await pages[page]()).default as unknown as Page;
  held.cookie = owned.length === 0 ? "" : await ownerCookieHeader(owned);
  held.request += 1;
  trips = 0;
  writes = [];
  try {
    await render({ params: Promise.resolve({ locale, id }), searchParams: Promise.resolve({}) });
    return trips;
  } finally {
    // 응답 뒤에 남은 기록이 다음 화면의 셈에 섞이지 않게 한다.
    await vi.waitFor(() => expect(waiting).toEqual([]));
  }
}

const made = { me: "", friend: "", match: "", group: "round-trips" };

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeAll(async () => {
  vi.stubEnv("OWNER_SECRET", "round-trips");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  held.db = farAway(sqliteD1());
  const { saveReading, saveMatch } = await import("@/lib/store");
  const { getGroupStore } = await import("@/server/groups/group-store");
  // 지어낸 생일이다.
  const people = await Promise.all(
    ["1991-03-04", "1988-11-20", "1990-01-02", "1985-07-08", "1996-12-24"].map((date) => saveReading({ date, time: "14:30", gender: "female" })),
  );
  [made.me, made.friend] = [people[0]!.id, people[1]!.id];
  made.match = (await saveMatch(made.me, made.friend)).id;
  const groups = getGroupStore();
  const now = new Date();
  await groups.createGroup({ id: made.group, creatorResultId: made.me, requestId: "q0", now });
  for (const [i, person] of people.slice(1).entries()) await groups.addMember({ groupId: made.group, resultId: person.id, requestId: `q${i + 1}`, now });
  far = true;
});
afterAll(() => vi.unstubAllEnvs());

it("결과 화면은 만든 사람에게도 받은 사람에게도 한 번에 다 읽는다", async () => {
  expect(await open("result", "ko", made.me, [made.me])).toBe(1);
  expect(await open("result", "en", made.me, [made.me])).toBe(1);
  expect(await open("result", "ko", made.me)).toBe(1);
});

it("궁합 화면은 궁합을 읽고 두 사람을 읽어 두 번이다", async () => {
  expect(await open("match", "ko", made.match, [made.me])).toBe(2);
  expect(await open("match", "ko", made.match, [made.friend])).toBe(2);
  expect(await open("match", "ko", made.match)).toBe(2);
});

it("초대 화면은 모인 사람도 전에 만든 결과도 한 번에 읽는다", async () => {
  expect(await open("invite", "ko", made.me, [made.me])).toBe(1);
  expect(await open("invite", "ko", made.me, [made.friend])).toBe(1);
});

it("그룹 화면은 사람이 다섯이어도 세 번이다", async () => {
  expect(await open("group", "ko", made.group, [made.me])).toBe(3);
});

it("초대받은 사람이 생일을 넣으면 결과와 궁합을 한 번에 쓴다", async () => {
  const { submitMatch } = await import("@/lib/birth-submit");
  const form = new FormData();
  for (const [name, value] of Object.entries({ locale: "ko", inviterId: made.me, date: "1993-03-17", time: "10:00" })) form.set(name, value);
  held.cookie = "";
  held.request += 1;
  trips = 0;
  writes = [];

  expect(await submitMatch(form)).toMatchObject({ ok: true });

  expect(trips).toBe(1);
  expect(writes).toHaveLength(2);
});

it("있는 화면만 열람을 적는다. 없는 주소는 찾을 수 없다고만 하고 아무것도 쓰지 않는다", async () => {
  await open("result", "ko", made.me);
  expect(writes).toHaveLength(1);
  for (const page of ["result", "match", "invite"] as const) {
    await expect(open(page, "ko", "no-such-id"), page).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
    expect(writes, page).toEqual([]);
  }
  // 없는 그룹은 404 가 아니라 자기 안내 화면을 그린다.
  await open("group", "ko", "no-such-id");
  expect(writes).toEqual([]);
});
