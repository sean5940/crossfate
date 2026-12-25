// @vitest-environment node
/**
 * en 화면의 영어 문구와 한글 0 인수 테스트다. TC-global-launch-001·002·003·006 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `hangulCount('Life 원 Flow')` 가 1 인지,
 * 이 에픽 Key 문자열이 레지스트리와 같은지 본다. 이 파일은 결제창 요소를 세지 않아 `payButtonCount` 는 부르지 않는다.
 * 손님 입력 도시(`Seoul`)는 한글 셈에서 뺀다. 생년월일 픽스처는 숫자뿐이다.
 */

import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createFreeResultForTest,
  createMatchForTest,
  EN_PAGES_FOR_HANGUL_CHECK,
  entryResponseForTest,
  hangulCount,
  localePageElement,
  visibleText,
  type GlobalLaunchPage,
} from "@/components/global-launch/__tests__/locale-screens";
import { invitePageElement, matchPageElement } from "@/components/global-launch/__tests__/sale-screens";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import { keysInOrder, textOfKey } from "./support/b9-12-dom";
import { withHtml } from "./support/dom";
import { BIRTH_INVITER, BIRTH_PARTNER, BIRTH_PLACE_EN } from "./support/fixtures";
import { GL_KEYS, expectHeads } from "./support/keys";
import { htmlLang, renderHtml, visibleTextOf } from "./support/render";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));
// 생년월일 입력 화면과 초대 화면의 폼이 값으로 불러오는 서버 액션도 빈 함수로 둔다.
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(restoreEnv);
afterEach(() => expectHeads({ hangulCount, keys: true }));

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** 한글 글자가 든 첫 조각이다. 없으면 빈 문자열이다. */
function firstHangulPiece(text: string): string {
  return text.match(/\S*[ㄱ-ㅎㅏ-ㅣ가-힣]\S*/)?.[0] ?? "";
}

/** 렌더가 던지지 않았다고 먼저 단언하고 HTML 을 꺼낸다. */
function renderedHtml(rendered: Awaited<ReturnType<typeof renderHtml>>, what: string): string {
  expect(rendered.ok, `${what} 렌더 ${rendered.ok ? "" : describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

/** JSON 을 점(.) 경로로 읽는다. 읽지 못하면 null 이다. */
function jsonValue(root: unknown, path: string): string | null {
  let current: unknown = root;
  for (const part of path.split(".")) {
    if (typeof current !== "object" || current === null) return null;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : null;
}

describe("TC-global-launch-001 en 첫 화면과 생년월일 입력 화면", () => {
  // 화면 명세 3절 자리와 영어 문구 파일(apps/web/i18n/en/ui.json)의 짝이다. 문구 파일이 정본이다(테스트 계획 TC-001).
  const FORM_TEXT_PATHS = [
    ["01.birth_date_input", "birthForm.date"],
    ["01.birth_place_input", "birthForm.place"],
    ["01.submit_button", "birth.submit"],
    ["01.match_link", "result.matchCta"],
  ] as const;

  it("TC-global-launch-001 en 첫 화면과 생년월일 입력 경로는 막힘 없이 lang en 으로 그려지고 입력 화면 고정 문구가 영어 문구 파일 값이며 한글이 없다", async () => {
    const entries = await Promise.all(
      ["/en", "/en/birth"].map((url) => entryResponseForTest({ url, acceptLanguage: "en-US" })),
    );
    expect(entries, "/en 과 /en/birth 진입 결과").toEqual(["pass", "pass"]);

    const home = renderedHtml(await renderHtml(() => localePageElement({ page: "home", locale: "en", country: "US" })), "en 첫 화면");
    const birth = renderedHtml(await renderHtml(() => localePageElement({ page: "birth", locale: "en", country: "US" })), "en 생년월일 입력");
    expect(htmlLang(home), "en 첫 화면 lang").toBe("en");
    expect(htmlLang(birth), "en 생년월일 입력 lang").toBe("en");

    const rawUi = await settle(async () => JSON.parse(await readFile(resolve(REPO_ROOT, "apps/web/i18n/en/ui.json"), "utf8")) as unknown);
    expect(rawUi.ok, `영어 문구 파일 읽기 ${rawUi.ok ? "" : describeError(rawUi.error)}`).toBe(true);

    const keys = keysInOrder(birth);
    expect(keys, "생년월일 입력 화면의 Key").toContain(GL_KEYS["01.birth_form"]);
    for (const [name, path] of FORM_TEXT_PATHS) {
      const key = GL_KEYS[name];
      expect(keys, `${name} Key`).toContain(key);
      const expected = found(rawUi.ok ? jsonValue(rawUi.value, path) : null, `영어 문구 파일 ${path}`);
      expect(textOfKey(birth, key), `${name} 보이는 글`).toContain(expected);
    }

    for (const [what, html] of [["첫 화면", home], ["생년월일 입력", birth]] as const) {
      const text = visibleTextOf(html, visibleText);
      expect(hangulCount(text), `en ${what} 한글 글자 수, 첫 조각: ${firstHangulPiece(text)}`).toBe(0);
    }
  });
});

describe("TC-global-launch-002 en 생년월일 입력에서 만든 개인 결과", () => {
  it("TC-global-launch-002 en 으로 만든 개인 결과 둘은 /en/result 경로이고 무료 결과 구획이 비지 않으며 손님 입력을 뺀 한글이 없다", async () => {
    const inputs = [
      { label: "출생지 없음", ...BIRTH_INVITER },
      { label: "출생지 Seoul", ...BIRTH_INVITER, birthPlace: BIRTH_PLACE_EN },
    ];
    for (const { label, ...input } of inputs) {
      const created = await settle(() => createFreeResultForTest({ ...input, locale: "en" }));
      expect(created.ok, `${label} 결과 만들기 ${created.ok ? "" : describeError(created.error)}`).toBe(true);
      const { resultId, path } = created.ok ? created.value : { resultId: "", path: "" };
      expect(resultId, `${label} resultId`).not.toBe("");
      expect(path, `${label} path`).toBe(`/en/result/${resultId}`);

      const html = renderedHtml(
        await renderHtml(() => localePageElement({ page: "result", locale: "en", country: "US", params: { id: resultId } })),
        `${label} 결과 페이지`,
      );
      expect(keysInOrder(html), `${label} 무료 결과 Key`).toContain(GL_KEYS["02.free_result"]);
      expect(textOfKey(html, GL_KEYS["02.free_result"]), `${label} 무료 결과 글`).not.toBe("");
      const text = visibleTextOf(html, visibleText);
      expect(hangulCount(text, [BIRTH_PLACE_EN]), `${label} 한글 글자 수, 첫 조각: ${firstHangulPiece(text)}`).toBe(0);
    }
  });
});

describe("TC-global-launch-003 en 궁합 초대와 궁합 페이지", () => {
  it("TC-global-launch-003 en 으로 만든 궁합의 초대·궁합 경로는 /en/ 이고 두 페이지에 한글이 없다", async () => {
    const created = await settle(() =>
      createMatchForTest({ inviterBirthDate: BIRTH_INVITER.birthDate, partnerBirthDate: BIRTH_PARTNER.birthDate, locale: "en" }),
    );
    expect(created.ok, `궁합 만들기 ${created.ok ? "" : describeError(created.error)}`).toBe(true);
    const ids = created.ok ? created.value : { inviteId: "", invitePath: "", matchId: "", matchPath: "" };
    expect(ids.invitePath.startsWith("/en/"), `초대 경로 ${ids.invitePath}`).toBe(true);
    expect(ids.matchPath.startsWith("/en/"), `궁합 경로 ${ids.matchPath}`).toBe(true);

    const invite = renderedHtml(await renderHtml(() => invitePageElement({ locale: "en", country: "US", id: ids.inviteId })), "초대 페이지");
    const match = renderedHtml(await renderHtml(() => matchPageElement({ locale: "en", country: "US", id: ids.matchId })), "궁합 페이지");
    expect(keysInOrder(invite), "초대 페이지 Key").toContain(GL_KEYS["03.partner_form"]);
    expect(keysInOrder(match), "궁합 페이지 Key").toContain(GL_KEYS["03.free_match"]);
    for (const [what, html] of [["초대", invite], ["궁합", match]] as const) {
      const text = visibleTextOf(html, visibleText);
      expect(hangulCount(text), `en ${what} 페이지 한글 글자 수, 첫 조각: ${firstHangulPiece(text)}`).toBe(0);
    }
  });
});

describe("TC-global-launch-006 en 주요 화면 한글 0", () => {
  // 구현 상수 EN_PAGES_FOR_HANGUL_CHECK 로 만들지 않는 독립 목록이다. AC 의 열세 화면 이름을 손으로 적었다.
  const EXPECTED_PAGES: readonly GlobalLaunchPage[] = [
    "home",
    "birth",
    "result",
    "invite",
    "match",
    "type",
    "system",
    "compare",
    "terms",
    "privacy",
    "refund",
    "checkout_luck",
    "checkout_match",
  ];

  /** 이름이 든 화면에 넘길 매개 값이다. */
  async function paramsFor(page: GlobalLaunchPage): Promise<Record<string, string> | undefined> {
    switch (page) {
      case "result": {
        const created = await settle(() => createFreeResultForTest({ ...BIRTH_INVITER, locale: "en" }));
        return { id: created.ok ? created.value.resultId : "" };
      }
      case "invite":
      case "match": {
        const created = await settle(() =>
          createMatchForTest({ inviterBirthDate: BIRTH_INVITER.birthDate, partnerBirthDate: BIRTH_PARTNER.birthDate, locale: "en" }),
        );
        const ids = created.ok ? created.value : { inviteId: "", matchId: "" };
        return { id: page === "invite" ? ids.inviteId : ids.matchId };
      }
      case "checkout_luck":
      case "checkout_match":
        return { id: "en-subject" };
      case "type": {
        const { typeNames } = await import("../../../packages/narrate/src/index");
        const first = Object.values(typeNames("en"))[0]?.name ?? "";
        return { slug: encodeURIComponent(first.replace(/\s+/g, "-")) };
      }
      case "system":
        return { slug: "thai" };
      case "compare":
        return { slug: "saju-vs-thai" };
      default:
        return undefined;
    }
  }

  it("TC-global-launch-006 en 주요 열세 화면을 US 접속으로 렌더하면 화면마다 한글이 없다", async () => {
    expect([...EN_PAGES_FOR_HANGUL_CHECK].sort(), "EN_PAGES_FOR_HANGUL_CHECK 가 담은 화면").toEqual([...EXPECTED_PAGES].sort());

    const problems: string[] = [];
    for (const page of EXPECTED_PAGES) {
      const prepared = await settle(() => paramsFor(page));
      const params = prepared.ok ? prepared.value : undefined;
      if (!prepared.ok) problems.push(`${page} 매개 값 준비: ${describeError(prepared.error)}`);
      const rendered = await renderHtml(() => localePageElement({ page, locale: "en", country: "US", ...(params ? { params } : {}) }));
      if (!rendered.ok) {
        problems.push(`${page} 렌더: ${describeError(rendered.error)}`);
        continue;
      }
      const text = withHtml(rendered.value, (document) => visibleText(document.body));
      const count = hangulCount(text);
      if (count !== 0) problems.push(`${page} 한글 ${count}자, 첫 조각: ${firstHangulPiece(text)}`);
    }
    expect(problems.length, problems.slice(0, 5).join(" | ")).toBe(0);
  });
});
