// @vitest-environment node
/**
 * TC-epic-20261122-009 이다. 인수 시험 묶음에 평면 그림 주소가 남지 않았고 묶음을 통째로 돌려도 실패가 0건인지 본다.
 *
 * - (가) `test/acceptance/` 와 `integration_test/acceptance/` 아래 글 파일을 줄마다 훑는다. 앞 에픽 골든 HTML 도 범위에 든다.
 * - (나) CIC-0002 와 같은 명령을 자식 프로세스로 돌리고 리포트를 읽는다. (가) 를 먼저 단언하므로 (가) 가 red 인 동안은 돌지 않는다.
 * - 자식에게 표지 `TYPE_ART_SUITE_CHILD` 를 넣는다. 이 TC 가 그 표지가 있는 프로세스에서 돌면 (나) 를 건너뛰고 (가) 만 본다.
 * - 훑는 정규식과 견본은 조각을 이어 만든다. 이 파일이 스스로 걸리지 않게 평면 그림 주소 글을 글자째 적지 않는다.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import { REPO_ROOT, assertReportSane } from "../../../integration_test/acceptance/epic-20261104/support/child-run";

import { SVG_EXT } from "./support/screen-reading";
import { SUITE_CHILD_MARK, SUITE_ROOTS, runSuiteChild } from "./support/suite-child";

vi.setConfig({ testTimeout: 20 * 60_000 });

const TEXT_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".json", ".html", ".snap", ".txt", ".md"]);
const MAX_LISTED_HITS = 40;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** `/types/` 다음에 공백·따옴표·꺾쇠·닫는 괄호가 아닌 글자가 0개 이상 오고 평면 그림 확장자가 오는 꼴이다. */
const FLAT_ART_URL = new RegExp("/types/" + "[^ \"'<>)]*" + escapeRegExp(SVG_EXT));

/** 두 인수 시험 루트 아래 글 파일의 저장소 기준 경로다. `node_modules` 는 뺀다. */
function textFiles(): string[] {
  const found: string[] = [];
  for (const root of SUITE_ROOTS) {
    for (const entry of readdirSync(join(REPO_ROOT, root), { recursive: true, encoding: "utf8" })) {
      if (entry.split(/[\\/]/).includes("node_modules")) continue;
      if (!TEXT_EXTENSIONS.has(extname(entry))) continue;
      if (!statSync(join(REPO_ROOT, root, entry)).isFile()) continue;
      found.push(join(root, entry));
    }
  }
  return found;
}

/** 평면 그림 주소가 든 줄의 `경로:줄 번호` 를 모은다. */
function flatArtHits(files: readonly string[]): string[] {
  const hits: string[] = [];
  for (const file of files) {
    readFileSync(join(REPO_ROOT, file), "utf8")
      .split("\n")
      .forEach((line, index) => {
        if (FLAT_ART_URL.test(line)) hits.push(`${file}:${index + 1}`);
      });
  }
  return hits;
}

describe("인수 시험 묶음의 평면 그림 주소와 실패 수", () => {
  it("TC-epic-20261122-009 인수 시험 묶음을 통째로 돌리면 실패가 0건이고 골든 HTML 과 시험 글에 /types/ 아래 SVG 주소가 남아 있지 않다", () => {
    expect(FLAT_ART_URL.test("/types/" + "stone-bee" + SVG_EXT + "?v=1"), "견본: 평면 그림 주소는 잡는다").toBe(true);
    expect(FLAT_ART_URL.test("/types/stone-bee.webp?v=1"), "견본: webp 주소는 안 잡는다").toBe(false);
    expect(FLAT_ART_URL.test("/icons/x" + SVG_EXT), "견본: 다른 폴더의 평면 그림은 안 잡는다").toBe(false);

    const files = textFiles();
    expect(files.length, "훑은 파일 수").toBeGreaterThanOrEqual(1);
    expect(files.filter((file) => extname(file) === ".html").length, "훑은 골든 HTML 수").toBeGreaterThanOrEqual(1);
    const hits = flatArtHits(files);
    const listed = hits.slice(0, MAX_LISTED_HITS).join("\n");
    expect(hits.length, `평면 그림 주소가 든 줄 ${hits.length}건${hits.length > MAX_LISTED_HITS ? `(앞 ${MAX_LISTED_HITS}건)` : ""}\n${listed}`).toBe(0);

    if (process.env[SUITE_CHILD_MARK] !== undefined) return;

    const run = runSuiteChild();
    const report = assertReportSane(run, "인수 시험 묶음");
    expect(run.exitCode, "자식 종료 코드").toBe(0);
    expect(report.numFailedTests, "numFailedTests").toBe(0);
    expect(report.numPassedTests, "numPassedTests").toBeGreaterThanOrEqual(1);
  });
});
