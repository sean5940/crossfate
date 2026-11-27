// @vitest-environment node
/**
 * 공유 그림 기준 파일 뽑기 CLI 의 인자 검사·종료 코드·docker 인자를 본다(TASK-0a V4).
 * docker 는 부르지 않고 `runDocker` 대역을 넣는다. 고정 이미지 안에서 기준 파일을 실제로 뽑는 일은 CLI 를 직접 돌려 확인한다.
 */

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { dumpShareImageBaseline } from "../../../test-support/share-image-baseline";
import { SHARE_IMAGE_ACCEPTANCE_TEST, dockerRunArgs, main } from "../../dump-share-image-baseline";

const dir = mkdtempSync(join(tmpdir(), "dump-share-image-baseline-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const IMAGE = `node:22.23.4-bookworm@sha256:${"a".repeat(64)}`;

/** docker 를 부르면 안 되는 시험에 넣는 대역이다. */
const neverDocker = () => {
  throw new Error("docker 를 부르면 안 된다");
};

describe("dump-share-image-baseline 인자", () => {
  it("--image 가 없고 기준 파일도 없으면 종료 1", async () => {
    const runDocker = vi.fn(() => 0);

    const result = await main([], { baselineImage: () => null, runDocker });

    expect(result.exitCode).toBe(1);
    expect(result.lines.join("\n")).toContain("--image");
    expect(runDocker).not.toHaveBeenCalled();
  });

  it("이미지@digest 꼴이 아니면 종료 1", async () => {
    const runDocker = vi.fn(() => 0);

    const result = await main(["--image", "node:22.23.4-bookworm"], { baselineImage: () => null, runDocker });

    expect(result.exitCode).toBe(1);
    expect(runDocker).not.toHaveBeenCalled();
  });

  it("모르는 인자를 주면 종료 1", async () => {
    const result = await main(["--image", IMAGE, "--force"], { runDocker: neverDocker });

    expect(result.exitCode).toBe(1);
  });

  it("--in-container 에 다른 인자를 더하면 종료 1", async () => {
    const dump = vi.fn(async () => "");

    const result = await main(["--in-container", "--test"], { dump });

    expect(result.exitCode).toBe(1);
    expect(dump).not.toHaveBeenCalled();
  });
});

describe("dump-share-image-baseline --in-container", () => {
  it("컨테이너 밖에서 --in-container 는 종료 1", async () => {
    const result = await main(["--in-container"], {
      containerOutDir: join(dir, "outside-out"),
      dump: () => dumpShareImageBaseline({ env: {}, inContainer: () => false }),
    });

    expect(result.exitCode).toBe(1);
    expect(existsSync(join(dir, "outside-out", "share-image-baseline.json"))).toBe(false);
  });

  it("뽑은 글을 출력 폴더의 share-image-baseline.json 에 쓴다", async () => {
    const out = join(dir, "inside-out");

    const result = await main(["--in-container"], { containerOutDir: out, dump: async () => '{"hashes":{}}\n' });

    expect(result.exitCode).toBe(0);
    expect(readFileSync(join(out, "share-image-baseline.json"), "utf8")).toBe('{"hashes":{}}\n');
  });
});

describe("dump-share-image-baseline 호스트 길", () => {
  /** 컨테이너가 결과 파일을 `-v <출력 폴더>:/out` 의 호스트 폴더에 만든 것처럼 대신 쓴다. */
  function fakeDocker(content: string | null) {
    return vi.fn((args: readonly string[]) => {
      const mount = args.find((arg) => arg.endsWith(":/out"));
      if (content !== null && mount !== undefined) writeFileSync(join(mount.slice(0, -":/out".length), "share-image-baseline.json"), content);
      return 0;
    });
  }

  it("docker 가 끝나면 결과 파일을 기준 파일 경로로 옮기고 종료 0 이다", async () => {
    const baselinePath = join(dir, "moved.json");
    const runDocker = fakeDocker('{"image":"x"}\n');

    const result = await main(["--image", IMAGE], { baselineImage: () => null, baselinePath, runDocker });

    expect(result.exitCode).toBe(0);
    expect(readFileSync(baselinePath, "utf8")).toBe('{"image":"x"}\n');
  });

  it("--image 와 --platform 을 빼면 기준 파일의 이미지와 기본 플랫폼 linux/arm64 로 docker 를 돈다", async () => {
    const runDocker = fakeDocker("{}\n");

    await main([], { baselineImage: () => IMAGE, baselinePath: join(dir, "default.json"), runDocker });

    const args = runDocker.mock.calls[0]![0];
    expect(args.slice(args.indexOf("--platform"), args.indexOf("--platform") + 2)).toEqual(["--platform", "linux/arm64"]);
    expect(args).toContain(IMAGE);
  });

  it("docker 종료 코드가 0 이 아니면 종료 1 이고 기준 파일을 쓰지 않는다", async () => {
    const baselinePath = join(dir, "failed-docker.json");

    const result = await main(["--image", IMAGE], { baselinePath, runDocker: () => 3 });

    expect(result.exitCode).toBe(1);
    expect(existsSync(baselinePath)).toBe(false);
  });

  it("컨테이너가 결과 파일을 만들지 않으면 종료 1 이고 기준 파일을 쓰지 않는다", async () => {
    const baselinePath = join(dir, "no-output.json");

    const result = await main(["--image", IMAGE], { baselinePath, runDocker: fakeDocker(null) });

    expect(result.exitCode).toBe(1);
    expect(existsSync(baselinePath)).toBe(false);
  });

  it("--test 는 출력 폴더를 마운트하지 않고 인수 시험 파일 하나만 도는 docker 명령을 부른다", async () => {
    const runDocker = vi.fn((_args: readonly string[]) => 0);

    const result = await main(["--test", "--image", IMAGE], { runDocker });

    const args = runDocker.mock.calls[0]![0];
    expect(result.exitCode).toBe(0);
    expect(args.some((arg) => arg.endsWith(":/out"))).toBe(false);
    expect(args.at(-1)).toContain(`corepack pnpm test ${SHARE_IMAGE_ACCEPTANCE_TEST}`);
  });
});

describe("dockerRunArgs", () => {
  const options = { image: IMAGE, platform: "linux/arm64", repoRoot: "/repo", outDir: "/tmp/out", mode: "dump" } as const;

  it("dockerRunArgs 가 --rm·--platform·읽기 전용 마운트·SHARE_IMAGE_BASELINE_IMAGE 를 담는다", () => {
    const args = dockerRunArgs(options);

    expect(args.slice(0, 4)).toEqual(["run", "--rm", "--platform", "linux/arm64"]);
    expect(args).toContain(`SHARE_IMAGE_BASELINE_IMAGE=${IMAGE}`);
    expect(args).toContain("/repo:/src:ro");
    expect(args).toContain("/tmp/out:/out");
    expect(args[args.indexOf(IMAGE) + 1]).toBe("bash");
  });

  it("컨테이너 안에서 저장소를 /work 로 복사하며 호스트 설치물·git·다른 worktree·생년월일 자료·비밀 파일을 뺀다", () => {
    const script = dockerRunArgs(options).at(-1)!;

    for (const excluded of ["node_modules", ".git", ".worktrees", ".next", "apps/web/.data", "apps/web/.dev.vars", ".pnpm-store"]) {
      expect(script, excluded).toContain(`--exclude='${excluded}'`);
    }
    expect(script.indexOf("-C /work")).toBeLessThan(script.indexOf("corepack pnpm install --frozen-lockfile"));
    expect(script).toContain("node apps/web/scripts/dump-share-image-baseline.ts --in-container");
  });

  it("--test 의 시험 경로 상수가 test/acceptance/epic-20261116-i4/share-image-baseline.test.ts 다", () => {
    expect(SHARE_IMAGE_ACCEPTANCE_TEST).toBe("test/acceptance/epic-20261116-i4/share-image-baseline.test.ts");
  });
});
