/**
 * 공유 그림 응답 바이트의 sha256 기준 파일(`share-image-baseline.json`)을 고정 Docker 이미지 안에서 뽑는다(ADR-0053 2.4).
 * 해시는 글꼴·렌더러 판·CPU 아키텍처가 같을 때만 같아서 컨테이너 밖에서는 기준 파일을 쓰지 않고 종료 코드 1 이다.
 *
 * 사용법:
 *   node apps/web/scripts/dump-share-image-baseline.ts [--image <이름@sha256:digest>] [--platform <linux/arm64>]
 *   node apps/web/scripts/dump-share-image-baseline.ts --test [--image <이름@sha256:digest>] [--platform <linux/arm64>]
 *   node apps/web/scripts/dump-share-image-baseline.ts --in-container
 * 첫째 줄은 호스트 길이다. `docker run --rm` 으로 이미지 안에서 저장소를 복사해 설치한 뒤 `--in-container` 를 돌려 결과 파일을 꺼내 기준 파일로 옮긴다.
 * `--image` 를 빼면 기준 파일의 `image` 를 쓰고 기준 파일도 없는 첫 뽑기는 `--image` 가 꼭 있어야 한다.
 * 둘째 줄(`--test`)은 같은 이미지에서 공유 그림 인수 시험 파일 하나만 돌린다.
 * 셋째 줄(`--in-container`)은 컨테이너 안에서 호스트 길이 부른다. 사람이 직접 부르지 않는다.
 *
 * 저장소는 컨테이너에 읽기 전용(`/src`)으로 마운트하고 `/work` 로 복사한 뒤 설치한다.
 * 마운트 위에서 바로 pnpm 을 설치하면 Docker Desktop 의 파일 공유 제약으로 EPERM 이 난다.
 * 호스트 `node_modules` 는 호스트 바이너리라 복사에서 뺀다. 설치할 때 꾸러미를 받아서 컨테이너는 바깥 네트워크가 필요하다. 그림을 그릴 때는 바깥에서 받지 않는다.
 */

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import { SHARE_IMAGE_BASELINE_PATH, dumpShareImageBaseline, readShareImageBaseline } from "../test-support/share-image-baseline.ts";

const USAGE =
  "사용법: node apps/web/scripts/dump-share-image-baseline.ts [--image <이름@sha256:digest>] [--platform <linux/arm64>] | --test [--image …] [--platform …] | --in-container";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

/** 호스트 길이 `docker run --platform` 에 주는 기본 값이다. 이 값을 바꾸면 기준 파일을 다시 뽑는다. */
export const DEFAULT_PLATFORM = "linux/arm64";

/** `--test` 가 같은 이미지에서 돌리는 공유 그림 인수 시험 파일이다. 인수 시험을 쓰는 QA 가 이 경로에 만든다. */
export const SHARE_IMAGE_ACCEPTANCE_TEST = "test/acceptance/epic-20261116-i4/share-image-baseline.test.ts";

/** 컨테이너 안에서 결과 파일을 쓰는 마운트 경로와 파일 이름이다. */
const CONTAINER_OUT_DIR = "/out";
const OUT_FILE = "share-image-baseline.json";

const IMAGE_PATTERN = /^.+@sha256:[0-9a-f]{64}$/;

/** 저장소를 `/work` 로 복사할 때 뺄 경로다. 호스트 설치물·git·다른 worktree·빌드물·생년월일이 든 `.data`·비밀이 든 `.dev.vars` 를 싣지 않는다. */
const COPY_EXCLUDES = ["node_modules", ".git", ".worktrees", ".next", "apps/web/.data", "apps/web/.dev.vars", ".pnpm-store"] as const;

export interface DockerRunOptions {
  /** 고정 이미지 `이름@sha256:digest` 다. */
  image: string;
  platform: string;
  /** 저장소 뿌리의 호스트 절대 경로다. 컨테이너에 읽기 전용으로 마운트한다. */
  repoRoot: string;
  /** 결과 파일을 꺼낼 호스트 폴더의 절대 경로다. 꺼낼 결과가 없는 `test` 는 null 이고 마운트하지 않는다. */
  outDir: string | null;
  /** `dump` 는 컨테이너 안에서 기준 파일 내용을 뽑고 `test` 는 공유 그림 인수 시험을 돌린다. */
  mode: "dump" | "test";
}

/** `docker run` 에 줄 인자 목록이다(`docker` 자신은 뺀다). */
export function dockerRunArgs(options: DockerRunOptions): string[] {
  const { image, platform, repoRoot, outDir, mode } = options;
  const command =
    mode === "dump"
      ? "node apps/web/scripts/dump-share-image-baseline.ts --in-container"
      : `corepack pnpm test ${SHARE_IMAGE_ACCEPTANCE_TEST}`;
  const script = [
    "set -euo pipefail",
    "mkdir /work",
    "cd /src",
    `tar -cf - ${COPY_EXCLUDES.map((path) => `--exclude='${path}'`).join(" ")} . | tar -xf - -C /work`,
    "cd /work",
    "corepack enable",
    "corepack pnpm install --frozen-lockfile --prefer-offline",
    command,
  ].join("\n");
  return [
    "run",
    "--rm",
    "--platform",
    platform,
    "-e",
    `SHARE_IMAGE_BASELINE_IMAGE=${image}`,
    "-e",
    "COREPACK_ENABLE_DOWNLOAD_PROMPT=0",
    "-v",
    `${repoRoot}:/src:ro`,
    ...(outDir === null ? [] : ["-v", `${outDir}:${CONTAINER_OUT_DIR}`]),
    "-w",
    "/",
    image,
    "bash",
    "-c",
    script,
  ];
}

export interface ShareImageCliDeps {
  /** `docker` 에 인자를 주고 종료 코드를 돌려받는다. 기본은 `docker` 를 자식으로 돌린다. */
  runDocker?: (args: readonly string[]) => number;
  /** 기준 파일의 `image`(`이름@digest`)다. 기준 파일이 없으면 null 이다. */
  baselineImage?: () => string | null;
  /** 호스트 길이 결과를 옮겨 쓸 기준 파일 경로다. */
  baselinePath?: string;
  /** `--in-container` 가 쓸 기준 파일 내용을 만든다. 기본은 `dumpShareImageBaseline`. */
  dump?: () => Promise<string>;
  /** `--in-container` 가 결과 파일을 쓰는 폴더다. 기본은 `/out` 이다. */
  containerOutDir?: string;
}

const defaultDeps: Required<ShareImageCliDeps> = {
  runDocker: (args) => spawnSync("docker", [...args], { stdio: "inherit" }).status ?? 1,
  baselineImage: () => {
    if (!existsSync(resolve(REPO_ROOT, SHARE_IMAGE_BASELINE_PATH))) return null;
    const { image } = readShareImageBaseline();
    return `${image.name}@${image.digest}`;
  },
  baselinePath: resolve(REPO_ROOT, SHARE_IMAGE_BASELINE_PATH),
  dump: () => dumpShareImageBaseline(),
  containerOutDir: CONTAINER_OUT_DIR,
};

export const main = async (argv: string[] = [], deps: ShareImageCliDeps = {}): Promise<OpsResult> => {
  const { runDocker, baselineImage, baselinePath, dump, containerOutDir } = { ...defaultDeps, ...deps };
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: {
        image: { type: "string" },
        platform: { type: "string" },
        "in-container": { type: "boolean" },
        test: { type: "boolean" },
      },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }

  if (values["in-container"] === true) {
    if (values.test === true || values.image !== undefined || values.platform !== undefined) {
      return { exitCode: 1, lines: ["--in-container 는 다른 인자와 함께 줄 수 없다.", USAGE] };
    }
    try {
      const text = await dump();
      mkdirSync(containerOutDir, { recursive: true });
      writeFileSync(join(containerOutDir, OUT_FILE), text);
      return { exitCode: 0, lines: [`결과 파일을 썼다: ${join(containerOutDir, OUT_FILE)}`] };
    } catch (error) {
      return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
    }
  }

  const image = values.image ?? baselineImage();
  if (image === null) return { exitCode: 1, lines: ["--image 가 없고 기준 파일도 없다. 첫 뽑기는 --image 가 필요하다.", USAGE] };
  if (!IMAGE_PATTERN.test(image)) return { exitCode: 1, lines: [`이미지가 이름@sha256:<64자 16진수> 꼴이 아니다: ${image}`, USAGE] };
  const platform = values.platform ?? DEFAULT_PLATFORM;

  if (values.test === true) {
    const code = runDocker(dockerRunArgs({ image, platform, repoRoot: REPO_ROOT, outDir: null, mode: "test" }));
    return { exitCode: code === 0 ? 0 : 1, lines: [`공유 그림 인수 시험 종료 코드: ${code}`] };
  }

  const outDir = realpathSync(mkdtempSync(join(tmpdir(), "share-image-baseline-")));
  try {
    const code = runDocker(dockerRunArgs({ image, platform, repoRoot: REPO_ROOT, outDir, mode: "dump" }));
    if (code !== 0) return { exitCode: 1, lines: [`docker 가 종료 코드 ${code} 로 끝나 기준 파일을 쓰지 않는다.`] };
    const produced = join(outDir, OUT_FILE);
    if (!existsSync(produced)) return { exitCode: 1, lines: [`컨테이너가 ${OUT_FILE} 을 만들지 않아 기준 파일을 쓰지 않는다.`] };
    copyFileSync(produced, baselinePath);
    return { exitCode: 0, lines: [`기준 파일을 썼다: ${baselinePath} (이미지 ${image}, 플랫폼 ${platform})`] };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
};

// 직접 실행할 때만 별칭 해석 hook 과 평 node 렌더 대역 hook 을 건다. 컨테이너 안 `--in-container` 가 렌더러를 읽을 때 쓴다.
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  register(new URL("./ops/subtype-render-hook.mjs", import.meta.url));
  return main(argv);
});
