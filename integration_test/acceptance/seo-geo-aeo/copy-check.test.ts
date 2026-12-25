// @vitest-environment node
/**
 * 문구 테스트 인수 테스트: 금지어 한국어 글과 AI 투 영어 글을 지목해 실패하고 대상 수가 글 출처와 같음(026),
 * 해설 글 20편의 문구 테스트 보고가 대상 20·위반 0 임(052).
 * 자식 vitest 두 번(픽스처 설정 있음·없음)을 파일 맨 앞 beforeAll 에서 한 번씩만 돌려 두 TC 가 결과를 나눠 쓴다.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { getGuideArticles } from "@/server/guides/guide-source";
import type { GuideArticle } from "@/server/guides/guide-types";

import { GUIDE_LANGS } from "./support/constants";
import { attempt, errorText } from "./support/tc-helpers";

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const FIXTURE_CONFIG = fileURLToPath(new URL("./fixtures/copy-fixture.config.ts", import.meta.url));
const CHILD_TIMEOUT_MS = 55_000;
const TEST_TIMEOUT_MS = 120_000;

/**
 * 영어 AI 투 표현 목록이다. docs/conventions.md 7번 섹션 「사용자 노출 문구 규약」 표의 영어 줄을 같은 순서로 옮겼다.
 * 시험 글은 첫 표현을 쓴다. 규약 표를 바꾸면 여기와 apps/web/server/guides/guide-copy.ts 의 목록도 함께 고친다.
 */
const EN_AITONE_PHRASES: readonly string[] = [
  "unlock your potential",
  "embark on a journey",
  "delve into",
  "in today's fast-paced world",
  "it's important to note",
  "navigate the complexities",
  "harness the power",
  "rich tapestry",
  "elevate your",
  "the stars align",
];

/** 금지어(`체계`)를 짧은 답에 담은 한국어 시험 글이다. */
const G_BANNED_KO: GuideArticle = {
  slug: "fixture-banned",
  lang: "ko",
  title: "여러 체계는 서로 무엇이 다른가요?",
  summary: "금지어를 일부러 담은 시험 글이다.",
  shortAnswer: "체계마다 쓰는 재료가 다르다.",
  targetQuery: "여러 체계는 서로 무엇이 다른가요",
  datePublished: "2026-11-02",
  dateModified: "2026-11-09",
  body: [{ kind: "paragraph", text: "태어난 날을 읽는 방법이 다르다." }],
};

/** 영어 AI 투 표현을 본문 문단에 담은 영어 시험 글이다. */
const G_AITONE_EN: GuideArticle = {
  slug: "fixture-ai-tone",
  lang: "en",
  title: "What can you read without a birth time?",
  summary: "A short test article.",
  shortAnswer: "You can still read the year, month and day.",
  targetQuery: "what can you read without a birth time",
  datePublished: "2026-11-02",
  dateModified: "2026-11-09",
  body: [{ kind: "paragraph", text: EN_AITONE_PHRASES[0] ?? "" }],
};

interface ChildResult {
  status: number | null;
  /** 보고 파일 읽기·파싱에 성공하면 그 내용이다. */
  report: JsonReport | null;
  note: string;
}

interface JsonReport {
  testResults?: { assertionResults?: { title?: string; fullName?: string; status?: string; failureMessages?: string[] }[] }[];
}

interface NamedResult {
  name: string;
  status: string;
  message: string;
}

function assertionsOf(report: JsonReport | null): NamedResult[] {
  const out: NamedResult[] = [];
  for (const file of report?.testResults ?? []) {
    for (const a of file.assertionResults ?? []) {
      out.push({ name: (a.fullName ?? a.title ?? "").trim(), status: a.status ?? "", message: (a.failureMessages ?? []).join("\n") });
    }
  }
  return out;
}

let workDir = "";
let withFixture: ChildResult = { status: null, report: null, note: "실행 전" };
let withoutFixture: ChildResult = { status: null, report: null, note: "실행 전" };

/** 자식 vitest 를 돌려 종료 코드와 JSON 보고를 값으로 낸다. 실패해도 던지지 않는다. */
function runChild(label: string, config: string | null): ChildResult {
  const outputFile = join(workDir, `${label}.json`);
  const args = ["pnpm", "--filter", "@crossfate/web", "exec", "vitest", "run", "server/guides/__tests__/guide-copy.test.ts"];
  if (config !== null) args.push("--config", config);
  args.push("--reporter=json", `--outputFile=${outputFile}`);
  const run = spawnSync("corepack", args, { cwd: REPO_ROOT, encoding: "utf8", timeout: CHILD_TIMEOUT_MS });
  let report: JsonReport | null = null;
  let note = run.error ? errorText(run.error) : "";
  try {
    report = JSON.parse(readFileSync(outputFile, "utf8")) as JsonReport;
  } catch (error) {
    note = `${note} 보고 파일 없음 ${errorText(error)} ${String(run.stderr ?? "").slice(0, 200)}`.trim();
  }
  return { status: run.status, report, note };
}

beforeAll(() => {
  workDir = mkdtempSync(join(tmpdir(), "copy-check-"));
  withFixture = runChild("with-fixture", FIXTURE_CONFIG);
  withoutFixture = runChild("without-fixture", null);
}, 130_000);

afterAll(() => {
  if (workDir !== "") rmSync(workDir, { recursive: true, force: true });
});

const GUIDE_COPY_NAME = /^guide copy ([a-z-]+)\/(.+)$/;

describe("문구 테스트 지목", () => {
  it("TC-seo-geo-aeo-026 문구 테스트가 금지어 한국어 글과 AI 투 영어 글을 지목해 실패하고 대상 수가 글 출처와 같다", async () => {
    expect(EN_AITONE_PHRASES.length, "영어 AI 투 규칙 상수(docs/conventions.md 7번 섹션 영어 줄)").toBeGreaterThan(0);

    const copy = await attempt(() => import("@/server/guides/guide-copy"));
    expect(copy.ok, `guide-copy 불러오기 ${copy.ok ? "" : errorText(copy.error)}`).toBe(true);
    if (!copy.ok) return;

    // 전제: 검사 함수가 시험 글 문장에서 각각 금지어·AI 투 규칙을 낸다.
    const check = await attempt(() => copy.value.conventionsCopyCheck());
    expect(check.ok, `conventionsCopyCheck 호출 ${check.ok ? "" : errorText(check.error)}`).toBe(true);

    // (가) 시험 글 둘을 실제 글 뒤에 붙여 위반을 모은다.
    const found = await attempt(() => copy.value.guideCopyViolations([...getGuideArticles(), G_BANNED_KO, G_AITONE_EN]));
    expect(found.ok, `guideCopyViolations 호출 ${found.ok ? "" : errorText(found.error)}`).toBe(true);
    const violations = (found.ok ? found.value : []) as unknown as { unit: { lang?: string; slug?: string }; reason?: string; rule?: string }[];
    const keys = [...new Set(violations.map((v) => `${v.unit.lang}/${v.unit.slug}`))].sort();
    expect(keys, "위반 글 집합").toEqual(["en/fixture-ai-tone", "ko/fixture-banned"]);
    const reasonOf = (key: string) => violations.filter((v) => `${v.unit.lang}/${v.unit.slug}` === key).map((v) => `${v.rule ?? ""} ${v.reason ?? ""}`).join(" ");
    expect(reasonOf("ko/fixture-banned"), "한국어 시험 글의 위반 규칙").toContain("금지어");
    expect(reasonOf("en/fixture-ai-tone"), "영어 시험 글의 위반 규칙").toContain("AI 투");

    // (나) 픽스처 설정으로 자식 vitest 를 돌리면 시험 글(0d 판 이름) 하나가 실패하고 나머지는 통과한다.
    expect(withFixture.report, `픽스처 설정 자식 실행 보고 (${withFixture.note})`).not.toBeNull();
    expect(withFixture.status, "픽스처 설정 종료 코드").not.toBe(0);
    const failed = assertionsOf(withFixture.report).filter((a) => a.status === "failed");
    expect(failed.map((a) => a.name), "실패한 테스트 이름").toEqual(["guide copy ko/copy-fixture-violation"]);
    expect(failed[0]?.message ?? "", "실패 메시지에 위반 규칙").toContain("금지어");

    // (다) 픽스처 설정 없이 돌리면 글마다 테스트 하나가 있고 대상 수 테스트가 통과한다.
    expect(withoutFixture.report, `기본 설정 자식 실행 보고 (${withoutFixture.note})`).not.toBeNull();
    const plain = assertionsOf(withoutFixture.report);
    expect(plain.filter((a) => GUIDE_COPY_NAME.test(a.name)).length, "guide copy <언어>/<slug> 테스트 수").toBe(getGuideArticles().length);
    expect(plain.find((a) => a.name === "guide copy target count")?.status, "guide copy target count").toBe("passed");
  }, TEST_TIMEOUT_MS);
});

describe("문구 테스트 보고", () => {
  it("TC-seo-geo-aeo-052 해설 글 전부의 문구 테스트 보고가 대상 전부·위반 0 이다", async () => {
    expect(withoutFixture.report, `기본 설정 자식 실행 보고 (${withoutFixture.note})`).not.toBeNull();
    const plain = assertionsOf(withoutFixture.report);
    const targets = plain.filter((a) => GUIDE_COPY_NAME.test(a.name) && !a.name.startsWith("guide copy ui "));
    const t = targets.length;
    const f = targets.filter((a) => a.status === "failed").length;
    const u = plain.filter((a) => a.name.startsWith("guide copy ui ") && a.status === "failed").length;

    const copy = await attempt(() => import("@/server/guides/guide-copy"));
    expect(copy.ok, `guide-copy 불러오기 ${copy.ok ? "" : errorText(copy.error)}`).toBe(true);
    const found = copy.ok ? await attempt(() => copy.value.guideCopyViolations(getGuideArticles())) : null;
    const v = found !== null && found.ok ? found.value.length : -1;

    expect(`문구 테스트 대상 ${t}, 실패 ${f}, UI 실패 ${u}, 위반 ${v}`).toBe(`문구 테스트 대상 ${GUIDE_LANGS.length * 10}, 실패 0, UI 실패 0, 위반 0`);
    expect(withoutFixture.status, "종료 코드").toBe(0);
  }, TEST_TIMEOUT_MS);
});
