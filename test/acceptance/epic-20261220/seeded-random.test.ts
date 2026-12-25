// @vitest-environment node
/**
 * 시드 난수 생성기 0곳 인수 시험(TC-011).
 *
 * - 운영 소스: `apps/web` 전체에서 이름을 찾는다. 그림·소리 만드는 스크립트(`apps/web/scripts`)·단위 시험·시험 지원은 대상 밖이다.
 * - 번들: 시험용 운영 빌드(`support/web.ts`)의 `.next/static`(클라이언트 청크)과 `.next/server`(발급 경로 포함)를 읽는다.
 *   `.open-next` 는 Workers 배포 때만 만들어 `.next/server` 로 대신한다(impl 문서 판정 요약).
 * - 이름은 번들 전체에서 찾는다. 상수는 테스트 계획대로 뽑기 화면이 받는 청크(늦게 받는 장면 청크 포함)와 발급 경로에서 찾는다.
 *   빌드 전체에서 상수를 찾던 때는 뽑기와 상관없는 이름 카드 그림의 무늬(`lib/korean-name/card/paint.ts`, 0d927bd5)가 걸렸다.
 *   같은 카드를 늘 같은 그림으로 그리려고 씨앗을 쓰는 코드이고 약속(AC-epic-20261220-004)의 범위 밖이다.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { THREE_MARKERS } from "../three-js-bucket/web-server";
import { filesUnder } from "./support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SEEDED_NAMES = ["createSeededRandom", "mulberry32", "xorshift"] as const;
/** mulberry32 상수 0x6D2B79F5 의 16진·10진 표기다. */
const SEEDED_CONSTANT = /0x6d2b79f5|1831565813/i;

let web: MeasuredWeb;

beforeAll(async () => {
  web = await startMeasuredWeb();
});

afterAll(async () => {
  await web?.stop();
});

function sourceHits(): string[] {
  try {
    const out = execFileSync(
      "git",
      [
        "grep",
        "-n",
        "-E",
        SEEDED_NAMES.join("|"),
        "--",
        "apps/web",
        ":(exclude)apps/web/scripts/**",
        ":(exclude)apps/web/test-support/**",
        ":(exclude)**/__tests__/**",
        ":(exclude)**/*.test.*",
        ":(exclude)apps/web/node_modules/**",
      ],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    return out.split("\n").filter((line) => line.length > 0);
  } catch (error) {
    // 찾은 줄이 없으면 git grep 이 1 로 끝난다.
    if ((error as { status?: number }).status === 1) return [];
    return [`git grep 실패: ${String(error)}`];
  }
}

function nameHits(files: readonly string[]): string[] {
  return files.flatMap((file) => {
    const text = readFileSync(file, "utf8");
    return SEEDED_NAMES.filter((name) => text.includes(name)).map((name) => `${file}: ${name}`);
  });
}

const isThree = (text: string) => THREE_MARKERS.some((marker) => text.includes(marker));

function constantHits(files: readonly string[]): string[] {
  return files.filter((file) => {
    const text = readFileSync(file, "utf8");
    // three 의 MathUtils.seededRandom 이 같은 상수를 쓴다. three 청크에서는 상수를 세지 않는다.
    return !isThree(text) && SEEDED_CONSTANT.test(text);
  });
}

/** `entries` 가 이름을 적은 청크를 끝까지 따라가 모은다. 늦게 받는 청크도 부르는 쪽 청크에 이름이 적혀 있다. */
function chunksFrom(entries: readonly string[], chunks: readonly string[]): string[] {
  const reached = new Set<string>();
  const queue = [...entries];
  for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
    const text = readFileSync(file, "utf8");
    for (const chunk of chunks) {
      if (reached.has(chunk) || !text.includes(basename(chunk))) continue;
      reached.add(chunk);
      queue.push(chunk);
    }
  }
  return [...reached];
}

describe("epic-20261220 시드 난수 생성기", () => {
  it("TC-epic-20261220-011 발급 코드와 뽑기 화면 번들에 시드 난수 생성기를 부르는 곳이 0곳이다", () => {
    expect(sourceHits()).toEqual([]);

    const build = join(web.webRoot, ".next");
    const clientChunks = filesUnder(join(build, "static"), ".js");
    const serverFiles = filesUnder(join(build, "server"), ".js");
    expect(clientChunks.length).toBeGreaterThanOrEqual(1);
    expect(nameHits([...clientChunks, ...serverFiles])).toEqual([]);

    // 뽑기 화면·결과·공유 화면이 받는 청크다. 모든 화면이 함께 받는 바탕 청크는 build-manifest 에 있다.
    const drawPages = serverFiles.filter((file) => file.includes(join("[locale]", "santong")));
    const manifests = drawPages.filter((file) => file.endsWith("page_client-reference-manifest.js"));
    expect(manifests.length).toBeGreaterThanOrEqual(1);
    const drawChunks = chunksFrom([...manifests, join(build, "build-manifest.json")], clientChunks);
    // 늦게 받는 장면 청크까지 닿아야 아래 단언이 헛돌지 않는다.
    expect(drawChunks.filter((file) => isThree(readFileSync(file, "utf8"))).length).toBeGreaterThanOrEqual(1);
    expect(constantHits(drawChunks)).toEqual([]);

    // 발급 경로와 뽑기 화면을 그리는 서버 코드다.
    const drawRoute = serverFiles.filter((file) => file.includes(join("api", "omikuji", "draws")));
    expect(drawRoute.length).toBeGreaterThanOrEqual(1);
    const serverEntries = [...drawRoute, ...drawPages];
    const serverChunks = chunksFrom(serverEntries, filesUnder(join(build, "server", "chunks"), ".js"));
    expect(serverChunks.length).toBeGreaterThanOrEqual(1);
    expect(constantHits([...serverEntries, ...serverChunks])).toEqual([]);
  });
});
