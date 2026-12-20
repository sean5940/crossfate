// @vitest-environment node
/**
 * ad-open-global 인수 테스트(node 루트)가 기대는 시험 환경이 이 저장소에서 서는지만 본다. TC 단언은 넣지 않는다.
 * 보는 것: 이 루트가 CIC-0001 제외 패턴에 걸리고 CIC-0002 명령이 ci.yml 에 있다. server-only 대체가 선다.
 * sqliteD1 과 WebCrypto ECDSA P-256 이 node 에서 돈다. 시험 대역을 import 할 수 있다. 지원 도우미가 성질대로 돈다.
 * 뒤 task 가 스텁을 채운 뒤에도 통과해야 하므로 스텁 동작(던짐·빈 화면)에 기대는 단언을 두지 않는다.
 */

import { existsSync, readFileSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { HEX32, PROD_ORIGIN, T0, TOKEN_A, payTermCount, priceMatchCount } from "./support/constants";
import {
  AD_STORE_METHODS,
  STORE_KINDS,
  adReq,
  bodyText,
  clockAt,
  cookieParts,
  detailBodyView,
  freezeNow,
  makeStore,
  memoryStorage,
  newSigner,
  norm,
  occurrences,
  openWithAd,
  readDirTexts,
  resetSubjects,
  seedSubject,
  settle,
  ssvReq,
  storageEntries,
  unfreezeNow,
  withHtml,
  type MadeStore,
} from "./support/helpers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../global-launch/support/switch")).englishOnConfig(await o<object>()));
vi.mock("@/lib/db", async (o) => ({ ...(await o<object>()), ...(await import("./support/helpers")).subjectDbModule }));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const made: MadeStore[] = [];

afterEach(async () => {
  for (const one of made.splice(0)) await one.dispose();
  unfreezeNow();
  resetSubjects();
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
  it("env: 이 루트의 시험 파일은 CIC-0001 의 제외 패턴에 걸리고 일반 단위 시험 경로는 걸리지 않는다", () => {
    const excluded = /run: corepack pnpm test --exclude '([^']+)'/.exec(CI_YML)?.[1];
    expect(excluded, "ci.yml 의 CIC-0001 test 명령").toBe("**/acceptance/**");
    const pattern = globToRegExp(excluded ?? "");

    expect(pattern.test("integration_test/acceptance/ad-open-global/task3-screens.test.ts")).toBe(true);
    expect(pattern.test("integration_test/acceptance/ad-open-global/env.test.ts")).toBe(true);
    expect(pattern.test("apps/web/server/ad-unlock/__tests__/ad-unlock.test.ts")).toBe(false);
  });

  it("env: ci.yml 의 CIC-0002 명령이 integration_test/acceptance 를 인수 시험 경로로 돌린다", () => {
    expect(CI_YML).toContain("run: corepack pnpm test test/acceptance integration_test/acceptance --reporter=default --reporter=json --outputFile.json=acceptance-report.json");
    expect(CI_YML).toContain("name: ultra-acceptance-report");
  });
});

describe("env: 모듈 대체와 시험 대역", () => {
  it("env: server-only 를 빈 모듈로 바꾸면 server-only 를 import 하는 화면 갈래 읽기 모듈을 불러온다", async () => {
    const mod = await import("@/server/ad-unlock/page-state");

    expect(typeof mod.loadMonetizationSlot).toBe("function");
    expect(typeof mod.loadAdOpenedDetail).toBe("function");
  });

  it("env: 광고 열기 시험 대역과 메모리 저장소를 import 할 수 있다", async () => {
    const support = await import("@/test-support/ad-unlock");
    const { createMemoryAdUnlockStore } = await import("@/server/ad-unlock/memory-store");

    expect([typeof support.createTestSsvSigner, typeof support.fakeRewardedAdDriver, typeof support.adModeEnv]).toEqual(["function", "function", "function"]);
    expect(typeof createMemoryAdUnlockStore).toBe("function");
  });

  it("env: 메모리 저장소는 도우미가 대신 부르는 저장소 메서드를 모두 가진다", async () => {
    const { createMemoryAdUnlockStore } = await import("@/server/ad-unlock/memory-store");
    const store = createMemoryAdUnlockStore() as unknown as Record<string, unknown>;

    expect(AD_STORE_METHODS.filter((method) => typeof store[method] !== "function")).toEqual([]);
  });
});

describe("env: SQLite 와 WebCrypto", () => {
  it("env: sqliteD1() 을 node 환경에서 부르면 select 1 이 한 줄 읽힌다", async () => {
    const { sqliteD1 } = await import("@/lib/__tests__/sqliteD1");

    expect(await sqliteD1().prepare("select 1 as one").first<{ one: number }>()).toEqual({ one: 1 });
  });

  it("env: d1 저장소를 만들면 DB 가 이관을 적용한 메모리 SQLite 이고 번호 자리표시 ?1 을 두 번 써도 같은 값이 묶인다", async () => {
    const one = await makeStore("d1");
    made.push(one);
    const raw = one.raw;

    expect(raw).not.toBeNull();
    const { createRecordingD1 } = await import("../open-to-unlock/support/sqlite");
    const row = await createRecordingD1().db.prepare("select ?1 as a, ?1 as b").bind(7).first<{ a: number; b: number }>();
    expect(row).toEqual({ a: 7, b: 7 });
    const purchases = await raw?.prepare("select count(*) as n from purchases").first<{ n: number }>();
    expect(purchases).toEqual({ n: 0 });
  });

  it("env: WebCrypto 로 ECDSA P-256 키를 만들어 서명하면 그 공개 키로 확인되고 바꾼 글은 확인되지 않는다", async () => {
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const algorithm = { name: "ECDSA", hash: "SHA-256" } as const;
    const data = new TextEncoder().encode("custom_data=abc&transaction_id=tx-1");
    const signature = await crypto.subtle.sign(algorithm, pair.privateKey, data);

    expect(await crypto.subtle.verify(algorithm, pair.publicKey, signature, data)).toBe(true);
    expect(await crypto.subtle.verify(algorithm, pair.publicKey, signature, new TextEncoder().encode("custom_data=abd&transaction_id=tx-1"))).toBe(false);
  });
});

describe("env: 저장소 셋", () => {
  it("env: 파일 저장소는 임시 디렉터리를 만들고 dispose 하면 지운다", async () => {
    const one = await makeStore("file");
    const dir = one.dir ?? "";

    expect(dir.startsWith(tmpdir())).toBe(true);
    expect(existsSync(dir)).toBe(true);
    await one.dispose();
    expect(existsSync(dir)).toBe(false);
  });

  it("env: 두 저장소 모두 만들 때 구현을 부르지 않고 저장소 메서드를 함수로 낸다", async () => {
    for (const kind of STORE_KINDS) {
      const one = await makeStore(kind);
      made.push(one);
      const store = one.store as unknown as Record<string, unknown>;
      expect(AD_STORE_METHODS.filter((method) => typeof store[method] !== "function"), kind).toEqual([]);
    }
  });

  it("env: readDirTexts 는 하위 디렉터리까지 모든 파일 글을 디렉터리 기준 경로로 낸다", async () => {
    const dir = await mkdtemp(join(tmpdir(), "ad-open-global-env-"));
    try {
      await mkdir(join(dir, "sub"));
      await writeFile(join(dir, "a.json"), "{}");
      await writeFile(join(dir, "sub", "b.json"), "[1]");

      expect(await readDirTexts(dir)).toEqual({ "a.json": "{}", [join("sub", "b.json")]: "[1]" });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("env: 시드와 광고 열기 도우미", () => {
  it("env: seedSubject 는 개인 결과를 개인정보 대조 글의 생년월일·이름·출생지로 만든다", async () => {
    const id = await seedSubject({ product: "luck-deep" });
    const { getReading } = await import("@/lib/store");
    const reading = await getReading(id);

    expect(reading?.input.date).toBe("1990-03-15");
    expect(reading?.nickname).toBe("테스트이름");
    expect(reading?.input.place?.name).toBe("부산광역시");
  });

  it("env: seedSubject 는 궁합을 결과 둘로 만들고 궁합 아이디를 낸다", async () => {
    const id = await seedSubject({ product: "match-deep" });
    const { getMatch, getReading } = await import("@/lib/store");
    const match = await getMatch(id);

    expect(match).not.toBeNull();
    expect(await getReading(match?.a ?? "")).not.toBeNull();
    expect(await getReading(match?.b ?? "")).not.toBeNull();
  });

  it("env: adReq 는 광고 열기 요청 주소로 JSON 을 POST 하고 쿠키를 주면 cookie 머리를 단다", async () => {
    const withCookie = adReq({ product: "luck-deep", subjectId: "abc", locale: "ko", cookie: `ad_unlock_token=${TOKEN_A}` });
    const without = adReq({ product: "match-deep", subjectId: "xyz", locale: "en" });

    expect([withCookie.method, withCookie.url, withCookie.headers.get("content-type")]).toEqual(["POST", `${PROD_ORIGIN}/api/ad-unlock/requests`, "application/json"]);
    expect(await withCookie.json()).toEqual({ product: "luck-deep", subjectId: "abc", locale: "ko" });
    expect(withCookie.headers.get("cookie")).toBe(`ad_unlock_token=${TOKEN_A}`);
    expect(without.headers.get("cookie")).toBeNull();
  });

  it("env: ssvReq 는 SSV 주소에 쿼리를 그대로 붙인다", () => {
    expect(ssvReq("a=1&signature=x&key_id=2").url).toBe(`${PROD_ORIGIN}/api/ad-unlock/ssv?a=1&signature=x&key_id=2`);
  });

  it("env: cookieParts 는 이름·값과 속성 조각을 나누고 글이 없으면 빈 값이다", () => {
    expect(cookieParts(`ad_unlock_token=${TOKEN_A}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Lax`)).toEqual({
      name: "ad_unlock_token",
      value: TOKEN_A,
      attrs: ["Path=/", "Max-Age=2592000", "HttpOnly", "SameSite=Lax"],
    });
    expect(cookieParts(null)).toEqual({ name: "", value: "", attrs: [] });
  });

  it("env: openWithAd 를 메모리 저장소로 부르면 요청이 만들어지고 받은 요청 ID 로 콜백을 보낸다", async () => {
    const { createMemoryAdUnlockStore } = await import("@/server/ad-unlock/memory-store");
    const world = { store: createMemoryAdUnlockStore(), signer: await newSigner(), purchases: createMemoryPurchaseStore([]) };

    const opened = await openWithAd(world, null, "luck-deep", "abcdefgh", "ko", T0);

    expect(opened.request.ok ? opened.request.value.status : null).toBe(200);
    expect(opened.requestId ?? "").toMatch(HEX32);
    expect(opened.token ?? "").toMatch(HEX32);
    expect(opened.callback).not.toBeNull();
  });

  it("env: settle 은 반환을 ok 로, 던짐을 ok 거짓으로 감싼다", async () => {
    const boom = new Error("boom");

    expect(await settle(async () => 3)).toEqual({ ok: true, value: 3 });
    expect(await settle(() => {
      throw boom;
    })).toEqual({ ok: false, error: boom });
  });
});

describe("env: 글·문서 도우미", () => {
  it("env: norm 은 공백 연속을 하나로 접고 앞뒤 공백을 뗀다", () => {
    expect(norm("  가 \n\t 나  ")).toBe("가 나");
  });

  it("env: bodyText 는 header·footer·script 글을 빼고 본문 글만 낸다", () => {
    const html = "<html><body><header>머리 결제</header><main>본문 <b>1,000원</b></main><script>var a = '환불';</script><footer>환불 정책</footer></body></html>";

    expect(withHtml(html, (doc) => bodyText(doc))).toBe("본문 1,000원");
  });

  it("env: 가격 꼴은 원·₩·$ 를 세고 결제 낱말은 영어만 대소문자를 무시해 센다", () => {
    expect(priceMatchCount("1,000원 그리고 ₩ 와 $ 1.99")).toBe(3);
    expect(priceMatchCount("원래 그대로")).toBe(0);
    expect(payTermCount("결제 Refund CHECKOUT 환불")).toBe(4);
    expect(payTermCount("payment")).toBe(0);
  });

  it("env: occurrences 는 글 안에 나온 수를 센다", () => {
    expect(occurrences("abcabc", "bc")).toBe(2);
    expect(occurrences("abc", "")).toBe(0);
  });

  it("env: detailBodyView 는 미리보기 카드에 나온 제목을 대조에서 빼고 본문 안 제목을 찾는다", () => {
    const html =
      '<html><body><div data-ux-key="preview">첫 구획</div><div data-ux-key="body"><h2>둘째 구획</h2></div><p>셋째 구획</p></body></html>';

    const view = withHtml(html, (doc) => detailBodyView(doc, ["첫 구획", "둘째 구획", "셋째 구획"], "body", "preview"));

    expect(view).toEqual({ bodyCount: 1, compared: ["둘째 구획", "셋째 구획"], inPage: ["둘째 구획", "셋째 구획"], inBody: ["둘째 구획"] });
  });

  it("env: memoryStorage 는 넣은 키와 값을 storageEntries 로 낸다", () => {
    const storage = memoryStorage();
    storage.setItem("k", "v");
    storage.setItem("k2", "v2");
    storage.removeItem("k2");

    expect(storageEntries(storage)).toEqual([["k", "v"]]);
  });
});

describe("env: 시각 도우미", () => {
  it("env: clockAt 은 부를 때마다 같은 시각의 새 Date 를 낸다", () => {
    const clock = clockAt(T0);

    expect(clock.now().toISOString()).toBe(T0);
    expect(clock.now()).not.toBe(clock.now());
  });

  it("env: freezeNow 는 시스템 시각을 옮기고 unfreezeNow 가 되돌린다", () => {
    freezeNow(T0);
    expect(new Date().toISOString()).toBe(T0);

    unfreezeNow();
    expect(new Date().toISOString()).not.toBe(T0);
  });
});
