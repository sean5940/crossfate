// @vitest-environment node
/**
 * TC-epic-20261122-003. 반입 스크립트가 낼 매니페스트와 그림 판 값이 커밋된 파일과 같은지 본다.
 *
 * - 스크립트 출력 계산(`buildTypeArtOutputs`)은 import 만으로 파일을 쓰지 않는다. 이 시험도 작업 트리에 아무것도 쓰지 않는다.
 * - 임시 폴더는 `os.tmpdir()` 아래에 만들고 끝에서 지운다. 자식 프로세스는 `--check` 만 돌린다.
 * - 던질 수 있는 호출(스크립트 import·자식 실행·복사)은 `settle` 로 감싸 결과를 `problems` 에 모은다. 마지막에 한 번 견준다.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it, vi } from "vitest";

import { ART_VERSION } from "@/lib/artVersion";
import { TYPE_ART_MANIFEST_PATH, typeArtFileName, typeArtSrc } from "@/lib/design/type-art";
import { SVG_ERA_ART_VERSION } from "@/test-support/type-art";

import { loadAxes } from "../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";

import { readGolden } from "./support/golden";

// 스크립트 계산 세 번과 자식 프로세스 한 번과 그림 64장 복사가 병렬 부하에서 기본 5초 한도를 넘기지 않게 올린다.
vi.setConfig({ testTimeout: 120_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const PUBLIC_TYPES_DIR = "apps/web/public/types";
const ART_VERSION_FILE = "apps/web/lib/artVersion.ts";
const SCRIPT = "scripts/import-type-art.mjs";

interface ScriptOutputs {
  manifest: Record<string, unknown>;
  artVersion: string;
  files: { path: string; content: string }[];
}

function sha256(text: string | Uint8Array): string {
  return createHash("sha256").update(text).digest("hex");
}

/** 저장소 기준 경로의 파일 sha256 이다. 파일이 없으면 null 이다. */
function diskSha256(relative: string): string | null {
  const path = resolve(REPO_ROOT, relative);
  return existsSync(path) && statSync(path).isFile() ? sha256(readFileSync(path)) : null;
}

function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

/** 자식 프로세스 환경에서 시험 결과를 흔드는 세 변수를 지운 사본이다. */
function childEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  for (const name of ["GA4_MEASUREMENT_ID", "GLOBAL_LAUNCH", "ENABLED_LOCALES"]) delete env[name];
  return env;
}

function queryV(address: string): string | null {
  return new URL(address, "https://crossfate.app").searchParams.get("v");
}

describe("반입 스크립트 출력", () => {
  it("TC-epic-20261122-003 반입 스크립트가 낼 매니페스트와 그림 판 값이 커밋된 파일과 같고 그림 판 값이 파일 바이트에서 나오며 되돌리기 전 값과 다르다", async () => {
    // 전제: 골든 머리와 동작 전 출력 파일 해시를 적어 둔다.
    const golden = readGolden();
    expect(golden.source_commit, "골든 source_commit").toMatch(/^[0-9a-f]{40}$/);
    expect(golden.art_version, "골든 art_version").not.toBe("");
    const outputPaths = [TYPE_ART_MANIFEST_PATH, ART_VERSION_FILE];
    const hashesBefore = outputPaths.map((path) => diskSha256(path));
    const { TYPE_KEYS } = await loadAxes();
    expect(TYPE_KEYS.length, "유형 키 수").toBe(32);

    const problems: string[] = [];
    const scriptModule = await settle(() => import("../../../scripts/import-type-art.mjs") as Promise<{ buildTypeArtOutputs: (dir: string) => Promise<ScriptOutputs> }>);
    if (!scriptModule.ok) {
      problems.push(`반입 스크립트를 import 하지 못했다: ${describeError(scriptModule.error)}`);
      expect(problems, "반입 스크립트 위반").toEqual([]);
      return;
    }
    const { buildTypeArtOutputs } = scriptModule.value;

    // (1) 그림 폴더로 계산한 출력이 디스크 파일과 같다.
    const built = await settle(() => buildTypeArtOutputs(join(REPO_ROOT, PUBLIC_TYPES_DIR)));
    if (!built.ok) {
      problems.push(`(1) buildTypeArtOutputs 가 던졌다: ${describeError(built.error)}`);
    } else {
      const out = built.value;
      if (out.files.length < 2) problems.push(`(1) out.files 가 2개 이상이어야 하는데 ${out.files.length}개다`);
      for (const [label, tail] of [["매니페스트", TYPE_ART_MANIFEST_PATH], ["그림 판 값 파일", "artVersion.ts"]] as const) {
        if (!out.files.some((file) => file.path.endsWith(tail))) problems.push(`(1) out.files 에 ${label} 경로(${tail} 로 끝남)가 없다`);
      }
      for (const file of out.files) {
        const path = resolve(REPO_ROOT, file.path);
        const onDisk = isFile(path) ? readFileSync(path, "utf8") : null;
        if (onDisk !== file.content) problems.push(`(1) ${file.path} 의 content 가 디스크 글과 다르다(디스크 ${onDisk === null ? "없음" : "있음"})`);
      }
      if (out.artVersion !== ART_VERSION) problems.push(`(1) out.artVersion ${JSON.stringify(out.artVersion)} 이 ART_VERSION ${JSON.stringify(ART_VERSION)} 과 다르다`);
      const manifestKeys = Object.keys(out.manifest).sort();
      if (JSON.stringify(manifestKeys) !== JSON.stringify([...TYPE_KEYS].sort())) problems.push(`(1) 매니페스트 키 ${manifestKeys.length}개가 TYPE_KEYS 32개와 다르다`);
    }

    // (2) --check 자식 프로세스는 종료 코드 0 이고 출력 파일을 쓰지 않는다.
    const child = await settle(() =>
      spawnSync(process.execPath, [SCRIPT, PUBLIC_TYPES_DIR, "--check"], { cwd: REPO_ROOT, env: childEnv(), encoding: "utf8", timeout: 120_000 }),
    );
    if (!child.ok) {
      problems.push(`(2) --check 자식 프로세스를 못 돌렸다: ${describeError(child.error)}`);
    } else {
      if (child.value.status !== 0) problems.push(`(2) --check 종료 코드가 ${String(child.value.status)} 다(0 이어야 한다). ${child.value.stderr.trim().slice(0, 120)}`);
      const hashesAfter = outputPaths.map((path) => diskSha256(path));
      if (JSON.stringify(hashesAfter) !== JSON.stringify(hashesBefore)) problems.push("(2) --check 앞뒤로 출력 파일 sha256 이 달라졌다");
    }

    // (3) 임시 폴더에 64장을 복사해 계산하고 두 장을 바꿔 다시 계산한다.
    const temp = mkdtempSync(join(tmpdir(), "crossfate-import-script-"));
    try {
      const names = TYPE_KEYS.flatMap((typeKey) => [typeArtFileName(typeKey, "webp"), typeArtFileName(typeKey, "jpg")]);
      let copied = 0;
      for (const name of names) {
        const source = join(REPO_ROOT, PUBLIC_TYPES_DIR, name);
        if (name === "" || !isFile(source)) continue;
        copyFileSync(source, join(temp, name));
        copied += 1;
      }
      if (copied !== 64) problems.push(`(3) 원본 그림 폴더에서 복사한 파일이 ${copied}장이다(64장이어야 한다)`);

      const untouched = await settle(() => buildTypeArtOutputs(temp));
      if (!untouched.ok) problems.push(`(3) 임시 폴더 계산이 던졌다: ${describeError(untouched.error)}`);
      else if (untouched.value.artVersion !== ART_VERSION) problems.push(`(3) 바꾸지 않은 임시 폴더의 artVersion ${JSON.stringify(untouched.value.artVersion)} 이 ART_VERSION 과 다르다(폴더 자리가 값에 섞이면 안 된다)`);

      const firstKey = TYPE_KEYS[0];
      const changedNames = firstKey === undefined ? [] : [typeArtFileName(firstKey, "webp"), typeArtFileName(firstKey, "jpg")];
      let changed = 0;
      for (const name of changedNames) {
        const target = join(temp, name);
        if (name === "" || !isFile(target)) continue;
        appendFileSync(target, Buffer.from([0]));
        changed += 1;
      }
      if (changed !== 2) problems.push(`(3) 바이트를 덧붙인 임시 파일이 ${changed}장이다(2장이어야 한다)`);

      const modified = await settle(() => buildTypeArtOutputs(temp));
      if (!modified.ok) problems.push(`(3) 두 장을 바꾼 뒤 계산이 던졌다: ${describeError(modified.error)}`);
      else if (modified.value.artVersion === "" || modified.value.artVersion === ART_VERSION) {
        problems.push(`(3) 두 장을 바꾼 뒤 artVersion ${JSON.stringify(modified.value.artVersion)} 은 비지 않고 ART_VERSION 과 달라야 한다`);
      }
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }

    // (4) 되돌리기 전 값과 달라야 하고 주소를 내는 한 함수가 그림 판 값을 붙인다.
    if (ART_VERSION === golden.art_version) problems.push(`(4) ART_VERSION ${JSON.stringify(ART_VERSION)} 이 되돌리기 전 값(골든 art_version)과 같다`);
    if (SVG_ERA_ART_VERSION !== golden.art_version) problems.push("(4) SVG_ERA_ART_VERSION 이 골든 art_version 과 다르다");
    const firstKey = TYPE_KEYS[0];
    const src = firstKey === undefined ? "" : typeArtSrc(firstKey);
    if (queryV(src) !== ART_VERSION) problems.push(`(4) typeArtSrc 쿼리 v ${JSON.stringify(queryV(src))} 이 ART_VERSION 과 다르다(주소 ${JSON.stringify(src)})`);

    expect(problems, "반입 스크립트 위반").toEqual([]);
  });
});
