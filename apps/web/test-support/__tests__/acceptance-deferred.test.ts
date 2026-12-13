// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  type DeferredEntry,
  deferredExcludes,
  deferredNamePattern,
  isDeferredName,
  readDeferred,
} from "@/test-support/acceptance-deferred";

function entry(name: string, extra: Partial<DeferredEntry> = {}): DeferredEntry {
  return {
    epic: "e",
    ac: "AC-e-001",
    tc: name,
    file: null,
    name,
    reason: "timebox",
    next_increment: null,
    cleanup: "s7",
    added: "2026-12-14",
    ...extra,
  };
}

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function repoWith(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), "deferred-"));
  roots.push(root);
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    writeFileSync(path.join(root, rel), body);
  }
  return root;
}

describe("인수 테스트 미룸 목록", () => {
  it("testNamePattern 은 미룬 TC 가 든 이름만 걸러 내고 뒤에 숫자가 붙은 다른 TC 는 남긴다", () => {
    const pattern = deferredNamePattern([entry("TC-e-001"), entry("TC-f-002")]);
    expect(pattern).toBeDefined();
    const runs = (name: string) => (pattern as RegExp).test(name);
    expect(runs("묶음 > TC-e-001 미룬 시험")).toBe(false);
    expect(runs("TC-f-002 다른 에픽 미룬 시험")).toBe(false);
    expect(runs("묶음 > TC-e-0011 다른 시험")).toBe(true);
    expect(runs("묶음 > TC-e-i2-001 다음 증분 시험")).toBe(true);
    expect(runs("묶음 > TC-e-002 통과 시험")).toBe(true);
  });

  it("목록이 비면 testNamePattern 을 두지 않는다", () => {
    expect(deferredNamePattern([])).toBeUndefined();
  });

  it("whole_file 항목만 파일째 뺀다", () => {
    expect(deferredExcludes([entry("TC-e-001", { file: "a.test.ts" }), entry("TC-e-002", { file: "b.test.ts", whole_file: true })])).toEqual([
      "b.test.ts",
    ]);
  });

  it("에픽마다 둔 목록을 모두 읽고 깨진 목록은 던진다", () => {
    const ok = repoWith({
      ".planning/epics/e/deferred-tests.json": JSON.stringify({ schema: "deferred-tests/v1", entries: [entry("TC-e-001")] }),
      ".planning/epics/f/deferred-tests.json": JSON.stringify({ schema: "deferred-tests/v1", entries: [entry("TC-f-001")] }),
      ".planning/epics/g/brief.md": "목록 없음",
    });
    expect(readDeferred(ok).map((e) => e.name)).toEqual(["TC-e-001", "TC-f-001"]);
    expect(isDeferredName("x TC-f-001 y", readDeferred(ok))).toBe(true);

    const broken = repoWith({ ".planning/epics/e/deferred-tests.json": JSON.stringify({ entries: [{ name: "" }] }) });
    expect(() => readDeferred(broken)).toThrow("name 이 빈 항목");
  });
});
