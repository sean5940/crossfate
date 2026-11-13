// @vitest-environment node
/**
 * 인수 테스트가 node 환경에서 기대는 사실을 확인하는 파일이다.
 * 시간대를 런타임에 바꿀 수 있는지, server-only 를 대체하면 서버 모듈을 불러올 수 있는지,
 * report-content-source 를 가짜 리포트 원천으로 바꿔 끼울 수 있는지,
 * match-paid-items-source 를 가짜 궁합 유료 항목 원천으로 바꿔 끼울 수 있는지,
 * node 파일에서 jsdom 의 JSDOM 으로 HTML 을 읽어 data-ux-key 요소를 찾을 수 있는지,
 * 세션 P·O 의 Request 와 next/headers 대체가 쿠키를 세션마다 다르게 내는지,
 * 시험용 SQLite(sqliteD1)가 인수 테스트의 SQL 꼴(returning, ?1 자리표시, julianday)을 받는지를 본다.
 */

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { FIXTURE_SUBJECTS, MISSING_SUBJECT_ID, fixtureReport } from "./support/fixtures";
import { fixtureMatchPaidItems } from "./support/match-paid-items";
import { SESSION_O, requestOf, resetSession, sessionP, useSession } from "./support/sessions";
import { createRecordingD1 } from "./support/sqlite";
import { setTimeZone, withTimeZone } from "./support/timezone";

// 루트 node_modules 에는 server-only 가 없고 apps/web 에만 있다.
// vi.mock("server-only", ...) 는 키가 어긋나 "This module cannot be imported from a Client Component module" 로 실패한다.
// 그래서 apps/web 쪽 실제 파일 경로로 대체한다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/open-step/report-content-source", async () => (await import("./support/report-source-mock")).reportContentSourceModule);
vi.mock("@/server/open-step/match-paid-items-source", async () => (await import("./support/match-paid-items")).matchPaidItemsSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/sessions")).nextHeadersSessionModule);

const originalTz = process.env.TZ;

afterEach(() => {
  if (originalTz === undefined) delete process.env.TZ;
  else process.env.TZ = originalTz;
});

describe("env: node 실행 환경", () => {
  it("env: TZ 를 UTC 에서 Asia/Seoul 로 바꾸면 로컬 시각 오프셋이 0분에서 -540분으로 따라 바뀐다", () => {
    process.env.TZ = "UTC";
    expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(0);

    process.env.TZ = "Asia/Seoul";
    expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(-540);
  });

  it("env: server-only 를 대체하면 report-content 를 불러오고 loadReportSections 가 함수로 나온다", async () => {
    const reportContent = await import("@/server/open-step/report-content");

    expect(typeof reportContent.loadReportSections).toBe("function");
  });
});

// 실행 환경의 TZ 가 무엇이든 같은 결과가 나오도록 시험마다 바깥 시간대를 먼저 직접 맞춘다.
// 시험이 끝나면 위 afterEach 가 처음 값으로 되돌린다.
describe("env: 시간대 도우미", () => {
  const januaryOffset = () => new Date(2026, 0, 1).getTimezoneOffset();

  it("env: withTimeZone 으로 America/Los_Angeles 를 고르면 구간 안의 1월 로컬 시각 오프셋이 480분이다", async () => {
    process.env.TZ = "UTC";

    const offsetInside = await withTimeZone("America/Los_Angeles", januaryOffset);

    expect(offsetInside).toBe(480);
  });

  it("env: UTC 로 맞춰 둔 뒤 withTimeZone 구간이 끝나면 1월 로컬 시각 오프셋이 다시 0분이다", async () => {
    process.env.TZ = "UTC";

    await withTimeZone("America/Los_Angeles", januaryOffset);

    expect(januaryOffset()).toBe(0);
  });

  it("env: 원래 TZ 가 없었으면 setTimeZone 이 돌려준 함수를 부를 때 TZ 키가 지워지고 문자열 undefined 도 남지 않는다", () => {
    delete process.env.TZ;
    const restore = setTimeZone("America/Los_Angeles");

    restore();

    expect("TZ" in process.env).toBe(false);
    expect(process.env.TZ).toBeUndefined();
  });

  it("env: withTimeZone 의 run 이 던져도 TZ 가 원래 값 Asia/Seoul 로 돌아온다", async () => {
    process.env.TZ = "Asia/Seoul";

    const run = withTimeZone("America/Los_Angeles", () => {
      throw new Error("run 에서 던짐");
    });

    await expect(run).rejects.toThrow("run 에서 던짐");
    expect(process.env.TZ).toBe("Asia/Seoul");
    expect(januaryOffset()).toBe(-540);
  });

  it("env: 모르는 시간대 이름 America/Los_Angels 를 withTimeZone 에 넘기면 던지고 TZ 는 처음 값 Asia/Seoul 그대로다", async () => {
    process.env.TZ = "Asia/Seoul";

    const run = withTimeZone("America/Los_Angels", januaryOffset);

    await expect(run).rejects.toThrow("America/Los_Angels");
    expect(process.env.TZ).toBe("Asia/Seoul");
  });

  it("env: 대소문자만 다른 시간대 이름 america/los_angeles 를 withTimeZone 에 넘기면 던지고 TZ 는 처음 값 Asia/Seoul 그대로다", async () => {
    process.env.TZ = "Asia/Seoul";

    const run = withTimeZone("america/los_angeles", januaryOffset);

    await expect(run).rejects.toThrow("america/los_angeles");
    expect(process.env.TZ).toBe("Asia/Seoul");
    expect(januaryOffset()).toBe(-540);
  });
});

describe("env: 리포트 원천 대체", () => {
  it("env: report-content-source 를 대체하면 표준 subjectId 는 가짜 리포트 그대로 돌아온다", async () => {
    const { getReportContentSource } = await import("@/server/open-step/report-content-source");
    const standardSubjectId = FIXTURE_SUBJECTS["luck-deep"][0];

    const report = await getReportContentSource().report("luck-deep", standardSubjectId);

    expect(report).toEqual(fixtureReport("luck-deep", standardSubjectId));
  });

  it("env: report-content-source 를 대체하면 없는 subjectId 에는 null 이 돌아온다", async () => {
    const { getReportContentSource } = await import("@/server/open-step/report-content-source");

    const report = await getReportContentSource().report("luck-deep", MISSING_SUBJECT_ID);

    expect(report).toBeNull();
  });
});

describe("env: 궁합 유료 항목 원천 대체", () => {
  it("env: match-paid-items-source 를 대체하면 표준 subjectId 는 가짜 궁합 유료 항목 그대로 돌아온다", async () => {
    const { getMatchPaidItemsSource } = await import("@/server/open-step/match-paid-items-source");
    const standardSubjectId = FIXTURE_SUBJECTS["match-deep"][0];

    const items = await getMatchPaidItemsSource().items(standardSubjectId);

    expect(items).toEqual(fixtureMatchPaidItems(standardSubjectId));
  });

  it("env: match-paid-items-source 를 대체하면 없는 subjectId 에는 null 이 돌아온다", async () => {
    const { getMatchPaidItemsSource } = await import("@/server/open-step/match-paid-items-source");

    const items = await getMatchPaidItemsSource().items(MISSING_SUBJECT_ID);

    expect(items).toBeNull();
  });
});

describe("env: node 파일의 jsdom", () => {
  it("env: node 파일에서 new JSDOM 으로 읽은 문서에서 data-ux-key 요소를 찾는다", () => {
    const { document } = new JSDOM('<div data-ux-key="x"></div>').window;

    const found = document.querySelector('[data-ux-key="x"]');

    expect(found?.tagName).toBe("DIV");
  });
});

describe("env: 세션 P·O 대체", () => {
  // 현재 세션과 OWNER_SECRET 은 다음 시험으로 이어지므로 시험마다 resetSession 으로 세션 O 와 처음 열쇠로 되돌린다.
  afterEach(resetSession);

  it("env: 세션 O 로 만든 Request 에는 cookie 헤더가 없다", () => {
    const request = requestOf(SESSION_O, "http://localhost/result/luck-subject-a");

    expect(request.headers.get("cookie")).toBeNull();
  });

  it("env: 세션 P 로 만든 Request 의 cookie 헤더에는 own_luck-subject-a= 로 시작하는 쿠키가 든다", () => {
    const request = requestOf(sessionP(), "http://localhost/result/luck-subject-a");

    const cookies = request.headers.get("cookie")?.split("; ") ?? [];

    expect(cookies.some((cookie) => cookie.startsWith("own_luck-subject-a="))).toBe(true);
  });

  it("env: next/headers 를 세션 도우미로 바꾸고 세션 P 를 고르면 cookies().get 이 own_luck-subject-a 쿠키를 돌려준다", async () => {
    const { cookies } = await import("@/node_modules/next/headers.js");
    const session = sessionP();
    useSession(session);

    const cookie = (await cookies()).get("own_luck-subject-a");

    expect(cookie).toEqual({ name: "own_luck-subject-a", value: session.cookies.get("own_luck-subject-a") });
  });

  it("env: next/headers 를 세션 도우미로 바꾸고 세션 O 를 고르면 cookies().get 이 undefined 를 돌려준다", async () => {
    const { cookies } = await import("@/node_modules/next/headers.js");
    useSession(SESSION_O);

    const cookie = (await cookies()).get("own_luck-subject-a");

    expect(cookie).toBeUndefined();
  });

  it("env: next/headers 를 세션 도우미로 바꾸면 headers() 의 cookie 가 세션 P 에는 있고 세션 O 에는 없다", async () => {
    const { headers } = await import("@/node_modules/next/headers.js");

    useSession(sessionP());
    const cookieOfP = (await headers()).get("cookie");
    useSession(SESSION_O);
    const cookieOfO = (await headers()).get("cookie");

    expect(cookieOfP).toContain("own_luck-subject-a=");
    expect(cookieOfO).toBeNull();
  });
});

describe("env: SQLite 방언", () => {
  const insertPurchase = async (db: ReturnType<typeof sqliteD1>) => {
    await db
      .prepare(
        "insert into purchases (id, product_id, target_id, settled, paid_at, amount, payment_id) values (?, ?, ?, ?, ?, ?, ?)",
      )
      .bind("purchase-1", "luck-deep", "luck-subject-a", 1, "2026-11-02T10:00:00+09:00", 9900, "pay-1")
      .run();
  };

  it("env: 익명 ? 자리표시의 update returning 은 처음에는 바뀐 값을 돌려주고 같은 문장을 다시 부르면 null 이다", async () => {
    const db = sqliteD1();
    await insertPurchase(db);
    const sql = "update purchases set refunded_at = ? where id = ? and refunded_at is null returning refunded_at";

    const first = await db.prepare(sql).bind("2026-11-03T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();
    const again = await db.prepare(sql).bind("2026-11-04T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();

    expect(first).toEqual({ refunded_at: "2026-11-03T10:00:00+09:00" });
    expect(again).toBeNull();
  });

  // ADR-0001 의 SQL 은 ?1 ?2 꼴이다. 감싸지 않은 sqliteD1() 이 이 꼴에 위치 인자를 묶는지는 Node 판마다 다르다.
  // 22.19 는 column index out of range 로 던지고 22.23 은 묶는다. .nvmrc 가 판을 고정해도 로컬에서 다른 판을 쓸 수 있다.
  // 그래서 판에 기대지 않고 ?1 꼴을 쓰는 시험은 지원 모듈의 감싼 D1(createRecordingD1().db)을 거친다.
  it("env: 감싼 D1 은 ?1 ?2 자리표시의 update returning 에서 처음에는 바뀐 값을 돌려주고 다시 부르면 null 이다", async () => {
    const { raw, db } = createRecordingD1();
    await insertPurchase(raw);
    const sql = "update purchases set refunded_at = ?1 where id = ?2 and refunded_at is null returning refunded_at";

    const first = await db.prepare(sql).bind("2026-11-03T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();
    const again = await db.prepare(sql).bind("2026-11-04T10:00:00+09:00", "purchase-1").first<{ refunded_at: string }>();

    expect(first).toEqual({ refunded_at: "2026-11-03T10:00:00+09:00" });
    expect(again).toBeNull();
  });

  it("env: julianday 로 비교하면 +09:00 오프셋의 09:30 이 Z 표기 01:00 보다 앞선 시각이다", async () => {
    const db = sqliteD1();

    const row = await db
      .prepare("select julianday('2026-12-02T09:30:00+09:00') < julianday('2026-12-02T01:00:00Z') as earlier")
      .first<{ earlier: number }>();

    expect(row).toEqual({ earlier: 1 });
  });
});
