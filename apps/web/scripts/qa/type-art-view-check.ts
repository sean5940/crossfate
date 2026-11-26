/**
 * 유형 그림 화면 실측 스크립트(TASK-2 V5, ADR-0051 2.2).
 * Playwright(Chromium)로 결과 화면·궁합 화면·유형 해설 페이지를 열어 다섯 가지를 잰다.
 *   (가) 결과 화면을 375x667·1280x800 에서 처음 열었을 때 `scrollY` 가 0 이고 `type_image`·`type_name` 상자가 화면 안인가.
 *   (나) 세 화면을 폭 375·1280 에서 열었을 때 `scrollWidth` 가 `innerWidth` 를 넘지 않는가.
 *   (다) `/types/` 요청을 멈춰 둔 채 잰 유형 이름 상자와, 요청을 풀어 그림이 뜬 뒤 잰 상자가 같은가. 그림 상자는 `width`·`height` 속성과 같은가.
 *   (라) 세 화면 그림의 `src` 를 그 서버에 요청하면 200 이고 `Content-Type` 이 `image/webp` 인가.
 *   (마) 그림의 계산 스타일(`background-color`·`box-shadow`)이 lilac 바탕과 lilac 4px 띠인가.
 * 하나라도 어긋나면 종료 코드 1, 점검을 시작하지 못하면(인자·시드·브라우저) 2 다. 화면·크기마다 한 줄을 낸다.
 * CI 에서 돌리지 않는다(브라우저 설치 단계를 두지 않는다).
 *
 * 실행 방법(저장소 루트에서):
 *   1. 개발 서버를 띄운다: `cd apps/web && corepack pnpm dev` (기본 http://localhost:3000)
 *   2. 시드를 뽑는다: `node apps/web/scripts/qa/seed-fixtures.ts > seed.json`
 *      (개발 서버가 읽는 `apps/web/.data/store.json` 에 합성 결과·궁합이 들어간다. 생년월일이 든 `.data/` 는 커밋하지 않는다.)
 *   3. 실측한다: `node apps/web/scripts/qa/type-art-view-check.ts --seed seed.json --base http://localhost:3000`
 *   Chromium 이 없으면 `corepack pnpm exec playwright install chromium` 을 먼저 돌린다.
 *   유형 해설 페이지 주소는 시드가 아니라 결과 화면의 유형 풀이 링크(`ux.epic_20261104.03.type_link`)의 `href` 에서 읽는다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다. `playwright` 는 개발 의존성이라 이름을 변수에 담아 동적으로 불러온다.
 * 판정 규칙은 `type-art-view-rules.ts`, 브라우저 도구는 `type-art-view-browser.ts`, 한 화면 측정은 `type-art-view-screen.ts` 에 있다.
 */

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

import { TYPE_ART_UX_KEYS } from "../../components/type-art-ux-key.ts";
import { TYPE_INTRO_UX_KEYS } from "../../server/type-pages/ux-key.ts";
import { fillPathPlaceholders, parseSeedOutput } from "./contrast-audit.ts";
import type { ModuleLoader } from "./contrast-audit.ts";
import { FIRST_VIEW_SIZES, checkFirstView, firstViewPassed } from "./first-view-check.ts";
import { defaultLoader, launchChromium } from "./type-art-view-browser.ts";
import type { FetchImpl, PwBrowser } from "./type-art-view-browser.ts";
import { measureScreen, readTypePagePath } from "./type-art-view-screen.ts";
import type { ScreenResult, ViewScreen } from "./type-art-view-screen.ts";

export type { FetchImpl } from "./type-art-view-browser.ts";

/** 결과 화면 그림·유형 이름 Key 다(`ResultBody.tsx` 의 `resultUxKey("01", ...)` 값). */
const RESULT_ART_KEY = "ux.result_expectation_gap.01.type_image";
const RESULT_NAME_KEY = "ux.result_expectation_gap.01.type_name";

const DEFAULT_BASE = "http://localhost:3000";

type FirstViewBrowser = NonNullable<Parameters<typeof checkFirstView>[0]["browser"]>;

export interface TypeArtViewMainResult {
  exitCode: 0 | 1 | 2;
  stdout: string[];
  stderr: string[];
}

const USAGE = "사용법: node apps/web/scripts/qa/type-art-view-check.ts --seed <시드 출력 JSON 경로> [--base http://localhost:3000]";

export async function main(
  argv: readonly string[],
  deps: { loadModule?: ModuleLoader; readFile?: (path: string) => string; fetch?: FetchImpl } = {},
): Promise<TypeArtViewMainResult> {
  let values: { seed?: string; base?: string };
  try {
    values = parseArgs({ args: [...argv], options: { seed: { type: "string" }, base: { type: "string" } }, strict: true }).values;
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (values.seed === undefined) return { exitCode: 2, stdout: [], stderr: ["--seed 가 필요하다.", USAGE] };

  let browser: PwBrowser | undefined;
  try {
    const ids = parseSeedOutput((deps.readFile ?? ((path) => readFileSync(path, "utf8")))(values.seed));
    const baseUrl = values.base ?? DEFAULT_BASE;
    const resultPath = fillPathPlaceholders("/result/{p1ResultId}", ids);
    const matchPath = fillPathPlaceholders("/match/{matchId}", ids);
    const fetchImpl: FetchImpl = deps.fetch ?? ((url) => fetch(url));
    browser = await launchChromium(deps.loadModule ?? defaultLoader);

    const stdout: string[] = [];
    let failed = 0;
    const record = (result: ScreenResult) => {
      if (!result.passed) failed += 1;
      stdout.push(result.line);
    };

    // (가) 결과 화면 첫 화면
    for (const size of FIRST_VIEW_SIZES) {
      const result = await checkFirstView({
        baseUrl,
        path: resultPath,
        keys: [RESULT_ART_KEY, RESULT_NAME_KEY],
        size,
        browser: browser as unknown as FirstViewBrowser,
      });
      const keys = Object.entries(result.inViewport).map(([key, inside]) => `${key}=${inside}`);
      const opened = result.httpError === undefined ? "" : ` ${result.httpError}`;
      const passed = firstViewPassed(result);
      record({ line: `result-first-view ${size.width}x${size.height} scrollY=${result.scrollY} ${keys.join(" ")}${opened} ${passed ? "통과" : "실패"}`, passed });
    }

    // (나)(다)(라)(마) 세 화면
    const typePath = await readTypePagePath(browser, baseUrl, resultPath);
    const screens: (ViewScreen | null)[] = [
      { id: "result", path: resultPath, artKey: RESULT_ART_KEY, nameKey: RESULT_NAME_KEY, expectedCount: 1 },
      { id: "match", path: matchPath, artKey: TYPE_ART_UX_KEYS.matchArt, nameKey: TYPE_ART_UX_KEYS.matchName, expectedCount: 2 },
      typePath === null
        ? null
        : { id: "type", path: typePath, artKey: TYPE_ART_UX_KEYS.typePageArt, nameKey: TYPE_INTRO_UX_KEYS.pageTitle, expectedCount: 1 },
    ];
    for (const screen of screens) {
      if (screen === null) {
        record({ line: "type 결과 화면에서 유형 풀이 링크의 href 를 읽지 못했다 실패", passed: false });
        continue;
      }
      for (const size of FIRST_VIEW_SIZES) {
        record(await measureScreen({ browser, baseUrl, screen, size, fetchImpl }));
      }
    }
    return { exitCode: failed === 0 ? 0 : 1, stdout, stderr: [`${stdout.length}개 측정, 실패 ${failed}개`] };
  } catch (error) {
    return { exitCode: 2, stdout: [], stderr: [error instanceof Error ? error.message : String(error)] };
  } finally {
    await browser?.close();
  }
}

if (process.argv[1]?.endsWith("type-art-view-check.ts")) {
  main(process.argv.slice(2)).then(({ exitCode, stdout, stderr }) => {
    for (const line of stdout) console.log(line);
    for (const line of stderr) console.error(line);
    process.exitCode = exitCode;
  });
}
