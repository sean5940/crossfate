// @vitest-environment node
/**
 * omikuji-draw 인수 테스트(node 루트)가 기대는 시험 환경이 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.ts` 파일에 있다.
 * 보는 것: 두 시험 루트가 CIC-0001 제외 패턴에 걸리고 CIC-0002 명령이 ci.yml 에 있다.
 * server-only 대체가 서고 sqliteD1 이 node 에서 돈다. 도우미(seedRecord·makeStore·홀더)가 서고 임시 디렉터리를 지운다.
 */

import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ANXIETY_TERMS, BAD_TOKEN, DAY0, DAY1, EXPECTED_SHARE, GRADES, GRADE_NAMES, HYUNG, PRICE_RE, PROD_ORIGIN, PUSH_TERMS, SHAKE_STEP, T0, T_LAST, T_NEXT, TOKEN_A, TOKEN_B, TOKEN_RE, needSamples, remainingLine, resultPathOf } from "./support/constants";
import {
  STORE_KINDS,
  clockAt,
  cookieParts,
  cookieValueOf,
  dayPlus,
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
  unfreezeNow,
  type MadeStore,
} from "./support/helpers";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/helpers")).nextHeadersCookieModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REQUEST_KEY_SHAPE = /^[A-Za-z0-9-]{16,64}$/;
const madeStores: MadeStore[] = [];

async function makeTracked(kind: "d1" | "file"): Promise<MadeStore> {
  const made = await makeStore(kind);
  madeStores.push(made);
  return made;
}

afterEach(async () => {
  for (const made of madeStores.splice(0)) await made.dispose();
  resetDrawHolder();
  unfreezeNow();
  vi.unstubAllEnvs();
});

/** vitest 의 제외 패턴(glob)을 정규식으로 바꾼다. 이 파일이 쓰는 `**` 와 `*` 만 다룬다. */
function globToRegExp(glob: string): RegExp {
  const body = glob
    .split("**")
    .map((part) => part.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[^/]*"))
    .join(".*");
  return new RegExp(`^${body}$`);
}

const CI_YML = readFileSync(new URL("../../../.github/workflows/ci.yml", import.meta.url), "utf8");

describe("env: 시험 루트와 CI 명령", () => {
  it("env: 두 시험 루트의 파일은 CIC-0001 의 제외 패턴에 걸리고 일반 단위 시험 경로는 걸리지 않는다", () => {
    const excluded = /run: corepack pnpm test --exclude '([^']+)'/.exec(CI_YML)?.[1];
    expect(excluded, "ci.yml 의 CIC-0001 test 명령").toBe("**/acceptance/**");
    const pattern = globToRegExp(excluded ?? "");

    expect(pattern.test("test/acceptance/omikuji-draw/env.test.tsx")).toBe(true);
    expect(pattern.test("integration_test/acceptance/omikuji-draw/env.test.ts")).toBe(true);
    expect(pattern.test("apps/web/server/omikuji/__tests__/omikuji.test.ts")).toBe(false);
  });

  it("env: ci.yml 의 CIC-0002 명령이 두 시험 루트를 인수 시험 경로로 돌린다", () => {
    expect(CI_YML).toContain("run: corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json");
    expect(CI_YML).toContain("name: ultra-acceptance-report");
  });
});

describe("env: 모듈 대체", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 결과 보기 모듈을 불러오고 단계마다 수묵화 경로를 낸다", async () => {
    const mod = await import("@/server/omikuji/result-view");

    expect(mod.inkArtSrc("daeun")).toBe("/omikuji/ink/daeun.webp");
    expect(GRADES.map((grade) => mod.inkArtSrc(grade))).toEqual(GRADES.map((grade) => `/omikuji/ink/${grade}.webp`));
  });

  it("env: next/headers 대체는 홀더에 토큰을 두면 omikuji_token 쿠키와 cookie 머리로 낸다", async () => {
    const { cookies, headers } = await import("@/node_modules/next/headers.js");
    drawHolder.token = TOKEN_A;

    expect((await cookies()).get("omikuji_token")?.value).toBe(TOKEN_A);
    expect((await headers()).get("cookie")).toBe(`omikuji_token=${TOKEN_A}`);
  });

  it("env: next/headers 대체는 홀더가 비어 있으면 쿠키도 cookie 머리도 없다", async () => {
    const { cookies, headers } = await import("@/node_modules/next/headers.js");
    resetDrawHolder();

    expect((await cookies()).get("omikuji_token")).toBeUndefined();
    expect((await headers()).get("cookie")).toBeNull();
  });
});

describe("env: sqliteD1 과 저장소", () => {
  it("env: sqliteD1() 을 node 환경에서 부르면 select 1 이 한 줄 읽힌다", async () => {
    const { sqliteD1 } = await import("@/lib/__tests__/sqliteD1");

    const row = await sqliteD1().prepare("select 1 as one").first<{ one: number }>();

    expect(row).toEqual({ one: 1 });
  });

  it("env: d1 저장소의 DB 는 번호 자리표시 ?1 을 두 번 써도 같은 값이 묶인다", async () => {
    const made = await makeTracked("d1");

    const row = await made.db?.prepare("select ?1 as a, ?1 as b").bind(7).first<{ a: number; b: number }>();

    expect(row).toEqual({ a: 7, b: 7 });
  });

  it("env: 파일 저장소는 임시 디렉터리를 만들고 dispose 하면 지운다", async () => {
    const made = await makeTracked("file");
    const dir = made.dir ?? "";

    expect(dir.startsWith(tmpdir())).toBe(true);
    expect(existsSync(dir)).toBe(true);
    await made.dispose();
    expect(existsSync(dir)).toBe(false);
  });

  it("env: 두 저장소 모두 DrawStore 의 여섯 메서드를 가진다", async () => {
    const methods = ["issueDraw", "findDraw", "countDraws", "listTokenDraws", "purgeIssuedBefore", "listDrawRows"] as const;

    for (const kind of STORE_KINDS) {
      const made = await makeTracked(kind);
      for (const method of methods) expect(typeof made.store[method], `${kind} ${method}`).toBe("function");
    }
  });

  it("env: seedRecord 는 안 준 칸을 기본값으로 채우고 요청 키가 요청 키 꼴에 맞는다", () => {
    const record = seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: "daeun" });

    expect(record.drawId).toBe("draw-id-zz9-daeun");
    expect(record.issuedAt.toISOString()).toBe(T0);
    expect(Number.isInteger(record.verseNo)).toBe(true);
    expect(REQUEST_KEY_SHAPE.test(record.requestKey)).toBe(true);
  });

  it("env: seedRecord 에 verseNo·drawId·요청 키를 주면 그 값이 그대로 남는다", () => {
    const record = seedRecord({ token: TOKEN_B, kstDay: DAY1, drawIndex: 3, grade: "daehyung", verseNo: 2, drawId: "id-1", requestKey: rk(9) });

    expect([record.verseNo, record.drawId, record.requestKey, record.drawIndex, record.kstDay]).toEqual([2, "id-1", rk(9), 3, DAY1]);
  });

  it("env: seedStore 는 시드를 회차 순서와 상관없이 넣어 메모리 저장소에 회차가 기록과 같게 남긴다", async () => {
    const { createMemoryDrawStore } = await import("@/server/omikuji/memory-draw-store");
    const store = createMemoryDrawStore();

    await seedStore(store, [
      seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 3, grade: "daehyung" }),
      seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: "daeun" }),
      seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 2, grade: "botong" }),
    ]);

    expect(await store.countDraws(TOKEN_A, DAY0)).toBe(3);
    expect((await store.findDraw(TOKEN_A, DAY0, 2))?.grade).toBe("botong");
    expect((await store.findDraw(TOKEN_A, DAY0, 3))?.grade).toBe("daehyung");
  });

  it("env: seedStore 는 회차가 이어지지 않는 시드를 단언 실패로 알린다", async () => {
    const { createMemoryDrawStore } = await import("@/server/omikuji/memory-draw-store");

    await expect(seedStore(createMemoryDrawStore(), [seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 2, grade: "soun" })])).rejects.toThrow(/회차/);
  });
});

describe("env: 요청·쿠키·시각 도우미", () => {
  it("env: drawReq 는 운영 주소의 뽑기 주소로 POST 하고 본문에 requestKey 를 담는다", async () => {
    const request = drawReq({ requestKey: rk(1), extra: { input: "shake" } });

    expect(request.method).toBe("POST");
    expect(request.url).toBe(`${PROD_ORIGIN}/api/omikuji/draws`);
    expect(request.headers.get("content-type")).toBe("application/json");
    expect(await request.json()).toEqual({ requestKey: rk(1), input: "shake" });
  });

  it("env: drawReq 는 쿠키를 주면 cookie 머리를 달고 안 주면 머리가 없다", () => {
    expect(drawReq({ requestKey: rk(1), cookie: `omikuji_token=${TOKEN_A}` }).headers.get("cookie")).toBe(`omikuji_token=${TOKEN_A}`);
    expect(drawReq({ requestKey: rk(1) }).headers.get("cookie")).toBeNull();
  });

  it("env: drawReq 는 contentType·headers·rawBody 를 그대로 쓴다", async () => {
    const request = drawReq({ contentType: "text/plain", headers: { "x-test": "1" }, rawBody: "{깨진" });

    expect(request.headers.get("content-type")).toBe("text/plain");
    expect(request.headers.get("x-test")).toBe("1");
    expect(await request.text()).toBe("{깨진");
  });

  it("env: cookieValueOf 는 Set-Cookie 첫 조각의 값을 내고 글이 없으면 빈 글이다", () => {
    expect(cookieValueOf(`omikuji_token=${TOKEN_A}; Path=/; HttpOnly`)).toBe(TOKEN_A);
    expect(cookieValueOf(null)).toBe("");
    expect(TOKEN_RE.test(cookieValueOf(`omikuji_token=${TOKEN_A}; Path=/`))).toBe(true);
  });

  it("env: cookieParts 는 이름·값과 속성 조각을 앞뒤 공백 없이 나눈다", () => {
    expect(cookieParts(`omikuji_token=${TOKEN_A}; Path=/; Max-Age=11232000; HttpOnly; SameSite=Lax`)).toEqual({
      name: "omikuji_token",
      value: TOKEN_A,
      attrs: ["Path=/", "Max-Age=11232000", "HttpOnly", "SameSite=Lax"],
    });
    expect(cookieParts(null)).toEqual({ name: "", value: "", attrs: [] });
  });

  it("env: kstTime 은 KST 날짜와 시를 UTC Z 로 바꾸고 독립 시각 상수와 같다", () => {
    expect(kstTime(DAY0, 12)).toBe(T0);
    expect(kstTime(DAY0, 23, 59, 59, 999)).toBe(T_LAST);
    expect(kstTime(DAY1, 0)).toBe(T_NEXT);
  });

  it("env: dayPlus 는 달력대로 날짜를 옮긴다", () => {
    expect(dayPlus(DAY0, 1)).toBe(DAY1);
    expect(dayPlus(DAY0, -1)).toBe("2026-11-30");
    expect(dayPlus("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("env: clockAt 은 부를 때마다 같은 시각의 새 Date 를 낸다", () => {
    const clock = clockAt(T0);

    expect(clock.now().toISOString()).toBe(T0);
    expect(clock.now()).not.toBe(clock.now());
  });

  it("env: freezeNow 는 시스템 시각을 옮기고 unfreezeNow 가 되돌린다", () => {
    freezeNow(T_NEXT);
    expect(new Date().toISOString()).toBe(T_NEXT);

    unfreezeNow();
    expect(new Date().toISOString()).not.toBe(T_NEXT);
  });

  it("env: norm 은 공백 연속을 하나로 접고 앞뒤 공백을 뗀다", () => {
    expect(norm("  가 \n\t 나  ")).toBe("가 나");
  });

  it("env: pathOf 는 퍼센트 인코딩을 풀고 끝 슬래시 하나만 떼며 뿌리는 그대로 둔다", () => {
    expect(pathOf(`${PROD_ORIGIN}/omikuji/result/${DAY0}/3/?utm_source=x`)).toBe(resultPathOf(DAY0, 3));
    expect(pathOf(`${PROD_ORIGIN}/${encodeURIComponent("가")}/`)).toBe("/가");
    expect(pathOf(`${PROD_ORIGIN}/`)).toBe("/");
  });

  it("env: rk 는 요청 키 꼴에 맞는 열아홉 글자를 낸다", () => {
    expect(rk(1)).toBe("rk-0000000000000001");
    expect(REQUEST_KEY_SHAPE.test(rk(1))).toBe(true);
  });
});

describe("env: 독립 상수", () => {
  it("env: 단계 일곱은 이름과 기대 비율을 모두 갖고 비율 합이 1 이며 흉이 셋이다", () => {
    expect(GRADES).toHaveLength(7);
    for (const grade of GRADES) {
      expect(GRADE_NAMES[grade], grade).not.toBe("");
      expect(EXPECTED_SHARE[grade], grade).toBeGreaterThan(0);
    }
    expect(GRADES.reduce((sum, grade) => sum + EXPECTED_SHARE[grade], 0)).toBeCloseTo(1, 10);
    expect(HYUNG).toEqual(["sohyung", "junghyung", "daehyung"]);
  });

  it("env: 흉 문구 기준 낱말은 열둘과 일곱이고 가격 꼴은 숫자 뒤의 원을 잡는다", () => {
    expect(ANXIETY_TERMS).toHaveLength(12);
    expect(PUSH_TERMS).toHaveLength(7);
    expect(PRICE_RE.test("1,200 원")).toBe(true);
    expect(PRICE_RE.test("원래 그대로")).toBe(false);
  });

  it("env: 토큰 상수는 꼴에 맞고 틀린 토큰은 맞지 않으며 남은 횟수 줄은 번호를 끼워 넣는다", () => {
    expect(TOKEN_RE.test(TOKEN_A)).toBe(true);
    expect(TOKEN_RE.test(TOKEN_B)).toBe(true);
    expect(TOKEN_RE.test(BAD_TOKEN)).toBe(false);
    expect(remainingLine(2)).toBe("오늘 남은 뽑기 2번");
  });

  it("env: needSamples 는 목표를 한 표본의 값으로 나눠 올림한다", () => {
    expect(SHAKE_STEP).toBe(10.4321);
    expect(needSamples(10)).toBe(1);
    expect(needSamples(11)).toBe(2);
    expect(needSamples(300)).toBe(29);
  });
});
