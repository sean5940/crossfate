// @vitest-environment node
/**
 * TC-epic-20261116-i4-003(golden): 공유 그림 기준 해시 파일이 CI 인수 job 과 같은 digest 고정 Linux 이미지에서 뽑힌 환경을 적고
 * 그 이미지에서 해시가 같으며 다시 뽑으면 파일과 바이트까지 같다.
 *
 * red 여야 하는 TC 라 시험 하나에서 관측 (가)~(라)를 `expect.soft` 로 모두 단언한다(한 관측이 실패해도 나머지를 본다).
 * 머리 단언은 `beforeAll` 에서 기준 파일의 칸 꼴·견본 id·바이트 꼴만 본다. ci.yml 은 머리 단언이 견주지 않는다.
 * 이 시험은 `corepack pnpm --filter @crossfate/web test:share-image:linux` 래퍼나 CIC-0002 job 컨테이너 안에서만 모두 통과할 수 있다.
 * 래퍼 밖에서는 (나)가 「기준 환경 밖」 사유로 실패한다. 해시 견줌은 건너뛰지 않는다.
 * (라)의 다시 뽑기는 (다)에서 만든 해시를 `dumpShareImageBaseline` 에 넘겨 환경 칸과 직렬화 꼴을 본다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { REPO_ROOT } from "./support/regression-heads";
import { enableBaseRenderEnv } from "./support/regression-after";
import { currentShareImageHashes, expectedShareImageKeys } from "./support/share-image";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 900_000, hookTimeout: 900_000 });

const CI_PATH = ".github/workflows/ci.yml";
const ACCEPTANCE_JOB = "cic-0002-acceptance";

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([key, inner]) => [key, sortKeys(inner)]),
    );
  }
  return value;
}

/** 워크플로 글에서 job 하나의 블록을 낸다(YAML 을 파싱하지 않고 들여쓰기 두 칸 키로 가른다). */
function jobBlock(workflow: string, jobId: string): string {
  const lines = workflow.split("\n");
  const start = lines.findIndex((line) => line === `  ${jobId}:`);
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^ {2}[A-Za-z0-9_-]+:/.test(line));
  return [lines[start], ...(end < 0 ? rest : rest.slice(0, end))].join("\n");
}

/** 값 뒤 주석과 따옴표를 지운다. */
function cleanValue(raw: string): string {
  return raw.replace(/\s+#.*$/, "").trim().replace(/^["']|["']$/g, "");
}

/** job 블록(들여쓰기 네 칸 키)의 `container` 에서 이미지 값을 읽는다. `container: <이미지>` 한 줄과 `container:` 아래 `image:` 둘 다 받는다. 없으면 null 이다. */
function containerImageOf(block: string): string | null {
  const lines = block.split("\n");
  const at = lines.findIndex((line) => /^ {4}container:/.test(line));
  if (at < 0) return null;
  const inline = cleanValue(lines[at]!.replace(/^ {4}container:\s*/, ""));
  if (inline !== "") return inline;
  for (const line of lines.slice(at + 1)) {
    if (/^ {4}\S/.test(line)) break;
    const match = /^\s+image:\s*(.+)$/.exec(line);
    if (match !== null) return cleanValue(match[1]!);
  }
  return null;
}

/** job 블록에서 `SHARE_IMAGE_BASELINE_IMAGE` 환경 값을 읽는다. 없으면 null 이다. */
function envImageOf(block: string): string | null {
  for (const line of block.split("\n")) {
    const match = /^\s+SHARE_IMAGE_BASELINE_IMAGE:\s*(.+)$/.exec(line);
    if (match !== null) return cleanValue(match[1]!);
  }
  return null;
}

beforeAll(async () => {
  enableBaseRenderEnv();
  const { readShareImageBaseline, SHARE_IMAGE_BASELINE_PATH } = await import("@/test-support/share-image-baseline");
  const { PINNED_NODE_VERSION } = await import("@/test-support/subtype-regression");
  const baseline = readShareImageBaseline();

  // 머리: 기준 파일이 고정 이미지·판·운영체제를 적었다.
  expect(baseline.image.name, "머리: baseline.image.name 이 비어 있지 않다").not.toBe("");
  expect(baseline.image.digest, "머리: baseline.image.digest 가 sha256: 뒤 64자 16진수다").toMatch(/^sha256:[0-9a-f]{64}$/);
  expect(baseline.nodeVersion, "머리: baseline.nodeVersion 이 PINNED_NODE_VERSION 이다").toBe(PINNED_NODE_VERSION);
  expect(PINNED_NODE_VERSION, "머리: PINNED_NODE_VERSION").toBe("22.23.4");
  expect(baseline.os, "머리: baseline.os 가 비어 있지 않다").not.toBe("");
  expect(baseline.platform, "머리: baseline.platform 이 비어 있지 않다").not.toBe("");
  expect(baseline.arch, "머리: baseline.arch 가 비어 있지 않다").not.toBe("");
  expect(baseline.platform, "머리: baseline.platform 이 linux 다").toBe("linux");
  // ADR-0053 2.4 의 linux/arm64 manifest. 러너를 바꾸면 ADR 과 함께 고친다.
  expect(baseline.arch, "머리: baseline.arch 가 arm64 다").toBe("arm64");

  // 머리: 해시 칸이 F 의 결과 공유 그림과 궁합 공유 그림 견본을 모두 담고 값이 64자 소문자 16진수다.
  const keys = await expectedShareImageKeys();
  const expectedKeys = [...keys.personal, ...keys.compat];
  expect(keys.personal.length, "머리: F 의 결과 공유 그림 견본 수가 0 이 아니다").toBeGreaterThan(0);
  expect(keys.compat.length, "머리: 궁합 공유 그림 견본 수가 0 이 아니다").toBeGreaterThan(0);
  expect(expectedKeys.filter((key) => baseline.hashes[key] === undefined), "머리: baseline.hashes 에 없는 견본 id").toEqual([]);
  expect(Object.entries(baseline.hashes).filter(([, value]) => !/^[0-9a-f]{64}$/.test(value)).map(([key]) => key), "머리: 값이 64자 소문자 16진수가 아닌 견본 id").toEqual([]);

  // 머리: 파일 바이트가 키 정렬·2칸 들여쓰기·끝 개행 꼴이다.
  const raw = readFileSync(resolve(REPO_ROOT, SHARE_IMAGE_BASELINE_PATH), "utf8");
  expect(raw, "머리: 기준 파일 바이트가 키 정렬·2칸 들여쓰기·끝 개행 꼴이다").toBe(`${JSON.stringify(sortKeys(JSON.parse(raw)), null, 2)}\n`);
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("공유 그림 기준 해시 파일", () => {
  it("TC-epic-20261116-i4-003 기준 파일이 CI 인수 job 과 같은 digest 고정 Linux 이미지에서 뽑힌 환경을 적고 그 이미지에서 해시가 같으며 다시 뽑으면 파일과 바이트까지 같다", async () => {
    const { readShareImageBaseline, currentShareImageEnv, shareImageEnvMatches, dumpShareImageBaseline, SHARE_IMAGE_BASELINE_PATH } = await import("@/test-support/share-image-baseline");
    const baseline = readShareImageBaseline();
    const expectedImage = `${baseline.image.name}@${baseline.image.digest}`;
    const fileDetail = `기준 파일: image=${expectedImage}, os=${baseline.os}, platform=${baseline.platform}, arch=${baseline.arch}, node=${baseline.nodeVersion}`;

    // (가) ci.yml 의 job cic-0002-acceptance 블록에서 container image 와 job env SHARE_IMAGE_BASELINE_IMAGE 를 읽는다.
    const block = jobBlock(readFileSync(resolve(REPO_ROOT, CI_PATH), "utf8"), ACCEPTANCE_JOB);
    expect.soft(block, `(가) ${CI_PATH} 에 job ${ACCEPTANCE_JOB} 블록이 있다`).not.toBe("");
    expect.soft(containerImageOf(block), `(가) job ${ACCEPTANCE_JOB} 의 container image 가 기준 파일 이미지와 같다. ${fileDetail}`).toBe(expectedImage);
    expect.soft(envImageOf(block), `(가) job ${ACCEPTANCE_JOB} 의 env SHARE_IMAGE_BASELINE_IMAGE 가 기준 파일 이미지와 같다. ${fileDetail}`).toBe(expectedImage);

    // (나) 실행기 환경이 기준 파일 환경과 같다. 아니면 해시를 건너뛰지 않고 환경 밖 사유로 실패한다.
    const env = currentShareImageEnv();
    expect.soft(env.image, `(나) 실행기 env.image 가 기준 파일 이미지와 같다. ${fileDetail}`).toBe(expectedImage);
    expect.soft(
      shareImageEnvMatches(baseline, env),
      `(나) 기준 환경 밖: 실행기 image=${env.image}, platform=${env.platform}, node=${env.nodeVersion}. test:share-image:linux 래퍼나 CIC-0002 컨테이너에서 돌릴 것. ${fileDetail}`,
    ).toBe(true);

    // (다) 결과·궁합 공유 그림 응답 바이트 sha256 을 지금 판에서 만들어 기준 해시와 견준다.
    const keys = await expectedShareImageKeys();
    const { hashes, errors } = await currentShareImageHashes();
    const mismatched = [...keys.personal, ...keys.compat].filter((key) => hashes[key] !== baseline.hashes[key]);
    console.info(`TC-003 공유 그림 해시 견줌: 결과 ${keys.personal.length}칸·궁합 ${keys.compat.length}칸, 다른 칸 ${mismatched.length}개, 못 그린 칸 ${errors.length}개. ${fileDetail}, 실행기 image=${env.image}, platform=${env.platform}, arch=${env.arch}, node=${env.nodeVersion}`);
    expect.soft(errors, "(다) 공유 그림을 못 그린 견본").toEqual([]);
    expect.soft(mismatched, `(다) 해시가 기준 파일과 다른 견본 id. 실행기 image=${env.image}, platform=${env.platform}, arch=${env.arch}, node=${env.nodeVersion}. ${fileDetail}`).toEqual([]);

    // (라) dumpShareImageBaseline 이 낸 직렬화 문자열이 기준 파일 바이트와 같다.
    let dumped: string | null = null;
    let dumpError: string | null = null;
    try {
      dumped = await dumpShareImageBaseline({ hashes: async () => hashes });
    } catch (error) {
      dumpError = error instanceof Error ? error.message : String(error);
    }
    expect.soft(dumpError, `(라) dumpShareImageBaseline 이 던졌다. ${fileDetail}`).toBeNull();
    if (dumped !== null) {
      const fileBytes = readFileSync(resolve(REPO_ROOT, SHARE_IMAGE_BASELINE_PATH));
      expect.soft(Buffer.compare(Buffer.from(dumped, "utf8"), fileBytes), `(라) 다시 뽑은 문자열과 기준 파일 바이트가 같다(0). ${fileDetail}`).toBe(0);
    }
  });
});
