// @vitest-environment node
/**
 * TC-002: 그림 폴더의 webp·jpg 64장이 옛 커밋의 같은 파일과 sha256 이 같고 유형마다 한 쌍이며 평면 그림 파일이 없는지 본다.
 *
 * 옛 커밋 쪽(기준표와 `GIT_NAMES`)은 지금도 서는 전제라 먼저 단언한다. 작업 트리 쪽 관측은 `problems` 에 모아 마지막에 한 번 견준다.
 * git 은 `execFileSync` 로 직접 부른다. 닿지 않으면 건너뛰지 않고 단언 실패로 끝난다. 작업 트리의 파일은 쓰지 않는다.
 */

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { LEGACY_TYPE_ART_REV, TYPE_ART_PUBLIC_DIR, typeArtFileName } from "@/lib/design/type-art";
import { legacyTypeArtSha256, workingTypeArtSha256 } from "@/test-support/type-art";

import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";

import { SVG_EXT } from "./support/screen-reading";

// git 호출과 파일 해시가 많아 병렬 부하에서 기본 한도를 넘기지 않게 올린다.
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const LEGACY_REV = "e7968547^";
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const PROBLEM_LIMIT = 30;

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function git(args: string[]): Buffer {
  return execFileSync("git", args, { cwd: REPO_ROOT, maxBuffer: 64 * 1024 * 1024 });
}

/** 옛 커밋 그림 폴더의 파일 이름이다. 폴더 머리를 뗀다. */
function legacyGitNames(): string[] {
  const prefix = `${TYPE_ART_PUBLIC_DIR}/`;
  return git(["ls-tree", "-z", "--name-only", LEGACY_REV, prefix])
    .toString("utf8")
    .split("\0")
    .filter((path) => path !== "")
    .map((path) => (path.startsWith(prefix) ? path.slice(prefix.length) : path))
    .sort();
}

function stem(name: string): string {
  return name.slice(0, name.lastIndexOf("."));
}

describe("그림 폴더 파일", () => {
  it("TC-epic-20261122-002 그림 폴더의 webp·jpg 64장이 옛 커밋의 같은 파일과 sha256 이 같고 유형마다 한 쌍이며 SVG 파일이 없다", async () => {
    // 전제: 기준 커밋 상수, 유형 32개, 옛 커밋의 파일 이름.
    expect(LEGACY_TYPE_ART_REV, "기준 커밋").toBe(LEGACY_REV);
    const { TYPE_KEYS } = await loadAxes();
    expect(TYPE_KEYS.length, "유형 키 수").toBe(32);
    const names = await settle(() => legacyGitNames());
    expect(names.ok, names.ok ? "" : `git ls-tree 가 실패했다: ${describeError(names.error)}`).toBe(true);
    if (!names.ok) return;
    const GIT_NAMES = names.value;

    // 동작: 기준표와 작업 트리 표를 읽고 첫 .webp·마지막 .jpg 는 git 과 작업 트리에서 직접 해시한다.
    const legacyRun = await settle(() => legacyTypeArtSha256());
    expect(legacyRun.ok, legacyRun.ok ? "" : `예전 일러스트 기준표를 못 읽었다: ${describeError(legacyRun.error)}`).toBe(true);
    const workingRun = await settle(() => workingTypeArtSha256());
    expect(workingRun.ok, workingRun.ok ? "" : `작업 트리 그림 표를 못 읽었다: ${describeError(workingRun.error)}`).toBe(true);
    if (!legacyRun.ok || !workingRun.ok) return;
    const legacy = legacyRun.value;
    const working = workingRun.value;

    const gitWebp = GIT_NAMES.filter((name) => name.endsWith(".webp"));
    const gitJpg = GIT_NAMES.filter((name) => name.endsWith(".jpg"));
    const gitArt = [...gitWebp, ...gitJpg].sort();
    const probeNames = [gitWebp[0], gitJpg[gitJpg.length - 1]].filter((name): name is string => name !== undefined);
    expect(probeNames.length, "직접 해시할 이름 수(첫 webp 와 마지막 jpg)").toBe(2);
    const directGit = new Map<string, string>();
    const directWorking = new Map<string, string | null>();
    for (const name of probeNames) {
      const blob = await settle(() => git(["cat-file", "blob", `${LEGACY_REV}:${TYPE_ART_PUBLIC_DIR}/${name}`]));
      expect(blob.ok, blob.ok ? "" : `git cat-file 이 실패했다 ${name}: ${describeError(blob.error)}`).toBe(true);
      if (blob.ok) directGit.set(name, sha256Hex(blob.value));
      const file = await settle(() => readFileSync(resolve(REPO_ROOT, TYPE_ART_PUBLIC_DIR, name)));
      directWorking.set(name, file.ok ? sha256Hex(file.value) : null);
    }

    // (1) 옛 커밋은 유형마다 webp 와 jpg 한 쌍이고 기준표가 git 기록에서 온다.
    expect(gitWebp.length, "옛 커밋의 .webp 수").toBe(32);
    expect(gitJpg.length, "옛 커밋의 .jpg 수").toBe(32);
    expect(gitWebp.map(stem).sort(), "webp 와 jpg 의 확장자 뗀 이름 집합").toEqual(gitJpg.map(stem).sort());
    expect([...legacy.keys()].sort(), "기준표 키 집합이 옛 커밋 파일 이름 전체와 같다").toEqual(GIT_NAMES);
    expect([...legacy.keys()].filter((name) => name.endsWith(".webp") || name.endsWith(".jpg")).sort(), "기준표 키 가운데 webp·jpg 집합").toEqual(gitArt);
    for (const name of probeNames) {
      expect(directGit.get(name), `직접 해시한 옛 커밋 ${name} 가 기준표 값과 같다`).toBe(legacy.get(name));
    }

    // (2)~(5) 작업 트리의 그림 폴더
    const problems: string[] = [];
    for (const name of gitArt) {
      const actual = working.get(name);
      if (actual === undefined) problems.push(`${name}: 작업 트리에 없다`);
      else if (actual !== legacy.get(name)) problems.push(`${name}: 작업 트리 sha256 이 옛 커밋과 다르다`);
    }
    for (const name of probeNames) {
      if (directWorking.get(name) !== (working.get(name) ?? null)) problems.push(`${name}: 직접 해시한 작업 트리 값 ${directWorking.get(name) ?? "파일 없음"} 이 working 표 값 ${working.get(name) ?? "없음"} 과 다르다`);
    }

    const workingArt = [...working.keys()].filter((name) => name.endsWith(".webp") || name.endsWith(".jpg"));
    if (workingArt.length !== 64) problems.push(`작업 트리의 .webp·.jpg 가 ${workingArt.length}장이다(기대 64장)`);
    const workingFlat = [...working.keys()].filter((name) => name.endsWith(SVG_EXT));
    if (workingFlat.length !== 0) problems.push(`작업 트리에 평면 그림 파일이 ${workingFlat.length}개 있다`);

    const keyNames: string[] = [];
    for (const k of TYPE_KEYS) {
      for (const format of ["webp", "jpg"] as const) {
        const name = typeArtFileName(k, format);
        keyNames.push(name);
        if (!working.has(name)) problems.push(`${k}: typeArtFileName(k, '${format}') = ${JSON.stringify(name)} 가 작업 트리에 없다`);
      }
    }
    if (JSON.stringify([...keyNames].sort()) !== JSON.stringify(gitArt)) problems.push("유형 키 32개에서 나온 64개 이름이 옛 커밋의 64개와 같은 집합이 아니다");

    for (const ext of [".webp", ".jpg"]) {
      const shas = workingArt.filter((name) => name.endsWith(ext)).map((name) => working.get(name));
      if (new Set(shas).size !== shas.length || shas.length !== 32) problems.push(`작업 트리 ${ext} ${shas.length}장의 sha256 이 서로 다른 값 ${new Set(shas).size}종이다(기대 32장·32종)`);
    }

    const shown = problems.length <= PROBLEM_LIMIT ? problems : [...problems.slice(0, PROBLEM_LIMIT), `... 외 ${problems.length - PROBLEM_LIMIT}건`];
    expect(shown, `관측 결과 위반 ${problems.length}건`).toEqual([]);
  });
});
