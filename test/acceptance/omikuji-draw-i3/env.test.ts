// @vitest-environment node
/**
 * omikuji-draw-i3 인수 테스트(node 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.ts` 파일에 있다.
 * 보는 것 첫째: 이 디렉터리가 CIC-0002 명령에 잡히고 CIC-0001 제외 패턴에 걸린다.
 * 보는 것 둘째: `server-only`·`next/font`·`next/headers`·저장소 홀더 대역이 선다.
 * 보는 것 셋째: `sqliteD1()` 이 공유 기록 표를 갖고 시험 세계가 세 저장소로 서며 걷힌다.
 * 보는 것 넷째: 순수 도우미가 약속대로 움직인다.
 * 스텁 값(아직 채워지지 않은 구현의 반환값)에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";

import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BIRTH_TEXT,
  CUTOFF,
  DAY0,
  DAY_OLD,
  E2_KEY_HEAD,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  INK_ALT,
  KEY_HEAD,
  NOT_HYUNG,
  PROD_ORIGIN,
  SHARE_ID_RE,
  SHARE_QUERY,
  T0,
  T_NEXT,
  T_OLD,
  TOKEN_A,
  TOKEN_B,
  WISH_TEXT,
  e2,
  i2Key,
  key,
  oldKey,
  resultPathOf,
} from "./support/constants";
import {
  allByKey,
  cookieOf,
  dayPlus,
  drawReq,
  expectOk,
  findSeed,
  firstSentence,
  kstTime,
  leaks,
  norm,
  outcomeOf,
  pathOf,
  pd,
  rk,
  settle,
  shareIdOf,
  squash,
  tabbable,
  textOf,
} from "./support/helpers";
import { drawStoreModule, holder, nextFontModule, nextHeadersModule, resetHolder } from "./support/modules";
import { DB_KINDS, WORLD_ROOT_PREFIX, disposeWorlds, makeWorld, seed, sid } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetHolder();
  disposeWorlds();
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

/** 파일 세계가 임시 폴더에 만든 폴더 수다. */
function worldRootCount(): number {
  return readdirSync(tmpdir()).filter((name) => name.startsWith(WORLD_ROOT_PREFIX)).length;
}

describe("env: 시험 루트와 CI 명령", () => {
  it("env: 이 디렉터리의 시험 파일은 CIC-0001 의 제외 패턴에 걸리고 일반 단위 시험 경로는 걸리지 않는다", () => {
    const excluded = /run: corepack pnpm test --exclude '([^']+)'/.exec(CI_YML)?.[1];
    expect(excluded, "ci.yml 의 CIC-0001 test 명령").toBe("**/acceptance/**");
    const pattern = globToRegExp(excluded ?? "");

    expect(pattern.test("test/acceptance/omikuji-draw-i3/env.test.ts")).toBe(true);
    expect(pattern.test("test/acceptance/omikuji-draw-i3/task1-server.test.ts")).toBe(true);
    expect(pattern.test("apps/web/server/omikuji/__tests__/omikuji.test.ts")).toBe(false);
  });

  it("env: ci.yml 의 CIC-0002 명령이 test/acceptance 아래를 인수 시험 경로로 돌린다", () => {
    expect(CI_YML).toContain("run: corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json");
    expect(CI_YML).toContain("name: ultra-acceptance-report");
  });
});

describe("env: 모듈 대체", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 결과 보기 모듈을 불러올 수 있다", async () => {
    const mod = await import("@/server/omikuji/result-view");

    expect(typeof mod.loadSharedView).toBe("function");
    expect(typeof mod.loadResultView).toBe("function");
  });

  it("env: next/font/local 은 어떤 글꼴 이름이든 붓글씨 대역 객체를 낸다", async () => {
    const local = (await import("@/node_modules/next/font/local/index.js")) as unknown as Record<string, (options: object) => unknown>;

    expect(local.default?.({ src: "./x.woff2" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
    expect(nextFontModule.then).toBeUndefined();
  });

  it("env: next/headers 대체는 홀더에 토큰을 두면 omikuji_token 쿠키와 cookie 머리로 낸다", async () => {
    const { cookies, headers } = await import("@/node_modules/next/headers.js");
    holder.token = TOKEN_A;

    expect((await cookies()).get("omikuji_token")?.value).toBe(TOKEN_A);
    expect((await headers()).get("cookie")).toBe(`omikuji_token=${TOKEN_A}`);
  });

  it("env: next/headers 대체는 홀더가 비어 있으면 쿠키도 cookie 머리도 없다", async () => {
    const { cookies, headers } = await import("@/node_modules/next/headers.js");
    resetHolder();

    expect((await cookies()).get("omikuji_token")).toBeUndefined();
    expect((await headers()).get("cookie")).toBeNull();
    expect(nextHeadersModule.headers).toBeTypeOf("function");
  });

  it("env: 홀더에 세계를 넣으면 getDrawStore 가 그 세계의 저장소를 낸다", async () => {
    const { getDrawStore } = await import("@/server/omikuji/draw-store");
    const world = makeWorld("memory");
    holder.world = world;

    expect(getDrawStore()).toBe(world.store);
    expect(drawStoreModule({ other: 1 })).toMatchObject({ other: 1 });
  });

  it("env: 홀더가 비어 있을 때 저장소를 부르면 시험 시작에서 세계를 넣으라는 오류가 난다", async () => {
    const { getDrawStore } = await import("@/server/omikuji/draw-store");
    resetHolder();

    expect(() => getDrawStore()).toThrow(/holder\.world/);
  });
});

describe("env: sqliteD1 과 시험 세계", () => {
  it("env: sqliteD1() 은 공유 기록 표 omikuji_draw_shares 와 세 칸을 가진다", async () => {
    const { sqliteD1, tableColumns } = await import("@/lib/__tests__/sqliteD1");

    const columns = await tableColumns(sqliteD1());

    expect(columns.omikuji_draw_shares).toEqual(["draw_id", "share_id", "created_at"]);
  });

  it.each(["sqlite", "file", "memory"] as const)("env: %s 시험 세계는 시드 한 건을 넣고 읽으며 공유 ID 를 한 번 붙인다", async (db) => {
    const world = makeWorld(db);

    const record = await seed(world, { grade: "sohyung" });
    const shareId = await sid(world, record);

    expect(record.grade).toBe("sohyung");
    expect(await world.store.countDraws(TOKEN_A, DAY0)).toBe(1);
    expect(shareId).toMatch(SHARE_ID_RE);
    expect(await sid(world, record)).toBe(shareId);
    expect((await world.store.findByShareId(shareId))?.drawId).toBe(record.drawId);
  });

  it("env: 시험 세계의 시계는 시작 시각에서 set 으로 옮긴 시각을 낸다", () => {
    const world = makeWorld("memory");

    expect(world.clock.now().toISOString()).toBe(T0);
    world.clock.set(new Date(T_NEXT));

    expect(world.clock.now().toISOString()).toBe(T_NEXT);
  });

  it("env: 회차를 건너뛰어 시드하면 앞 회차를 채우고 이미 있는 회차를 다시 시드하면 던진다", async () => {
    const world = makeWorld("memory");

    const third = await seed(world, { grade: "daehyung", drawIndex: 3 });

    expect(third.drawIndex).toBe(3);
    expect(await world.store.countDraws(TOKEN_A, DAY0)).toBe(3);
    await expect(seed(world, { grade: "daeun", drawIndex: 2 })).rejects.toThrow();
  });

  it("env: 시계를 보관 기간 밖 시각으로 옮겨 시드한 기록은 그 시각에 발급된 것으로 남는다", async () => {
    const world = makeWorld("memory");
    world.clock.set(new Date(T_OLD));

    const old = await seed(world, { grade: "jungun", kstDay: DAY_OLD });

    expect(old.issuedAt.toISOString()).toBe(T_OLD);
    expect(old.issuedAt.getTime()).toBeLessThan(CUTOFF.getTime());
    expect(CUTOFF.getTime()).toBeLessThan(new Date(T0).getTime());
  });

  it("env: 파일 세계는 임시 폴더를 한 개 만들고 disposeWorlds 가 지우며 TMPDIR 을 원래대로 돌린다", async () => {
    const before = worldRootCount();
    const tmpdirBefore = process.env.TMPDIR;

    const world = makeWorld("file");
    await seed(world, { grade: "daeun" });

    expect(worldRootCount()).toBe(before + 1);
    expect(process.env.TMPDIR).toBe(tmpdirBefore);
    disposeWorlds();
    expect(worldRootCount()).toBe(before);
  });

  it("env: 저장소 구현 목록 DB_KINDS 는 sqlite 와 file 이다", () => {
    expect(DB_KINDS).toEqual(["sqlite", "file"]);
  });
});

describe("env: 순수 도우미", () => {
  it("env: key 와 i2Key 는 레지스트리 요소를 새 Key 로 바꾸고 나머지는 이 증분과 앞 증분 머리를 붙이며 oldKey 는 앞 증분 머리를 붙인다", () => {
    expect(KEY_HEAD).toBe("ux.omikuji_draw_i3.");
    expect(E2_KEY_HEAD).toBe("ux.epic_20261119_i2.");
    expect(key("02.share_url")).toBe("ux.omikuji_draw_i3.02.share_url");
    expect(key("02.todo_line")).toBe("ux.omikuji_draw_i3.02.todo_line");
    expect(key("02.save_image")).toBe("ux.epic_20261119_i2.02.save_image");
    expect(i2Key("03.grade_name")).toBe("ux.epic_20261119_i2.03.grade_name");
    expect(i2Key("03.join_draw")).toBe("ux.epic_20261119_i2.03.join_draw");
    expect(e2("02.main_path")).toBe("ux.epic_20261119_i2.02.main_path");
    expect(() => e2("02.share_url")).toThrow();
    expect(oldKey("01.wish_hint")).toBe("ux.omikuji_draw.01.wish_hint");
    // epic-20261119 가 옮긴 뽑기 화면 요소는 새 레지스트리 머리를 붙인다.
    expect(oldKey("01.remaining")).toBe("ux.epic_20261119_i2.01.remaining");
  });

  it("env: 단계 상수는 일곱 단계가 이름과 수묵화 설명을 모두 갖고 흉이 셋 흉 아님이 넷이다", () => {
    expect(GRADES).toHaveLength(7);
    for (const grade of GRADES) {
      expect(GRADE_NAMES[grade], grade).not.toBe("");
      expect(INK_ALT[grade].startsWith(`${GRADE_NAMES[grade]} 수묵화: `), grade).toBe(true);
    }
    expect([...HYUNG, ...NOT_HYUNG].sort()).toEqual([...GRADES].sort());
  });

  it("env: 공유 주소 검색어는 세 쌍이고 이 증분 캠페인 이름을 담는다", () => {
    expect(SHARE_QUERY.split("&")).toEqual(["utm_source=omikuji_share", "utm_medium=share", "utm_campaign=omikuji-draw-i3"]);
  });

  it("env: rk 는 요청 키 꼴에 맞는 열아홉 글자를 낸다", () => {
    expect(rk(1)).toBe("rk-0000000000000001");
    expect(rk(1)).toMatch(/^[A-Za-z0-9-]{16,64}$/);
  });

  it("env: pathOf 는 퍼센트 인코딩을 풀고 끝 슬래시 하나만 떼며 뿌리는 그대로 둔다", () => {
    expect(pathOf(`${PROD_ORIGIN}/omikuji/result/${DAY0}/3/?utm_source=x`)).toBe(resultPathOf(DAY0, 3));
    expect(pathOf(`${PROD_ORIGIN}/${encodeURIComponent("가")}/`)).toBe("/가");
    expect(pathOf(`${PROD_ORIGIN}/`)).toBe("/");
  });

  it("env: shareIdOf 는 공유 주소에서 12자 ID 를 내고 그 밖의 주소는 null 이다", () => {
    expect(shareIdOf(`${PROD_ORIGIN}/omikuji/s/AbCdEf012345?${SHARE_QUERY}`)).toBe("AbCdEf012345");
    expect(shareIdOf("/omikuji/s/AbCdEf012345")).toBe("AbCdEf012345");
    expect(shareIdOf(`${PROD_ORIGIN}/omikuji/s/short`)).toBeNull();
    expect(shareIdOf(`${PROD_ORIGIN}/omikuji/result/${DAY0}/1`)).toBeNull();
  });

  it("env: norm 은 공백 연속을 하나로 접고 squash 는 공백을 모두 지우며 firstSentence 는 첫 마침표 물음표 느낌표까지를 포함해 자른다", () => {
    expect(norm("  가 \n\t 나  ")).toBe("가 나");
    expect(squash("  가 \n\t 나  ")).toBe("가나");
    expect(firstSentence("첫째예요. 둘째예요.")).toBe("첫째예요.");
    expect(firstSentence("정말요? 네!")).toBe("정말요?");
    expect(firstSentence("끝이 없어요")).toBe("끝이 없어요");
  });

  it("env: leaks 는 토큰 둘과 뽑기 ID 와 요청 키와 생년월일 둘과 소원 글을 담는다", () => {
    expect(leaks({ drawId: "d-1", requestKey: "r-1" })).toEqual([TOKEN_A, TOKEN_B, "d-1", "r-1", "1990-01-01", BIRTH_TEXT, WISH_TEXT]);
    expect(BIRTH_TEXT).toBe("1990년 1월 1일");
    expect(WISH_TEXT).toBe("합격하게 해 주세요");
  });

  it("env: drawReq 는 운영 주소로 POST 하고 cookie 를 주면 머리에 달며 안 주면 머리가 없다", async () => {
    const withCookie = drawReq({ requestKey: rk(1), cookie: cookieOf(TOKEN_A) });
    const without = drawReq({ requestKey: rk(2) });

    expect(withCookie.method).toBe("POST");
    expect(withCookie.url).toBe(`${PROD_ORIGIN}/api/omikuji/draws`);
    expect(withCookie.headers.get("cookie")).toBe(`omikuji_token=${TOKEN_A}`);
    expect(await withCookie.json()).toEqual({ requestKey: rk(1) });
    expect(without.headers.get("cookie")).toBeNull();
  });

  it("env: pd 는 운영 주소와 쿠키 토큰을 담은 페이지 deps 를 내고 토큰이 null 이면 cookieHeader 도 null 이다", () => {
    const world = makeWorld("memory");

    const withToken = pd(world, TOKEN_A);
    const withoutToken = pd(world, null);

    expect(withToken.siteOrigin).toBe(PROD_ORIGIN);
    expect(withToken.cookieHeader).toBe(`omikuji_token=${TOKEN_A}`);
    expect(withToken.store).toBe(world.store);
    expect(withoutToken.cookieHeader).toBeNull();
  });

  it("env: dayPlus 는 달과 해를 넘겨 날짜를 더하고 kstTime 은 한국 시각을 UTC 로 바꾼다", () => {
    expect(dayPlus(DAY0, 0)).toBe(DAY0);
    expect(dayPlus(DAY0, 7)).toBe("2026-12-08");
    expect(dayPlus("2026-12-30", 3)).toBe("2027-01-02");
    expect(kstTime(DAY0, 12)).toBe(T0);
    expect(kstTime(DAY0, 0)).toBe("2026-11-30T15:00:00.000Z");
    expect(kstTime(dayPlus(DAY0, 1), 0)).toBe(T_NEXT);
  });

  it("env: findSeed 는 같은 난수로 두 번 뽑은 결과가 다른 시드를 찾는다", () => {
    const result = findSeed();

    expect(result.found).toBe(true);
    expect(result.seed).toBeGreaterThanOrEqual(1);
  });
});

describe("env: 던지는 호출 감싸기", () => {
  it("env: settle 은 값을 ok 로 던진 것을 오류로 받는다", async () => {
    const good = await settle(async () => 7);
    const bad = await settle(() => {
      throw new TypeError("스텁이 던졌다");
    });

    expect(good).toEqual({ ok: true, value: 7 });
    expect(bad.ok).toBe(false);
    expect(bad.ok ? null : bad.error).toBeInstanceOf(TypeError);
  });

  it("env: expectOk 는 던지지 않으면 값을 내고 던지면 TypeError 가 아니라 단언 실패로 멈춘다", async () => {
    expect(await expectOk(async () => "값", "정상 호출")).toBe("값");

    const failure = await expectOk(() => {
      throw new TypeError("스텁이 던졌다");
    }, "던지는 호출").catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(Error);
    expect(failure).not.toBeInstanceOf(TypeError);
    expect((failure as Error).message).toContain("던지는 호출");
  });

  it("env: outcomeOf 는 Next 의 찾을 수 없음 오류와 이동 오류와 값과 그 밖의 오류를 서로 다른 종류로 나눈다", async () => {
    const { notFound, redirect } = await import("@/node_modules/next/navigation.js");

    const missing = await outcomeOf(() => notFound());
    const moved = await outcomeOf(() => redirect("/omikuji"));
    const value = await outcomeOf(async () => 3);
    const other = await outcomeOf(() => {
      throw new Error("다른 오류");
    });

    expect(missing.kind).toBe("not_found");
    expect(moved).toMatchObject({ kind: "redirect", to: "/omikuji" });
    expect(value).toEqual({ kind: "value", value: 3 });
    expect(other.kind).toBe("error");
  });
});

describe("env: 화면 읽기 도우미", () => {
  it("env: allByKey 와 textOf 는 data-ux-key 요소를 찾고 글을 접어 내며 tabbable 은 탭 순서에 든 요소만 참이다", () => {
    const { document } = new JSDOM(
      `<main><h1 data-ux-key="${key("02.grade_name")}">  대운  </h1>` +
        `<button data-ux-key="${key("02.copy_link")}">복사</button>` +
        `<button disabled data-ux-key="${key("02.copy_link")}">막힘</button>` +
        `<div data-ux-key="${key("02.share_box")}">상자</div></main>`,
    ).window;

    expect(allByKey(document, key("02.copy_link"))).toHaveLength(2);
    expect(allByKey(document, key("02.none"))).toEqual([]);
    expect(textOf(allByKey(document, key("02.grade_name"))[0])).toBe("대운");
    expect(textOf(null)).toBe("");
    const [open, blocked] = allByKey(document, key("02.copy_link")) as [Element, Element];
    expect(tabbable(open)).toBe(true);
    expect(tabbable(blocked)).toBe(false);
    expect(tabbable(allByKey(document, key("02.share_box"))[0] as Element)).toBe(false);
  });
});
