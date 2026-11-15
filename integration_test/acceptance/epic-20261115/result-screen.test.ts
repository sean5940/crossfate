// @vitest-environment node
/**
 * TASK-2 몫 TC-epic-20261115-004: 바꾸기 전에 만든 결과를 열면 고친 판정의 문장이 골든 판정 값의 문장이고 반응 항목이 특징 문장 앞 3~4개다.
 *
 * 파일 머리 공통 단언: 대조표 상수 일치, `fixedJudgmentUxKey` 셋, L 꼴(TASK-0d context 3절 표).
 * 이번 증분은 고친 판정이 0개라 L 이 비어 「L 이 비어 있지 않다」 에서 assertion 으로 멈춘다(수리 세션 결정 (3)).
 *
 * 화면은 `observeFixedJudgmentScreen` 이 `resultPageElement(locale, resultId)` 를 서버 렌더해 읽는다(TASK-0a 확인 기록 A12. 지금 시그니처다).
 * 결과를 만든 브라우저는 그 도우미가 `next/headers` 대역(`fixtureHeadersModule`)에 소유 쿠키를 넣어 만든다. 그래서 request-cookie 는 대체하지 않는다.
 * 도우미의 `reactionItems` 는 특징 반응 항목 뒤에 시기 항목(축 E2)도 담는다. 이 TC 의 「반응 항목」 은 특징 문장에서 고른 것이라 E2·E3 축 항목을 뺀다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LOCALES, assertAuditHead, assertLegacyHead, assertUxKeyHead, loadNarrate } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const tempDir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-004-"));

beforeAll(() => {
  // 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 만든 브라우저가 늘 다른 브라우저로 읽힌다.
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261115-004-secret");
});

afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(tempDir, { recursive: true, force: true });
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await assertAuditHead();
  await assertUxKeyHead();
  const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
  resetFixtureDb();
});

describe("바꾸기 전 결과의 화면", () => {
  it("TC-epic-20261115-004 바꾸기 전에 만든 결과를 열면 고친 판정의 문장이 골든 판정 값의 문장이고 반응 항목이 특징 문장 앞 3~4개다", async () => {
    const dump = await assertLegacyHead();

    const { JUDGMENT_AUDIT } = await loadNarrate();
    const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
    const { readJudgmentGolden, sentencesForValue } = await import("@/test-support/judgment-golden");
    const { observeFixedJudgmentScreen } = await import("@/test-support/fixed-judgment-screen");
    const golden = await readJudgmentGolden();

    const seeded = await seedLegacyResults(fixtureDb(), LEGACY_JUDGMENT_RESULTS_PATH);
    expect(seeded.map((row) => row.resultId).sort(), "넣은 결과 아이디").toEqual(dump.rows.map((row) => row.id).sort());

    const problems: string[] = [];
    for (const row of dump.rows) {
      const auditRow = JUDGMENT_AUDIT.find((r) => r.system === row.system);
      const expectedValue = golden.find((c) => c.id === row.goldenCaseId)?.expectedValue;
      if (auditRow === undefined || expectedValue === undefined) {
        problems.push(`${row.id}: 대조표 행이나 골든 케이스가 없다`);
        continue;
      }
      const isPersonality = auditRow.area === "personality";

      for (const locale of LOCALES) {
        const where = `${row.id} ${row.system} ${locale}`;
        const want = sentencesForValue(row.system, expectedValue, locale);
        const old = sentencesForValue(row.system, row.beforeValue, locale).filter((text) => !want.includes(text));
        // 관측기는 화면 반응 글에 맞는 읽기 문장이 없으면 던진다. 던짐도 어긋난 곳으로 모아 다른 행·로캘 관측이 끊기지 않게 한다.
        let other: Awaited<ReturnType<typeof observeFixedJudgmentScreen>>;
        let creator: Awaited<ReturnType<typeof observeFixedJudgmentScreen>>;
        try {
          other = await observeFixedJudgmentScreen({ resultId: row.id, locale, creator: false });
          creator = await observeFixedJudgmentScreen({ resultId: row.id, locale, creator: true });
        } catch (error) {
          problems.push(`${where}: 화면 관측이 던졌다 ${String(error)}`);
          continue;
        }
        const group = isPersonality ? other.personalityTraits : [...other.wealthTexts, ...other.businessTexts];

        if (!group.some((text) => want.includes(text))) problems.push(`${where}: 묶음 글에 골든 값 ${expectedValue} 의 문장이 없다 ${JSON.stringify(group)}`);
        const oldShown = group.filter((text) => old.includes(text));
        if (oldShown.length > 0) problems.push(`${where}: 묶음 글에 옛 값 ${row.beforeValue} 의 문장이 있다 ${JSON.stringify(oldShown)}`);

        const reactionTexts = creator.reactionItems.filter((item) => item.axis !== "E2" && item.axis !== "E3").map((item) => item.text);
        if (reactionTexts.length < 3 || reactionTexts.length > 4) problems.push(`${where}: 만든 브라우저 반응 항목 수 ${reactionTexts.length}`);
        const joined = [...reactionTexts, ...creator.personalityTraits];
        if (JSON.stringify(joined) !== JSON.stringify(other.personalityTraits)) {
          problems.push(`${where}: 반응 항목 뒤에 특징 묶음을 이은 목록 ${JSON.stringify(joined)} 이 다른 브라우저 특징 묶음 ${JSON.stringify(other.personalityTraits)} 과 다르다`);
        }
        if (isPersonality) {
          const oldInCreator = joined.filter((text) => old.includes(text));
          if (oldInCreator.length > 0) problems.push(`${where}: 만든 브라우저 반응 항목·특징 묶음에 옛 문장 ${JSON.stringify(oldInCreator)}`);
        }
      }
    }

    expect(problems, "바꾸기 전 결과 화면이 어긋난 곳").toEqual([]);
  });
});
