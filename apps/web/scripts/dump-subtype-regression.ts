/**
 * 세부형 문장을 바꾸기 전 판의 값을 뽑아 기준 파일과 옛 결과 덤프를 쓴다(ADR-0039 2.7·2.8·6절). CI 에서는 돌리지 않는다.
 * 이 저장소에서는 기준 커밋 worktree 로 옮겨 가지 못하므로 TASK-0a 브랜치에서 돌리고,
 * 기준 커밋에 있던 파일(`apps`·`packages`)을 하나라도 고치거나 지우거나 이름을 바꿨으면 아무것도 쓰지 않고 종료 코드 1 이다.
 * 이 스크립트·그 시험·`apps/web/test-support/` 아래 파일은 기준을 뽑는 도구라 이 가드에서 뺀다(`isGuardExempt`).
 * 그래서 기준은 새 파일과 이 도구만 고친 커밋에서 뽑고 그 뒤에 운영 파일을 고친다.
 * 실행 중인 Node 판이 `.nvmrc` 의 고정 판과 다르면 아무것도 쓰지 않고 종료 코드 1 이다(공유 그림 sha256 이 판마다 달라서다).
 *
 * 사용법:
 *   node apps/web/scripts/dump-subtype-regression.ts --base-commit <40자 sha> --out <기준 파일 경로> [--legacy-out <옛 결과 덤프 경로>]
 *   node apps/web/scripts/dump-subtype-regression.ts --check
 *   node apps/web/scripts/dump-subtype-regression.ts --check-all
 * `--check` 는 가드 없이 지금 판의 값을 만들어 커밋된 기준과 견준다. 나눌 수 없는 대유형의 성격·재물 문장과 반응 항목,
 * 성격 특징에 세부형 문장이 없는 픽스처의 반응 항목, 유형 페이지 다섯 절 문장 목록(고친 위치 밖), 유형 페이지 메타(`typePageMeta`),
 * 유형 페이지 `data-ux-key` 목록(`typePageUxKeys`), 나눌 수 있는 대유형의 `subtypeSections`, 그 밖 칸이 다르면 그 경로를 내고 종료 코드 1 이다.
 * `--check-all` 은 거기에 모든 픽스처의 `subtypeSections`·`reactionItems` 까지 견준다. 문장을 바꾸기 전에만 종료 코드 0 이다.
 * 예외로 나눌 수 없는 대유형 픽스처의 `subtypeSections` 는 통째로 견주지 않고 `diffUndivided` 가 유형 페이지 고친 위치만 허용해 본다(ADR-0053 2.3).
 *
 * 궁합·유형 페이지는 평 node 로 그려야 해서 시험이 `vi.mock` 으로 하는 일을 `ops/subtype-render-hook.mjs` 가 모듈 해석 단계에서 한다.
 * 그리는 쪽은 `ops/subtype-plain-renderer.ts` 이고 유형 페이지 메타는 `ops/subtype-type-page-meta.ts` 가,
 * 유형 페이지 Key 목록은 `ops/subtype-type-page-ux-keys.ts` 가 그 위에 얹는다.
 * 공유 그림 sha256 은 이 파일의 기준에 담지 않는다. 고정 이미지 안에서 `dump-share-image-baseline.ts` 가 따로 뽑는다.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import { plainNodeRenderer } from "./ops/subtype-plain-renderer.ts";
import { withTypePageMeta } from "./ops/subtype-type-page-meta.ts";
import { withTypePageUxKeys } from "./ops/subtype-type-page-ux-keys.ts";
import { readPinnedNodeVersion } from "../test-support/pinned-node.ts";
import type { SubtypeRegressionBase } from "../test-support/subtype-regression.ts";
import type { SubtypeKindFixture } from "../test-support/subtype-sample.ts";

const USAGE =
  "사용법: node apps/web/scripts/dump-subtype-regression.ts --base-commit <40자 sha> --out <경로> [--legacy-out <경로>] | --check | --check-all";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** 옛 결과 덤프 한 행. 저장 행은 입력만 담고 `inputId` 는 그 입력의 픽스처 id 다. */
export interface LegacySubtypeRow {
  id: string;
  input: unknown;
  createdAt: string;
  inputId: string;
}

export interface DumpDeps {
  /** `baseCommit` 과 작업 트리가 다른 기존 파일 목록(수정·삭제·이름 바꿈). 같으면 빈 목록이다. */
  changedFiles?: (baseCommit: string) => string[];
  /** 바꾸기 전 판의 기준. */
  buildBase?: (baseCommit: string) => Promise<SubtypeRegressionBase>;
  /** 옛 결과 행(대유형마다 세부형 1 의 픽스처 입력). */
  buildLegacyRows?: () => Promise<{ rows: LegacySubtypeRow[]; referenceTime: string }>;
  /** `--check` 용: 지금 판의 값, 커밋된 기준, 견줄 경로 목록. */
  checkPaths?: (all: boolean) => Promise<string[]>;
  /** 지금 실행 중인 Node 판(앞 `v` 없이). 기본은 `process.versions.node`. */
  nodeVersion?: () => string;
}

/** 기준을 뽑는 도구라 가드가 세지 않는 경로다. 이 스크립트·그 시험·`apps/web/test-support/` 아래 파일뿐이다. */
export function isGuardExempt(path: string): boolean {
  return (
    path === "apps/web/scripts/dump-subtype-regression.ts" ||
    path === "apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts" ||
    path.startsWith("apps/web/test-support/")
  );
}

/** 기준 커밋에 있던 `apps`·`packages` 파일 가운데 수정·삭제·이름 바꿈이 있는 것. 새 파일과 `isGuardExempt` 경로는 세지 않는다. */
function changedExistingFiles(baseCommit: string): string[] {
  const out = execFileSync("git", ["diff", "--name-only", "--diff-filter=MDR", baseCommit, "--", "apps", "packages"], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  }).trim();
  return out === "" ? [] : out.split("\n").filter((path) => !isGuardExempt(path));
}

function writeJson(path: string, body: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(body, null, 2)}\n`);
}

async function loadRenderInputs() {
  const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("../test-support/subtype-sample.ts");
  const fixtures = await subtypeKindFixtures();
  return { fixtures, pairs: SUBTYPE_REGRESSION_PAIRS };
}

/** 지금 판과 커밋된 기준이 달라진 경로 목록이다. `all` 이면 모든 픽스처의 `subtypeSections`·`reactionItems` 까지 견준다. */
export function diffPathsOf(
  regression: typeof import("../test-support/subtype-regression.ts"),
  before: SubtypeRegressionBase,
  after: SubtypeRegressionBase,
  fixtures: readonly SubtypeKindFixture[],
  all: boolean,
): string[] {
  const paths = [
    ...regression.diffOutsideSubtype(before, after),
    ...regression.diffTypePageMeta(before, after),
    ...regression.diffTypePageUxKeys(before, after),
    ...regression.diffUndivided(before, after),
    ...regression.diffUnchangedReactions(before, after, fixtures),
    ...regression.diffTypePageFixes(before, after),
    ...regression.diffDividedSections(before, after, fixtures),
  ];
  if (all) {
    // 나눌 수 없는 대유형 픽스처의 성격·재물 문장은 유형 페이지 새 문장을 따라 바뀔 수 있다. 그 칸은 `diffUndivided` 가 고친 위치만 허용해 견준다(ADR-0053 2.3).
    const undividedIds = new Set(fixtures.filter((fixture) => fixture.kind === "undivided").map((fixture) => fixture.id));
    for (const id of new Set([...Object.keys(before.personal), ...Object.keys(after.personal)])) {
      for (const locale of new Set([...Object.keys(before.personal[id] ?? {}), ...Object.keys(after.personal[id] ?? {})])) {
        const left = before.personal[id]?.[locale];
        const right = after.personal[id]?.[locale];
        for (const field of ["subtypeSections", "reactionItems"] as const) {
          if (field === "subtypeSections" && undividedIds.has(id)) continue;
          if (JSON.stringify(left?.[field]) !== JSON.stringify(right?.[field])) paths.push(`personal.${id}.${locale}.${field}`);
        }
      }
    }
  }
  return [...new Set(paths)];
}

const defaultDeps: Required<DumpDeps> = {
  changedFiles: changedExistingFiles,
  buildBase: async (baseCommit) => {
    const { fixtures, pairs } = await loadRenderInputs();
    const { buildSubtypeRegression } = await import("../test-support/subtype-regression.ts");
    const renderer = await withTypePageUxKeys(await withTypePageMeta(await plainNodeRenderer(fixtures, pairs)));
    return buildSubtypeRegression(renderer, baseCommit);
  },
  buildLegacyRows: async () => {
    const { subtypeFixtureInputs } = await import("../test-support/subtype-sample.ts");
    const { REGRESSION_REFERENCE_TEXT, REGRESSION_REFERENCE_TIME } = await import("../test-support/judgment-regression.ts");
    const { TYPE_KEYS } = await import("@crossfate/axes");
    const { typeCodeOf } = await import("../server/result-view/subtypes.ts");
    const fixtures = subtypeFixtureInputs();
    const rows = TYPE_KEYS.map((typeKey) => {
      const code = `${typeCodeOf(typeKey)}-1`;
      const fixture = fixtures.find((item) => item.subtypeCode === code);
      if (fixture === undefined) throw new Error(`세부형 ${code} 의 픽스처가 표본에 없다`);
      return {
        id: `legacy-subtype-${typeCodeOf(typeKey)}`,
        input: fixture.input,
        createdAt: REGRESSION_REFERENCE_TIME.toISOString(),
        inputId: fixture.id,
      };
    });
    return { rows, referenceTime: REGRESSION_REFERENCE_TEXT };
  },
  nodeVersion: () => process.versions.node,
  checkPaths: async (all) => {
    const { fixtures, pairs } = await loadRenderInputs();
    const regression = await import("../test-support/subtype-regression.ts");
    const before = await regression.readSubtypeRegressionBase();
    const renderer = await withTypePageUxKeys(await withTypePageMeta(await plainNodeRenderer(fixtures, pairs)));
    const after = await regression.currentSubtypeRegression(renderer);
    return diffPathsOf(regression, before, after, fixtures, all);
  },
};

export const main = async (argv: string[] = [], deps: DumpDeps = {}): Promise<OpsResult> => {
  const { changedFiles, buildBase, buildLegacyRows, checkPaths, nodeVersion } = { ...defaultDeps, ...deps };
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: {
        "base-commit": { type: "string" },
        out: { type: "string" },
        "legacy-out": { type: "string" },
        check: { type: "boolean" },
        "check-all": { type: "boolean" },
      },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  const checking = values.check === true || values["check-all"] === true;
  if (values.check === true && values["check-all"] === true) {
    return { exitCode: 1, lines: ["--check 와 --check-all 은 함께 줄 수 없다.", USAGE] };
  }
  if (checking) {
    if (values["base-commit"] !== undefined || values.out !== undefined || values["legacy-out"] !== undefined) {
      return { exitCode: 1, lines: ["--check·--check-all 은 파일을 쓰는 인자와 함께 줄 수 없다.", USAGE] };
    }
    try {
      const paths = await checkPaths(values["check-all"] === true);
      if (paths.length === 0) return { exitCode: 0, lines: ["기준과 다른 경로가 없다."] };
      return { exitCode: 1, lines: ["기준과 다른 경로:", ...paths.map((path) => `  ${path}`)] };
    } catch (error) {
      return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
    }
  }

  const baseCommit = values["base-commit"];
  const out = values.out;
  if (baseCommit === undefined || out === undefined) return { exitCode: 1, lines: ["--base-commit 과 --out 이 필요하다.", USAGE] };
  if (!/^[0-9a-f]{40}$/.test(baseCommit)) return { exitCode: 1, lines: ["--base-commit 은 40자 sha 여야 한다.", USAGE] };

  const pinned = readPinnedNodeVersion(REPO_ROOT);
  const current = nodeVersion();
  if (current !== pinned) {
    return { exitCode: 1, lines: [`Node 판이 고정 판과 다르다. 지금 ${current}, 고정 ${pinned}(.nvmrc). 기준 파일을 쓰지 않는다.`] };
  }

  try {
    const changed = changedFiles(baseCommit);
    if (changed.length > 0) {
      return {
        exitCode: 1,
        lines: [`${baseCommit} 에 있던 파일을 고쳐서 기준 파일을 쓰지 않는다. 다른 파일:`, ...changed.map((file) => `  ${file}`)],
      };
    }

    const base = await buildBase(baseCommit);
    writeJson(resolve(REPO_ROOT, out), base);
    const lines = [
      `기준 파일을 썼다: ${out} (개인 ${Object.keys(base.personal).length}개, 궁합 ${Object.keys(base.compat).length}짝, 유형 페이지 ${Object.keys(base.typePages).length}개)`,
    ];

    const legacyOut = values["legacy-out"];
    if (legacyOut !== undefined) {
      const legacy = await buildLegacyRows();
      writeJson(resolve(REPO_ROOT, legacyOut), { baseCommit, referenceTime: legacy.referenceTime, rows: legacy.rows });
      lines.push(`옛 결과 덤프를 썼다: ${legacyOut} (${legacy.rows.length}행)`);
    }
    return { exitCode: 0, lines };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 과 평 node 렌더 대역 hook 을 건다. 둘 다 이 줄 뒤에 가져오는 모듈에만 걸린다.
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  register(new URL("./ops/subtype-render-hook.mjs", import.meta.url));
  return main(argv);
});
