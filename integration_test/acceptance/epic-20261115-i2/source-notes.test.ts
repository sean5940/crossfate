// @vitest-environment node
/**
 * TASK-1 몫 TC-epic-20261115-i2-001: 범위 안 판정마다 근거 보기에 문헌 이름이나 자체 해석 문장이 보이고 범위 밖·기둥 판정에는 출처 줄이 없다.
 *
 * 파일 머리 단언: 대조표 상수 일치·범위 안 행의 출처 칸·기둥 행·픽스처 존재(TC 머리 (가)~(라))와 출처 줄 Key 다섯·`AUDIT_SYSTEM_ATTR`(테스트 계획 1절 「Key」).
 * 모두 TASK-0a 가 채운 값이라 작성 시점에 통과한다. 출처 줄을 그리는 것은 TASK-1 몫이라 본문 관측에서 실패한다(task V3).
 *
 * 「새 결과를 만든다」 는 픽스처 입력을 담은 결과 행을 시험 D1 에 넣는 것으로 한다. 저장 행은 입력만 담고 열 때마다 지금 규칙으로 다시 계산한다(ADR-0016).
 * 화면은 `observeSourceNotes` 가 `resultPageElement(locale, resultId)` 를 서버 렌더해 읽는다. 결과를 만든 브라우저는 그 도우미가
 * `next/headers` 대역(`fixtureHeadersModule`)에 소유 쿠키를 넣어 만든다.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AUDIT_SYSTEM_ATTR_VALUE,
  IN_SCOPE_AREAS,
  LOCALES,
  SELF_INTERPRETATION_MARK,
  SOURCE_NOTE_KEYS,
  loadNarrate,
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

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const tempDir = mkdtempSync(join(tmpdir(), "tc-epic-20261115-i2-001-"));

beforeAll(() => {
  // 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 만든 브라우저가 늘 다른 브라우저로 읽힌다.
  vi.stubEnv("OWNER_SECRET", "tc-epic-20261115-i2-001-secret");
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

const blank = (text: string | undefined | null): boolean => text === undefined || text === null || text.trim() === "";

describe("근거 보기 출처 줄", () => {
  it("TC-epic-20261115-i2-001 범위 안 판정마다 근거 보기에 문헌 이름이나 자체 해석 문장이 보이고 범위 밖·기둥 판정에는 출처 줄이 없다", async () => {
    const { JUDGMENT_AUDIT, inScopeSystems } = await loadNarrate();
    const { IN_SCOPE_SYSTEMS } = await import("@/server/result-view/fixed-judgments");
    const { AUDIT_SYSTEM_ATTR, sourceNoteUxKey } = await import("@/components/result-layout/ux-key");
    const { fixtureShowingSystem, observeSourceNotes } = await import("@/test-support/source-note-screen");

    // 머리: 출처 줄 Key 다섯과 판정 열쇠 속성 이름
    for (const [element, key] of Object.entries(SOURCE_NOTE_KEYS)) {
      expect(sourceNoteUxKey(element as keyof typeof SOURCE_NOTE_KEYS), `머리: sourceNoteUxKey('${element}')`).toBe(key);
    }
    expect(AUDIT_SYSTEM_ATTR, "머리: AUDIT_SYSTEM_ATTR").toBe(AUDIT_SYSTEM_ATTR_VALUE);

    // 머리 (가): 범위 안 목록이 대조표에서 끌어낸 값과 같고 성격 행과 재물·사업 행이 각각 하나 이상이다.
    expect([...IN_SCOPE_SYSTEMS], "머리 (가): IN_SCOPE_SYSTEMS 가 inScopeSystems(JUDGMENT_AUDIT) 와 같다").toEqual([...inScopeSystems(JUDGMENT_AUDIT)]);
    const inScopeRows = JUDGMENT_AUDIT.filter((row) => IN_SCOPE_SYSTEMS.includes(row.system));
    expect(inScopeRows.filter((row) => row.area === "personality").length, "머리 (가): 성격 행 수").toBeGreaterThan(0);
    expect(inScopeRows.filter((row) => row.area === "wealth" || row.area === "business").length, "머리 (가): 재물·사업 행 수").toBeGreaterThan(0);
    expect(
      inScopeRows.filter((row) => !(IN_SCOPE_AREAS as readonly string[]).includes(row.area)).map((row) => row.system),
      "머리 (가): 범위 안 목록에 든 성격·재물·사업 밖 행",
    ).toEqual([]);

    // 머리 (나): 범위 안 행마다 출처 칸이 차 있다.
    const sourceProblems: string[] = [];
    for (const row of inScopeRows) {
      if (row.codeRule === null) sourceProblems.push(`${row.system}: codeRule 이 null`);
      const source = row.source;
      if (source === null) {
        sourceProblems.push(`${row.system}: source 가 null`);
        continue;
      }
      if (source.kind === "literature") {
        for (const field of ["title", "locator", "gist"] as const) {
          for (const locale of LOCALES) if (blank(source[field][locale])) sourceProblems.push(`${row.system}: ${field}.${locale} 가 비었다`);
        }
        if (blank(source.edition)) sourceProblems.push(`${row.system}: edition 이 비었다`);
        if (!source.title.ko.includes("『") || !source.title.ko.includes("』")) sourceProblems.push(`${row.system}: title.ko 에 『』 가 없다`);
      } else if (blank(source.reason)) {
        sourceProblems.push(`${row.system}: none 행 reason 이 비었다`);
      }
    }
    expect(sourceProblems, "머리 (나): 출처 칸이 빈 범위 안 행").toEqual([]);

    // 머리 (다): 기둥 행에는 출처가 없다.
    const pillarRows = JUDGMENT_AUDIT.filter((row) => row.area === "pillars");
    expect(pillarRows.filter((row) => row.source !== null).map((row) => row.system), "머리 (다): source 가 있는 기둥 행").toEqual([]);

    // 머리 (라): 범위 안 행마다 그 판정 문장이 나오는 픽스처가 있다.
    const fixtures = new Map(inScopeRows.map((row) => [row.system, fixtureShowingSystem(row.system)]));
    expect(
      [...fixtures].filter(([, fixture]) => fixture === null).map(([system]) => system),
      "머리 (라): 판정 문장이 나오는 픽스처를 찾지 못한 범위 안 행",
    ).toEqual([]);

    // 동작: 픽스처 입력마다 새 결과를 하나 넣고 로캘마다 다른 브라우저로 읽는다. 한국어 판은 만든 브라우저로도 읽는다.
    const { fixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const resultOf = new Map<string, string>();
    for (const fixture of fixtures.values()) {
      if (fixture === null || resultOf.has(fixture.inputId)) continue;
      resultOf.set(fixture.inputId, await seedNewResult(fixtureDb(), tempDir, `tc001-${fixture.inputId}`, fixture.input));
    }
    type Notes = Awaited<ReturnType<typeof observeSourceNotes>>;
    const observed = new Map<string, Record<(typeof LOCALES)[number], Notes>>();
    const creatorNotes = new Map<string, Notes>();
    for (const [inputId, resultId] of resultOf) {
      const ko = await observeSourceNotes({ resultId, locale: "ko", creator: false });
      const en = await observeSourceNotes({ resultId, locale: "en", creator: false });
      observed.set(inputId, { ko, en });
      creatorNotes.set(inputId, await observeSourceNotes({ resultId, locale: "ko", creator: true }));
    }
    console.log(
      `TC-001 결과 ${resultOf.size}개, 출처 줄 수(다른 브라우저 ko): ${[...observed].map(([id, notes]) => `${id}=${notes.ko.length}`).join(" ")}`,
    );

    // 관측
    const problems: string[] = [];
    for (const row of inScopeRows) {
      const fixture = fixtures.get(row.system);
      if (fixture === null || fixture === undefined || row.source === null) continue;
      for (const locale of LOCALES) {
        const notes = (observed.get(fixture.inputId)?.[locale] ?? []).filter((note) => note.system === row.system);
        const where = `${row.system} ${locale} (${fixture.inputId})`;
        if (notes.length === 0) {
          problems.push(`${where}: 그 판정의 출처 줄이 없다`);
          continue;
        }
        for (const note of notes) {
          if (row.source.kind === "literature") {
            if (!(note.title ?? "").includes(row.source.title[locale])) problems.push(`${where}: title ${JSON.stringify(note.title)} 에 문헌 이름이 없다`);
            if (!(note.gist ?? "").includes(row.source.gist[locale])) problems.push(`${where}: gist ${JSON.stringify(note.gist)} 에 규칙 요지가 없다`);
            if (note.selfInterpretation !== null) problems.push(`${where}: 문헌 행에 자체 해석 문장이 있다`);
          } else {
            if (!(note.selfInterpretation ?? "").includes(SELF_INTERPRETATION_MARK[locale])) {
              problems.push(`${where}: 자체 해석 문장 ${JSON.stringify(note.selfInterpretation)} 에 「${SELF_INTERPRETATION_MARK[locale]}」 가 없다`);
            }
            if (note.title !== null || note.gist !== null) problems.push(`${where}: 자체 해석 행에 문헌 이름·요지가 있다`);
          }
          if (note.judgmentName !== null) {
            const want = locale === "ko" ? row.name : row.nameEn;
            if (note.judgmentName !== want) problems.push(`${where}: 판정 이름 ${JSON.stringify(note.judgmentName)} 기대 ${JSON.stringify(want)}`);
          }
        }
      }
    }

    // 범위 밖·기둥 판정의 출처 줄이 없다.
    const pillarSystems = new Set(pillarRows.map((row) => row.system));
    for (const [inputId, notes] of observed) {
      for (const locale of LOCALES) {
        for (const note of notes[locale]) {
          if (!IN_SCOPE_SYSTEMS.includes(note.system) || pillarSystems.has(note.system)) problems.push(`${inputId} ${locale}: 범위 밖 출처 줄 ${note.system}`);
        }
      }
    }

    // 두 브라우저 문맥의 출처 줄 목록이 같다.
    for (const [inputId, notes] of observed) {
      const creator = creatorNotes.get(inputId) ?? [];
      if (JSON.stringify(creator) !== JSON.stringify(notes.ko)) problems.push(`${inputId} ko: 만든 브라우저 출처 줄 ${JSON.stringify(creator)} 이 다른 브라우저 ${JSON.stringify(notes.ko)} 과 다르다`);
    }

    expect(problems, "출처 줄이 계획과 어긋난 곳").toEqual([]);
  });
});
