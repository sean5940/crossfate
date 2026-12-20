// @vitest-environment node
/**
 * TASK-6(통합 흐름) 몫 TC-030·031 이다. 한국어 화면 문장 전체가 해요체이고 운영자가 지적한 83건이 화면에 남아 있지 않은지 본다.
 *
 * - TC-030: 합쇼체 끝맺음 판정 견본을 먼저 본다. 이어 `listKoreanScreenSentences()` 전체에서 허용 목록을 뺀 위반이 0건인지 본다.
 *   법 고지 새 글·영수증 칸·개인정보 요약이 목록에 들어 있는지는 글이 같은 문장을 찾는다. 목록이 문장을 쪼개 내면 이 줄을 맞춘다(식별 규칙은 계획의 가정이다).
 *   약관 본문 출처(`LEGAL_BODY_SOURCES`)는 목록에 없어야 한다. 출처가 파일 이름인지 키 앞머리인지 아직 몰라 두 꼴을 모두 본다.
 *   문구 머리 단언 `assertLegalCopy`·`assertInviteCopy` 는 문구를 쓰는 시험의 첫 줄에서 부른다(파일 머리에 두지 않는다).
 * - TC-031: 83건 목록을 화면 글에 대조한다. 거짓 통과를 막으려고 결과 화면 글에 유형 이름이 드는지 먼저 본다.
 *   화면 글이 빈 건수도 함께 단언한다. 렌더가 비면 `before` 가 없는 것이 당연해서다.
 *   픽스처는 결과·결제·영수증이 P1 결과 한 개를 쓰고 궁합은 잠긴 궁합 한 개 초대는 그 초대를 쓴다. 영수증 행은 열기 전 산 결과로 그린다.
 *   결제 행에는 `route` 가 없어 결과 아이디를 대상으로 넘긴다. 그 밖의 화면은 `route` 만 넘긴다.
 * - 이 파일의 시험은 TASK-4·TASK-6 이 구현하기 전에는 모두 실패하는 것이 정상이다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CHECKOUT_LEGAL_EDITIONS, CHECKOUT_LEGAL_MESSAGES_HAEYO_KO } from "@/components/open-step/legal-editions";
import { findFormalEndings, HAEYO_ALLOWLIST, LEGAL_BODY_SOURCES, listKoreanScreenSentences } from "@/lib/copy/haeyo";
import type { ScreenId } from "@/test-support/epic-20261104";

import { resetEpicContext, useSalesOpenKo } from "./support/context";
import { assertInviteCopy, assertLegalCopy } from "./support/copy-heads";
import { renderStreamDocument } from "./support/dom";
import { createLockedMatch, resetFixtureWorld, seedBoughtResult } from "./support/fixtures";
import { TYPE_NAME_KEY, byKey } from "./support/keys";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.setConfig({ testTimeout: 120_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(resetEpicContext);

/** 문구 머리 단언이다. 시험 몸체 첫 줄에서 부른다. */
async function headCopy(): Promise<void> {
  await assertLegalCopy();
  await assertInviteCopy();
}

/** 법 고지 옛 판(`open-to-unlock`)이 서 있던 글 전체다. 허용 목록 항목이 이 글이어야 한다. */
function oldEditionTexts(): Set<string> {
  const old = CHECKOUT_LEGAL_EDITIONS.find((edition) => edition.id === "open-to-unlock");
  if (old === undefined) return new Set();
  return new Set(Object.values(old.messages).flatMap((messages) => Object.values(messages).filter((value): value is string => typeof value === "string")));
}

/** 계획 N절 5 의 승인 목록(`source:key`)이다. 지금은 비어 있다. */
const APPROVED_OUTSIDE_OLD_EDITION: readonly string[] = [];

const FORMAL_SAMPLES: readonly { text: string; count: number }[] = [
  { text: "환불할 수 없습니다.", count: 1 },
  { text: "확인하십시오.", count: 1 },
  { text: "이것이 결과입니다.", count: 1 },
  { text: "괜찮습니까?", count: 1 },
  { text: "환불할 수 없어요.", count: 0 },
  { text: "합니다체 설명을 읽어요.", count: 0 },
  { text: "「습니다」 꼴", count: 0 },
];

describe("한국어 화면 문장의 해요체", () => {
  it("TC-epic-20261104-030 합쇼체 끝맺음 견본은 1건씩 잡히고 해요체 견본은 0건이다", () => {
    const mismatches = FORMAL_SAMPLES.flatMap(({ text, count }) => {
      const actual = findFormalEndings(text).length;
      return actual === count ? [] : [`${text} 기대 ${count}건 / 실제 ${actual}건`];
    });

    expect(mismatches).toEqual([]);
  });

  it("TC-epic-20261104-030 화면 문장 목록이 비지 않고 법 고지 새 글이 들어 있으며 약관 본문 출처는 들어 있지 않다", async () => {
    await headCopy();
    const receipt = await import("@/lib/receipt");
    const { getFormPrivacyMessages } = await import("@/components/forms/PrivacySummary");

    const sentences = await listKoreanScreenSentences();

    expect(sentences.length, "화면 문장 수").toBeGreaterThan(0);
    const texts = new Set(sentences.map((sentence) => sentence.text));
    const required: Record<string, string> = {
      RECEIPT_WITHDRAWAL_KO: receipt.RECEIPT_WITHDRAWAL_KO,
      RECEIPT_DELIVERY_METHOD_KO: receipt.RECEIPT_DELIVERY_METHOD_KO,
      "getFormPrivacyMessages('ko').summary": getFormPrivacyMessages("ko").summary,
    };
    for (const [product, messages] of Object.entries(CHECKOUT_LEGAL_MESSAGES_HAEYO_KO)) {
      for (const slot of ["deliveryMethod", "withdrawalNotice", "anyoneOpensNotice", "consentLabel"] as const) {
        required[`CHECKOUT_LEGAL_MESSAGES_HAEYO_KO['${product}'].${slot}`] = messages[slot];
      }
    }
    const missing = Object.entries(required).filter(([, text]) => text === "" || !texts.has(text)).map(([name]) => name);
    expect(missing, "목록에 없는 법 고지·영수증·개인정보 요약 글").toEqual([]);

    expect(LEGAL_BODY_SOURCES.length, "약관 본문 출처 수").toBeGreaterThan(0);
    const leaked = sentences
      .filter((sentence) => LEGAL_BODY_SOURCES.includes(sentence.source) || LEGAL_BODY_SOURCES.some((source) => sentence.key.startsWith(source)))
      .map((sentence) => `${sentence.source}:${sentence.key}`);
    expect(leaked, "목록에 든 약관 본문 문장").toEqual([]);
  });

  it("TC-epic-20261104-030 허용 목록을 뺀 화면 문장에 합쇼체 끝맺음이 0건이다", async () => {
    await headCopy();

    const sentences = await listKoreanScreenSentences();

    expect(sentences.length, "화면 문장 수").toBeGreaterThan(0);
    const allowed = new Set(HAEYO_ALLOWLIST.map((entry) => `${entry.source}:${entry.key}`));
    const violations = sentences
      .filter((sentence) => !allowed.has(`${sentence.source}:${sentence.key}`))
      .flatMap((sentence) => findFormalEndings(sentence.text).map((ending) => `${sentence.source}:${sentence.key} ${ending.matched}`));
    expect(violations, "합쇼체로 끝나는 화면 문장(source:key matched)").toEqual([]);
  });

  it("TC-epic-20261104-030 허용 목록 항목은 이유가 있고 법 고지 옛 판의 글이거나 승인 목록에 있다", async () => {
    await headCopy();

    const sentences = await listKoreanScreenSentences();

    expect(sentences.length, "화면 문장 수").toBeGreaterThan(0);
    const oldTexts = oldEditionTexts();
    const problems = HAEYO_ALLOWLIST.flatMap((entry) => {
      const id = `${entry.source}:${entry.key}`;
      const found = sentences.find((sentence) => sentence.source === entry.source && sentence.key === entry.key);
      return [
        ...(entry.reason.trim() === "" ? [`${id}: 이유가 비었다`] : []),
        ...(found === undefined ? [`${id}: 화면 문장 목록에 없다`] : []),
        ...(found !== undefined && !oldTexts.has(found.text) && !APPROVED_OUTSIDE_OLD_EDITION.includes(id) ? [`${id}: 옛 판 글도 승인 목록 항목도 아니다`] : []),
      ];
    });
    expect(problems, "허용 목록 항목의 문제").toEqual([]);
  });
});

const SCREEN_IDS: readonly string[] = ["home", "birth", "result", "checkout", "invite", "match", "type", "group", "receipt"];

function fold(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

describe("운영자가 지적한 83건", () => {
  it("TC-epic-20261104-031 83건 목록의 지적된 문장이 화면에 그대로 보이는 건이 0이다", async () => {
    const locale = useSalesOpenKo();
    const { resultId, inviteId, matchId } = await createLockedMatch();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    const { screenTextForTest, loadCopyReview83 } = await import("@/test-support/epic-20261104");

    const resultDocument = await renderStreamDocument(await resultPageElement(locale, resultId));
    const typeName = fold(byKey(resultDocument.document, TYPE_NAME_KEY)?.textContent ?? "");
    resultDocument.close();
    expect(typeName, "결과 화면 type_name 글").not.toBe("");
    const resultText = fold(await screenTextForTest("result", { locale, subjectId: resultId }));
    expect(resultText.includes(typeName), "screenTextForTest('result') 글에 type_name 글이 든다").toBe(true);

    const rows = loadCopyReview83();
    expect(rows, "83건 목록 행 수").toHaveLength(83);
    expect(new Set(rows.map((row) => row.id)).size, "id 종류 수").toBe(83);
    expect(rows.filter((row) => fold(row.before) === "").map((row) => row.id), "before 가 빈 행").toEqual([]);
    expect(rows.filter((row) => !SCREEN_IDS.includes(row.screen)).map((row) => row.id), "screen 이 ScreenId 밖인 행").toEqual([]);

    const subjectOf = (screen: ScreenId): string | undefined => {
      if (screen === "result" || screen === "checkout" || screen === "receipt") return resultId;
      if (screen === "match") return matchId;
      if (screen === "invite") return inviteId;
      return undefined;
    };
    const textOf = new Map<string, string>();
    const render = async (row: (typeof rows)[number]): Promise<void> => {
      const subjectId = subjectOf(row.screen);
      textOf.set(
        row.id,
        fold(await screenTextForTest(row.screen, { locale: row.locale, ...(subjectId === undefined ? {} : { subjectId }), ...(row.route === undefined ? {} : { route: row.route }) })),
      );
    };
    for (const row of rows.filter((candidate) => candidate.screen !== "receipt")) await render(row);
    await seedBoughtResult(resultId, null);
    for (const row of rows.filter((candidate) => candidate.screen === "receipt")) await render(row);

    expect(rows.filter((row) => textOf.get(row.id) === "").map((row) => row.id), "화면 글이 빈 행").toEqual([]);
    const visible = rows.filter((row) => (textOf.get(row.id) ?? "").includes(fold(row.before))).map((row) => row.id);
    expect(visible, "지적된 문장이 그대로 보이는 행 id").toEqual([]);
  });
});
