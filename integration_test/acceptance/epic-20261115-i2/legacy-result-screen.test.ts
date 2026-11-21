// @vitest-environment node
/**
 * TASK-2 몫 TC-epic-20261115-i2-004: 바꾸기 전에 만든 결과를 열면 새로 만든 결과와 같은 판정 문장과 출처 줄을 보이고
 * 대상 판정 문장은 골든 값의 문장이며 반응 항목이 특징 문장 앞 3~4개다.
 *
 * 파일 머리 단언: 출처 줄 Key 다섯·`AUDIT_SYSTEM_ATTR`, 묶음 Key 셋(TC 머리 (다)), 범위 안 목록 일치, L 꼴(TC 머리 (가)·(나)).
 * 이번 증분은 대상 판정이 0개라 L 이 비어(TASK-0a) 머리 (가) 「L 이 비어 있지 않다」 에서 assertion 으로 멈춘다(하네스 수리 결정 2026-11-18 (2)).
 * Key 단언은 그 앞에 두어 TASK-0a 가 채운 값으로 통과한다.
 *
 * 화면은 `observeFixedJudgmentScreen`·`observeSourceNotes` 가 `resultPageElement(locale, resultId)` 를 서버 렌더해 읽는다.
 * 결과를 만든 브라우저는 그 도우미가 `next/headers` 대역(`fixtureHeadersModule`)에 소유 쿠키를 넣어 만든다.
 * 도우미의 `reactionItems` 는 특징 반응 항목 뒤에 시기 항목(축 E2)도 담는다. 이 TC 의 「반응 항목」 은 특징 문장에서 고른 것이라 E2·E3 축 항목을 뺀다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AUDIT_SYSTEM_ATTR_VALUE,
  FIXED_JUDGMENT_KEYS,
  LOCALES,
  NO_TARGET_JUDGMENT,
  SELF_INTERPRETATION_MARK,
  SOURCE_NOTE_KEYS,
  loadNarrate,
  readLegacyJudgmentDump,
  seedNewResult,
} from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 300_000 });

const tempDir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-i2-004-"));

beforeAll(() => {
  // 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 만든 브라우저가 늘 다른 브라우저로 읽힌다.
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261115-i2-004-secret");
});

afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(tempDir, { recursive: true, force: true });
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
  resetFixtureDb();
});

describe("바꾸기 전 결과의 화면", () => {
  it("TC-epic-20261115-i2-004 바꾸기 전에 만든 결과를 열면 새로 만든 결과와 같은 판정 문장과 출처 줄을 보이고 대상 판정 문장은 골든 값의 문장이며 반응 항목이 특징 문장 앞 3~4개다", async () => {
    const { JUDGMENT_AUDIT, inScopeSystems } = await loadNarrate();
    const { IN_SCOPE_SYSTEMS, FIXED_SYSTEMS, TARGET_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
    const { AUDIT_SYSTEM_ATTR, fixedJudgmentUxKey, sourceNoteUxKey } = await import("@/components/result-layout/ux-key");
    const { readJudgmentGolden, sentencesForValue } = await import("@/test-support/judgment-golden");

    // 머리 (다): 출처 줄 Key 다섯·판정 열쇠 속성 이름과 묶음 Key 셋
    for (const [element, key] of Object.entries(SOURCE_NOTE_KEYS)) {
      expect(sourceNoteUxKey(element as keyof typeof SOURCE_NOTE_KEYS), `머리 (다): sourceNoteUxKey('${element}')`).toBe(key);
    }
    expect(AUDIT_SYSTEM_ATTR, "머리 (다): AUDIT_SYSTEM_ATTR").toBe(AUDIT_SYSTEM_ATTR_VALUE);
    for (const [element, key] of Object.entries(FIXED_JUDGMENT_KEYS)) {
      expect(fixedJudgmentUxKey(element as keyof typeof FIXED_JUDGMENT_KEYS), `머리 (다): fixedJudgmentUxKey('${element}')`).toBe(key);
    }
    expect([...IN_SCOPE_SYSTEMS], "머리: IN_SCOPE_SYSTEMS 가 inScopeSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...inScopeSystems(JUDGMENT_AUDIT)]);

    // 머리 (가): L 이 비어 있지 않고 행마다 골든 케이스가 있으며 system 이 범위 안이다.
    const dump = await readLegacyJudgmentDump();
    const golden = await readJudgmentGolden();
    expect(
      dump.rows.length,
      `머리 (가): L 이 비어 있지 않다(대상 판정 ${JSON.stringify(TARGET_SYSTEMS)}, 판정 골든 ${golden.length}개). ${NO_TARGET_JUDGMENT}`,
    ).toBeGreaterThan(0);
    expect(dump.rows.filter((row) => !golden.some((c) => c.id === row.goldenCaseId)).map((row) => row.id), "머리 (가): goldenCaseId 가 판정 골든에 없는 L 행").toEqual([]);
    expect(dump.rows.filter((row) => !IN_SCOPE_SYSTEMS.includes(row.system)).map((row) => `${row.id}:${row.system}`), "머리 (가): system 이 범위 밖인 L 행").toEqual([]);

    // 머리 (나): 범위 안 고친 판정이 있으면 L 에 그 판정 값이 바뀌는 행이 있다.
    const expectedOf = (row: (typeof dump.rows)[number]) => golden.find((c) => c.id === row.goldenCaseId)?.expectedValue;
    const fixedInScope = FIXED_SYSTEMS.filter((system) => IN_SCOPE_SYSTEMS.includes(system));
    if (fixedInScope.length === 0) console.log("no fixed judgment");
    expect(
      fixedInScope.filter((system) => !dump.rows.some((row) => row.system === system && row.beforeValue !== expectedOf(row))),
      "머리 (나): L 에 값이 바뀌는 행이 없는 고친 판정",
    ).toEqual([]);

    // 동작
    const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
    const { observeFixedJudgmentScreen } = await import("@/test-support/fixed-judgment-screen");
    const { observeSourceNotes } = await import("@/test-support/source-note-screen");
    await seedLegacyResults(fixtureDb(), LEGACY_JUDGMENT_RESULTS_PATH);

    const problems: string[] = [];
    for (const row of dump.rows) {
      const auditRow = JUDGMENT_AUDIT.find((r) => r.system === row.system);
      const expectedValue = expectedOf(row);
      if (auditRow === undefined || expectedValue === undefined || auditRow.source === null) {
        problems.push(`${row.id}: 대조표 행·출처나 골든 케이스가 없다`);
        continue;
      }
      const freshId = await seedNewResult(fixtureDb(), tempDir, `new-${row.id}`, row.input);
      const isTarget = TARGET_SYSTEMS.includes(row.system);
      const isFixed = row.beforeValue !== expectedValue;

      for (const locale of LOCALES) {
        const where = `${row.id} ${row.system} ${locale}`;
        // 관측기는 화면 반응 글에 맞는 읽기 문장이 없으면 던진다. 던짐도 어긋난 곳으로 모아 다른 행·로캘 관측이 끊기지 않게 한다.
        let s: Awaited<ReturnType<typeof observeFixedJudgmentScreen>>;
        let sFresh: Awaited<ReturnType<typeof observeFixedJudgmentScreen>>;
        let c: Awaited<ReturnType<typeof observeFixedJudgmentScreen>>;
        let notes: Awaited<ReturnType<typeof observeSourceNotes>>;
        let notesFresh: Awaited<ReturnType<typeof observeSourceNotes>>;
        try {
          s = await observeFixedJudgmentScreen({ resultId: row.id, locale, creator: false });
          sFresh = await observeFixedJudgmentScreen({ resultId: freshId, locale, creator: false });
          notes = await observeSourceNotes({ resultId: row.id, locale, creator: false });
          notesFresh = await observeSourceNotes({ resultId: freshId, locale, creator: false });
          c = await observeFixedJudgmentScreen({ resultId: row.id, locale, creator: true });
        } catch (error) {
          problems.push(`${where}: 화면 관측이 던졌다 ${String(error)}`);
          continue;
        }

        for (const group of ["personalityTraits", "wealthTexts", "businessTexts"] as const) {
          if (JSON.stringify(s[group]) !== JSON.stringify(sFresh[group])) problems.push(`${where}: ${group} 가 새로 만든 결과와 다르다`);
        }

        if (JSON.stringify(notes) !== JSON.stringify(notesFresh)) problems.push(`${where}: 출처 줄 목록이 새로 만든 결과와 다르다`);
        if (notes.length === 0) problems.push(`${where}: 출처 줄이 없다`);
        for (const note of notes) {
          const noteRow = JUDGMENT_AUDIT.find((r) => r.system === note.system);
          if (noteRow?.source?.kind === "literature") {
            if (!(note.title ?? "").includes(noteRow.source.title[locale])) problems.push(`${where}: ${note.system} 출처 줄에 문헌 이름이 없다`);
          } else if (!(note.selfInterpretation ?? "").includes(SELF_INTERPRETATION_MARK[locale])) {
            problems.push(`${where}: ${note.system} 출처 줄에 자체 해석 문장이 없다`);
          }
        }

        const group = auditRow.area === "personality" ? s.personalityTraits : [...s.wealthTexts, ...s.businessTexts];
        const reactionTexts = c.reactionItems.filter((item) => item.axis !== "E2" && item.axis !== "E3").map((item) => item.text);
        if (isTarget) {
          const want = sentencesForValue(row.system, expectedValue, locale);
          if (!group.some((text) => want.includes(text))) problems.push(`${where}: 묶음 글에 골든 값 ${expectedValue} 의 문장이 없다`);
          if (isFixed) {
            const old = sentencesForValue(row.system, row.beforeValue, locale).filter((text) => !want.includes(text));
            const oldShown = [...group, ...reactionTexts].filter((text) => old.includes(text));
            if (oldShown.length > 0) problems.push(`${where}: 옛 값 ${row.beforeValue} 의 문장이 보인다 ${JSON.stringify(oldShown)}`);
          }
        }

        if (reactionTexts.length < 3 || reactionTexts.length > 4) problems.push(`${where}: 만든 브라우저 반응 항목 수 ${reactionTexts.length}`);
        const joined = [...reactionTexts, ...c.personalityTraits];
        if (JSON.stringify(joined) !== JSON.stringify(s.personalityTraits)) {
          problems.push(`${where}: 반응 항목 뒤에 특징 묶음을 이은 목록이 다른 브라우저 특징 묶음과 다르다`);
        }
      }
    }

    expect(problems, "바꾸기 전 결과 화면이 어긋난 곳").toEqual([]);
  });
});
