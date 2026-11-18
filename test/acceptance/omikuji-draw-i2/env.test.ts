// @vitest-environment node
/**
 * omikuji-draw-i2 인수 테스트(node 환경)가 기대는 시험 환경과 도우미가 이 저장소에서 서는지만 본다.
 * TC 단언은 넣지 않는다. TC 단언은 `task*.test.ts` 파일에 있다.
 * 보는 것 첫째: 이 디렉터리가 CIC-0002 명령에 잡히고 CIC-0001 제외 패턴에 걸린다.
 * 보는 것 둘째: `server-only`·`next/font`·`next/headers`·저장소 홀더 대역이 선다.
 * 보는 것 셋째: `sqliteD1()` 이 새 표를 갖고 시험 세계가 세 저장소로 서며 걷힌다.
 * 보는 것 넷째: 광고 시험 대역을 import 할 수 있다. 순수 도우미·가짜 서버·HTML 렌더가 약속대로 움직인다.
 * 스텁 값(아직 채워지지 않은 구현의 반환값)에 기대는 단언은 두지 않는다. 구현이 채워진 뒤에도 같은 시험이 통과해야 한다.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";

import { afterEach, describe, expect, it, vi } from "vitest";

import { React, ReactDOMServer } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";

import {
  AD_HOST_RE,
  DAY0,
  DAY0_KO,
  GRADES,
  GRADE_NAMES,
  HYUNG,
  INK_ALT,
  NOT_HYUNG,
  PROD_ORIGIN,
  SHARE_ID_RE,
  T0,
  T_NEXT,
  TOKEN_A,
  TOKEN_B,
  key,
  oldKey,
  resultPathOf,
} from "./support/constants";
import { fakeServer, resetFakeServers } from "./support/fake-server";
import { burnReq, cookieOf, drawReq, firstSentence, leaks, norm, pathOf, pd, pngSize, rk, shareIdOf } from "./support/helpers";
import { renderHtml } from "./support/html";
import { burnStoreModule, drawStoreModule, holder, nextFontModule, nextHeadersModule, resetHolder } from "./support/modules";
import { DB_KINDS, WORLD_ROOT_PREFIX, confirmBurn, disposeWorlds, makeWorld, seed } from "./support/world";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => (await import("./support/modules")).drawStoreModule(await importOriginal<object>()));
vi.mock("@/server/omikuji/burn-store", async (importOriginal) => (await import("./support/modules")).burnStoreModule(await importOriginal<object>()));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

afterEach(() => {
  resetFakeServers();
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

    expect(pattern.test("test/acceptance/omikuji-draw-i2/env.test.ts")).toBe(true);
    expect(pattern.test("test/acceptance/omikuji-draw-i2/task1-shared-page.test.ts")).toBe(true);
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

  it("env: next/font/google 과 next/font/local 은 어떤 글꼴 이름이든 붓글씨 대역 객체를 낸다", async () => {
    const google = (await import("@/node_modules/next/font/google/index.js")) as unknown as Record<string, (options: object) => unknown>;
    const local = (await import("@/node_modules/next/font/local/index.js")) as unknown as Record<string, (options: object) => unknown>;

    expect(google.Nanum_Pen_Script?.({ weight: "400" })).toEqual({ className: "brush", style: { fontFamily: "Brush" } });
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

  it("env: 홀더에 세계를 넣으면 getDrawStore 와 getOmikujiBurnStore 가 그 세계의 저장소를 낸다", async () => {
    const { getDrawStore } = await import("@/server/omikuji/draw-store");
    const { getOmikujiBurnStore } = await import("@/server/omikuji/burn-store");
    const world = makeWorld("memory");
    holder.world = world;

    expect(getDrawStore()).toBe(world.store);
    expect(getOmikujiBurnStore()).toBe(world.burns);
    expect(drawStoreModule({ other: 1 })).toMatchObject({ other: 1 });
    expect(burnStoreModule({ other: 2 })).toMatchObject({ other: 2 });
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
    const shareId = await world.store.ensureShareId(record.drawId);

    expect(record.grade).toBe("sohyung");
    expect(await world.store.countDraws(TOKEN_A, DAY0)).toBe(1);
    expect(shareId).toMatch(SHARE_ID_RE);
    expect(await world.store.ensureShareId(record.drawId)).toBe(shareId);
    expect((await world.store.findByShareId(shareId))?.drawId).toBe(record.drawId);
    expect(typeof world.burns.grantBurn).toBe("function");
  });

  it("env: 시험 세계의 시계는 시작 시각에서 set 으로 옮긴 시각을 낸다", () => {
    const world = makeWorld("memory");

    expect(world.clock.now().toISOString()).toBe(T0);
    world.clock.set(new Date(T_NEXT));

    expect(world.clock.now().toISOString()).toBe(T_NEXT);
  });

  it("env: 메모리 세계에서 요청을 만든 뒤 confirmBurn 을 부르면 granted 이고 태운 기록이 남는다", async () => {
    const world = makeWorld("memory");
    const record = await seed(world, { grade: "daehyung" });
    const requestId = `burn-${"0".repeat(32)}`;
    await world.burns.createBurnRequest({ requestId, drawId: record.drawId, token: TOKEN_A, createdAt: world.clock.now() });

    const result = await confirmBurn(world, requestId, 1);

    expect(result).toBe("granted");
    expect((await world.burns.listBurnRows()).map((row) => row.drawId)).toEqual([record.drawId]);
  });

  it("env: 회차를 건너뛰어 시드하면 앞 회차를 채우고 이미 있는 회차를 다시 시드하면 던진다", async () => {
    const world = makeWorld("memory");

    const third = await seed(world, { grade: "daehyung", drawIndex: 3 });

    expect(third.drawIndex).toBe(3);
    expect(await world.store.countDraws(TOKEN_A, DAY0)).toBe(3);
    await expect(seed(world, { grade: "daeun", drawIndex: 2 })).rejects.toThrow();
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

describe("env: 광고 시험 대역", () => {
  it("env: createTestSsvSigner 는 서명한 쿼리를 내고 틀린 서명 쿼리는 서명 글자가 다르다", async () => {
    const { createTestSsvSigner } = await import("@/test-support/ad-unlock");
    const signer = await createTestSsvSigner();

    const good = signer.signedQuery({ customData: "x", transactionId: "tx-1" });
    const bad = signer.badSignatureQuery({ customData: "x", transactionId: "tx-1" });

    expect(good).toContain("custom_data=x");
    expect(new URLSearchParams(good).get("signature")).not.toBe(new URLSearchParams(bad).get("signature"));
  });

  it("env: fakeRewardedAdDriver 는 호출 인자를 calls 에 쌓고 결과를 차례로 낸다", async () => {
    const { fakeRewardedAdDriver } = await import("@/test-support/ad-unlock");
    const driver = fakeRewardedAdDriver(["no_fill", "closed_after_grant"]);

    const first = await driver.show({ unitPath: "/u", customData: "c1" });
    const second = await driver.show({ unitPath: "/u", customData: "c2" });

    expect([first.kind, second.kind]).toEqual(["unavailable", "closed_after_grant"]);
    expect(driver.calls).toEqual([
      { unitPath: "/u", customData: "c1" },
      { unitPath: "/u", customData: "c2" },
    ]);
  });

  it("env: adModeEnv('ad') 는 광고 모드를 켜고 pay·unset 은 켜지 않는다", async () => {
    const { adModeEnv } = await import("@/test-support/ad-unlock");
    const { monetizationConfig } = await import("@/server/ad-unlock/mode");

    expect(monetizationConfig(adModeEnv("ad")).mode).toBe("ad");
    expect(monetizationConfig(adModeEnv("pay")).mode).not.toBe("ad");
    expect(monetizationConfig(adModeEnv("unset")).mode).not.toBe("ad");
  });
});

describe("env: 순수 도우미", () => {
  it("env: key 는 이 에픽 Key 머리를 붙이고 oldKey 는 앞 증분 Key 머리를 붙인다", () => {
    expect(key("02.share_url")).toBe("ux.omikuji_draw_i2.02.share_url");
    expect(oldKey("01.remaining")).toBe("ux.omikuji_draw.01.remaining");
  });

  it("env: 단계 상수는 일곱 단계가 이름과 수묵화 설명을 모두 갖고 흉이 셋 흉 아님이 넷이다", () => {
    expect(GRADES).toHaveLength(7);
    for (const grade of GRADES) {
      expect(GRADE_NAMES[grade], grade).not.toBe("");
      expect(INK_ALT[grade].startsWith(`${GRADE_NAMES[grade]} 수묵화: `), grade).toBe(true);
    }
    expect([...HYUNG, ...NOT_HYUNG].sort()).toEqual([...GRADES].sort());
    expect(DAY0_KO).toBe("2026년 12월 1일에 뽑은 운세");
    expect(AD_HOST_RE.test("https://securepubads.g.doubleclick.net/tag/js/gpt.js")).toBe(true);
    expect(AD_HOST_RE.test("https://www.googletagmanager.com/gtag/js")).toBe(false);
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
    expect(shareIdOf(`${PROD_ORIGIN}/omikuji/s/AbCdEf012345?utm_source=omikuji_share`)).toBe("AbCdEf012345");
    expect(shareIdOf("/omikuji/s/AbCdEf012345")).toBe("AbCdEf012345");
    expect(shareIdOf(`${PROD_ORIGIN}/omikuji/s/short`)).toBeNull();
    expect(shareIdOf(`${PROD_ORIGIN}/omikuji/result/${DAY0}/1`)).toBeNull();
  });

  it("env: norm 은 공백 연속을 하나로 접고 firstSentence 는 첫 마침표 물음표 느낌표까지를 포함해 자른다", () => {
    expect(norm("  가 \n\t 나  ")).toBe("가 나");
    expect(firstSentence("첫째예요. 둘째예요.")).toBe("첫째예요.");
    expect(firstSentence("정말요? 네!")).toBe("정말요?");
    expect(firstSentence("끝이 없어요")).toBe("끝이 없어요");
  });

  it("env: leaks 는 토큰 둘과 뽑기 ID 와 요청 키와 생년월일을 담는다", () => {
    expect(leaks({ drawId: "d-1", requestKey: "r-1" })).toEqual([TOKEN_A, TOKEN_B, "d-1", "r-1", "1990-01-01"]);
  });

  it("env: pngSize 는 PNG 머리에서 너비와 높이를 읽고 PNG 가 아니면 null 이다", () => {
    const bytes = new Uint8Array(33);
    bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
    new DataView(bytes.buffer).setUint32(16, 800);
    new DataView(bytes.buffer).setUint32(20, 400);

    expect(pngSize(bytes)).toEqual({ width: 800, height: 400 });
    expect(pngSize(new Uint8Array(33))).toBeNull();
    expect(pngSize(new Uint8Array(4))).toBeNull();
  });

  it("env: drawReq 와 burnReq 는 운영 주소로 POST 하고 cookie 를 주면 머리에 달며 안 주면 머리가 없다", async () => {
    const draw = drawReq({ requestKey: rk(1), cookie: cookieOf(TOKEN_A) });
    const burn = burnReq({ kstDay: DAY0, drawIndex: 2 });

    expect(draw.method).toBe("POST");
    expect(draw.url).toBe(`${PROD_ORIGIN}/api/omikuji/draws`);
    expect(draw.headers.get("cookie")).toBe(`omikuji_token=${TOKEN_A}`);
    expect(await draw.json()).toEqual({ requestKey: rk(1) });
    expect(burn.url).toBe(`${PROD_ORIGIN}/api/omikuji/burns`);
    expect(burn.headers.get("cookie")).toBeNull();
    expect(await burn.json()).toEqual({ kstDay: DAY0, drawIndex: 2 });
  });

  it("env: pd 는 운영 주소와 쿠키 토큰과 광고 모드를 담은 페이지 deps 를 내고 토큰이 null 이면 cookieHeader 도 null 이다", () => {
    const world = makeWorld("memory");

    const withToken = pd(world, TOKEN_A, "ad");
    const withoutToken = pd(world, null);

    expect(withToken.siteOrigin).toBe(PROD_ORIGIN);
    expect(withToken.cookieHeader).toBe(`omikuji_token=${TOKEN_A}`);
    expect(withToken.config?.mode).toBe("ad");
    expect(withToken.store).toBe(world.store);
    expect(withoutToken.cookieHeader).toBeNull();
    expect(withoutToken.config?.mode).not.toBe("ad");
  });
});

describe("env: HTML 렌더", () => {
  it("env: renderHtml 은 data-ux-key 요소를 문서 순서로 찾고 글을 접어 낸다", () => {
    const element = React.createElement(
      "main",
      null,
      React.createElement("h1", { "data-ux-key": key("03.grade_name") }, "  소흉  "),
      React.createElement("p", { "data-ux-key": key("03.reading_summary") }, "풀이\n  첫 줄"),
      React.createElement("p", { "data-ux-key": key("03.reading_summary") }, "둘째"),
    );

    const rendered = renderHtml(element);

    expect(rendered.keys()).toEqual([key("03.grade_name"), key("03.reading_summary"), key("03.reading_summary")]);
    expect(rendered.text(key("03.grade_name"))).toBe("소흉");
    expect(rendered.all(key("03.reading_summary"))).toHaveLength(2);
    expect(rendered.text(key("03.reading_summary"))).toBe("풀이 첫 줄");
    expect(rendered.first(key("03.none"))).toBeNull();
    expect(rendered.text(key("03.none"))).toBe("");
    expect(rendered.bodyText()).toBe("소흉 풀이 첫 줄둘째");
    expect(rendered.html).toBe(ReactDOMServer.renderToStaticMarkup(element));
    rendered.close();
  });

  it("env: renderHtml 은 src 가 있는 script 요소의 주소만 모은다", () => {
    const element = React.createElement(
      "div",
      null,
      React.createElement("script", { src: "https://securepubads.g.doubleclick.net/tag/js/gpt.js" }),
      React.createElement("script", null),
    );

    const rendered = renderHtml(element);

    expect(rendered.scriptSrcs()).toEqual(["https://securepubads.g.doubleclick.net/tag/js/gpt.js"]);
    rendered.close();
  });
});

describe("env: 가짜 서버", () => {
  it("env: 발급 요청을 보내면 요청이 method·path·본문으로 기록되고 응답 쿠키가 단지에 쌓인다", async () => {
    const world = makeWorld("memory");
    const server = fakeServer({ world });

    const response = await fetch(`${PROD_ORIGIN}/api/omikuji/draws`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ requestKey: rk(1) }) });

    expect(response).toBeInstanceOf(Response);
    expect(server.requests).toEqual([{ method: "POST", path: "/api/omikuji/draws", bodyText: JSON.stringify({ requestKey: rk(1) }) }]);
    expect(server.token()).toMatch(/^[0-9a-f]{32}$/);
    expect(await world.store.countDraws(server.token() ?? "", DAY0)).toBe(1);
  });

  it("env: 처음 가진 토큰은 token() 으로 읽힌다", () => {
    const server = fakeServer({ world: makeWorld("memory"), token: TOKEN_A });

    expect(server.token()).toBe(TOKEN_A);
  });

  it("env: hold 모드는 응답을 release 가 풀 때까지 보류한다", async () => {
    const server = fakeServer({ world: makeWorld("memory") });
    server.net = "hold";
    let settled = false;

    const pending = fetch("/api/omikuji/draws", { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) }).then((response) => {
      settled = true;
      return response;
    });
    await vi.waitFor(() => expect(server.pending()).toBe(1));
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(settled).toBe(false);
    expect(server.release()).toBe(1);
    expect(await pending).toBeInstanceOf(Response);
    expect(server.pending()).toBe(0);
  });

  it("env: offline 모드는 처리기를 부르지 않고 Failed to fetch TypeError 로 reject 하며 요청은 기록에 남는다", async () => {
    const world = makeWorld("memory");
    const server = fakeServer({ world });
    server.net = "offline";

    const failure = await fetch("/api/omikuji/draws", { method: "POST", body: JSON.stringify({ requestKey: rk(1) }) }).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(TypeError);
    expect((failure as Error).message).toBe("Failed to fetch");
    expect(server.requests).toHaveLength(1);
    expect(await world.store.listDrawRows()).toEqual([]);
  });

  it("env: 불태우기 주소와 상태 주소는 요청이 기록되고 알 수 없는 주소는 404 다", async () => {
    const server = fakeServer({ world: makeWorld("memory"), mode: "ad", token: TOKEN_A });

    const burn = await fetch("/api/omikuji/burns", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kstDay: DAY0, drawIndex: 1 }) });
    const status = await fetch(`/api/omikuji/burns/burn-${"0".repeat(32)}`);
    const other = await fetch("/api/elsewhere");

    expect(burn).toBeInstanceOf(Response);
    expect(status).toBeInstanceOf(Response);
    expect(other.status).toBe(404);
    expect(server.requests.map((request) => `${request.method} ${request.path}`)).toEqual([
      "POST /api/omikuji/burns",
      `GET /api/omikuji/burns/burn-${"0".repeat(32)}`,
      "GET /api/elsewhere",
    ]);
  });

  it("env: 걷으면 fetch 가 원래 값으로 돌아온다", () => {
    const original = globalThis.fetch;

    const server = fakeServer({ world: makeWorld("memory") });
    expect(globalThis.fetch).not.toBe(original);
    server.restore();

    expect(globalThis.fetch).toBe(original);
  });
});

describe("env: 공개 자산 폴더", () => {
  it("env: apps/web/public 폴더가 있어 미리보기 PNG 를 읽을 수 있는 위치가 선다", () => {
    expect(existsSync(new URL("../../../apps/web/public", import.meta.url))).toBe(true);
  });
});
