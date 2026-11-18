// @vitest-environment node
/**
 * 고친 판정 화면 관측기의 순수 파서와 렌더 연결, 옛 결과 넣기의 경로 인자를 확인한다.
 * 대체한 것은 server-only·요청 범위(next/headers·next/navigation)·결과 저장소(@/lib/db)다.
 * 성격 설명 구획 본문에 성격 특징 묶음이 생겨(TASK-1) 만든 브라우저에서도 반응 항목으로 옮긴 앞 특징을 뺀 나머지가 묶음 글로 읽힌다.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { BirthInput } from "@crossfate/engines";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { fixedJudgmentUxKey } from "@/components/result-layout/ux-key";
import { TRAIT_AXES } from "@/server/result-view/timing-item";

import { fixtureDb, resetFixtureDb } from "../epic-20261104/fixtures";
import { observeFixedJudgmentHtml, observeFixedJudgmentScreen } from "../fixed-judgment-screen";
import { seedLegacyResults } from "../legacy-results";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("../epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {}, prefetch: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ko/result/legacy-1",
}));
vi.mock("@/lib/db", async () => (await import("../epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const SENTENCE = "ux.result_expectation_gap.02.section_sentence";

const tempDir = mkdtempSync(join(tmpdir(), "fixed-judgment-screen-"));

// 만든 브라우저 쿠키는 소유 열쇠로 서명한다. 열쇠가 없으면 쿠키 헤더가 빈 문자열이라 만든 브라우저가 늘 다른 브라우저로 읽힌다.
beforeAll(() => {
  vi.stubEnv("OWNER_SECRET", "fixed-judgment-screen-test-secret");
});

afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(tempDir, { recursive: true, force: true });
});

beforeEach(() => {
  resetFixtureDb();
});

function legacyDumpPath(rows: readonly { id: string; input: BirthInput }[]): string {
  const path = join(tempDir, `dump-${rows.length}-${rows[0]?.id ?? "none"}.json`);
  writeFileSync(path, JSON.stringify({ rows: rows.map((row) => ({ ...row, createdAt: "2026-11-15T00:00:00.000Z" })) }));
  return path;
}

describe("관측기의 HTML 파서", () => {
  it("묶음 Key 셋 안의 문장 글만 문서 순서로 모으고 접힌 본문과 반응 글도 읽는다", () => {
    const html = `
      <div data-ux-key="${fixedJudgmentUxKey("personality_traits")}">
        <p data-ux-key="${SENTENCE}">특징 하나</p>
        <p data-ux-key="${SENTENCE}"> 특징 둘 </p>
      </div>
      <div hidden>
        <div data-ux-key="${fixedJudgmentUxKey("wealth_text")}"><p data-ux-key="${SENTENCE}">재물 하나</p></div>
        <div data-ux-key="${fixedJudgmentUxKey("business_text")}"><p data-ux-key="${SENTENCE}">사업 하나</p></div>
      </div>
      <p data-ux-key="${SENTENCE}">묶음 밖 글</p>
      <p data-ux-key="ux.result_expectation_gap.03.reaction_text">반응 글</p>
      <p data-ux-key="ux.e2_e3_54_23.02.timing_item_text">시기 글</p>`;

    expect(observeFixedJudgmentHtml(html)).toEqual({
      personalityTraits: ["특징 하나", "특징 둘"],
      wealthTexts: ["재물 하나"],
      businessTexts: ["사업 하나"],
      reactionTexts: ["반응 글", "시기 글"],
    });
  });

  it("묶음이 없는 HTML 이면 묶음 글 세 목록이 빈 배열이다", () => {
    const html = `<p data-ux-key="${SENTENCE}">묶음 밖 글</p>`;

    expect(observeFixedJudgmentHtml(html)).toEqual({
      personalityTraits: [],
      wealthTexts: [],
      businessTexts: [],
      reactionTexts: [],
    });
  });
});

describe("옛 결과 넣기", () => {
  it("경로를 주면 그 덤프의 결과를 시험 저장소에 넣는다", async () => {
    const input: BirthInput = { date: "1990-05-15", time: "14:30", gender: "male" };
    const path = legacyDumpPath([{ id: "legacy-1", input }]);

    const seeded = await seedLegacyResults(fixtureDb(), path);

    expect(seeded).toEqual([{ resultId: "legacy-1", input }]);
    const { getReading } = await import("@/lib/store");
    expect((await getReading("legacy-1"))?.input).toEqual(input);
  });
});

describe("결과 화면 관측", () => {
  async function seedOne(): Promise<string> {
    const path = legacyDumpPath([{ id: "legacy-1", input: { date: "1990-05-15", time: "14:30", gender: "male" } }]);
    const [first] = await seedLegacyResults(fixtureDb(), path);
    return first!.resultId;
  }

  it("만든 브라우저는 특징 반응 항목과 시기 항목을 읽고 성격 특징 묶음에는 반응 항목 글이 없다", async () => {
    const resultId = await seedOne();

    const observed = await observeFixedJudgmentScreen({ resultId, locale: "ko", creator: true });

    expect(observed.personalityTraits.length).toBeGreaterThan(0);
    const reactionTexts = new Set(observed.reactionItems.map((item) => item.text));
    expect(observed.personalityTraits.filter((text) => reactionTexts.has(text))).toEqual([]);
    // 재물 묶음이 선다. 한 문장은 재물·사업 가운데 재물 하나에만 든다(UX-epic-20261115-i2-01 1-1절).
    expect(observed.wealthTexts.length).toBeGreaterThan(0);
    const wealth = new Set(observed.wealthTexts);
    expect(observed.businessTexts.filter((text) => wealth.has(text))).toEqual([]);
    expect(observed.reactionItems.length).toBeGreaterThanOrEqual(4);
    expect(observed.reactionItems.at(-1)?.axis).toBe("E2");
    expect(observed.reactionItems.every((item) => TRAIT_AXES.includes(item.axis))).toBe(true);
  });

  it("다른 브라우저는 반응 항목이 없다", async () => {
    const resultId = await seedOne();

    const observed = await observeFixedJudgmentScreen({ resultId, locale: "ko", creator: false });

    expect(observed.reactionItems).toEqual([]);
  });
});
