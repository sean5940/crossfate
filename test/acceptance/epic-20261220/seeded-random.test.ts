// @vitest-environment node
/**
 * 시드 난수 생성기 0곳 인수 시험(TC-011).
 *
 * - 운영 소스: `apps/web` 전체에서 찾는다. 그림·소리 만드는 스크립트(`apps/web/scripts`)·단위 시험·시험 지원은 대상 밖이다.
 * - 번들: 시험용 운영 빌드(`support/web.ts`)의 `.next/static`(클라이언트 청크)과 `.next/server`(발급 경로 포함)를 읽는다.
 *   `.open-next` 는 Workers 배포 때만 만들어 `.next/server` 로 대신한다(impl 문서 판정 요약).
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { THREE_MARKERS } from "../three-js-bucket/web-server";
import { filesUnder } from "./support/kit";
import { startMeasuredWeb, type MeasuredWeb } from "./support/web";

vi.setConfig({ testTimeout: 600_000, hookTimeout: 2_400_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const SEEDED_NAMES = ["createSeededRandom", "mulberry32", "xorshift"] as const;
/** mulberry32 상수 0x6D2B79F5 의 16진·10진 표기다. */
const SEEDED_CONSTANT = /0x6d2b79f5|1831565813/gi;
/**
 * 이름 카드의 무늬를 고르는 `dice`(apps/web/lib/korean-name/card/paint.ts)에만 있는 상수 2654435761 의 두 표기다.
 * 같은 이름이면 같은 무늬를 그리려고 씨앗을 쓰고 뽑기와는 닿지 않는다. 그래서 이 상수와 짝이 맞는 수만큼은 세지 않는다.
 */
const NAME_CARD_DICE = /0x9e3779b1|2654435761/gi;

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

const count = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0;

function bundleHits(files: readonly string[]): string[] {
  return files.flatMap((file) => {
    const text = readFileSync(file, "utf8");
    const names = SEEDED_NAMES.filter((name) => text.includes(name));
    // three 의 MathUtils.seededRandom 이 같은 상수를 쓴다. three 청크에서는 상수를 세지 않고 이름만 본다.
    const isThree = THREE_MARKERS.some((marker) => text.includes(marker));
    const constantHit = !isThree && count(text, SEEDED_CONSTANT) > count(text, NAME_CARD_DICE);
    return [...names, ...(constantHit ? ["0x6D2B79F5"] : [])].map((hit) => `${file}: ${hit}`);
  });
}

describe("epic-20261220 시드 난수 생성기", () => {
  it("TC-epic-20261220-011 발급 코드와 뽑기 화면 번들에 시드 난수 생성기를 부르는 곳이 0곳이다", () => {
    expect(sourceHits()).toEqual([]);

    // 계획 관측은 세 곳 모두 0곳뿐이다. 장면 청크(Rapier)가 빌드에 들어오는 것은 상자 장면 task 몫이라 여기서 전제로 두지 않는다.
    // 장면이 들어온 뒤에도 같은 검사가 그 청크까지 훑는다.
    const clientChunks = filesUnder(join(web.webRoot, ".next", "static"), ".js");
    expect(clientChunks.length).toBeGreaterThanOrEqual(1);
    expect(bundleHits(clientChunks)).toEqual([]);

    const serverFiles = filesUnder(join(web.webRoot, ".next", "server"), ".js");
    const drawRoute = serverFiles.filter((file) => file.includes(join("api", "omikuji", "draws")));
    expect(drawRoute.length).toBeGreaterThanOrEqual(1);
    expect(bundleHits(serverFiles)).toEqual([]);
  });
});
