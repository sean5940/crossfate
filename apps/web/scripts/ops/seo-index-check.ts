/**
 * 운영 색인 점검 CLI다 (ADR-0076 2.2, TC-global-reach-10k-007). 사이트맵의 모든 주소와 그 대체 언어 대상을 받아
 * 상태 200·noindex 없음·canonical 이 자기 주소·대체 언어가 서로 가리킴을 확인한다.
 * 문제마다 `<이유> <주소> <설명>` 한 줄을 내고 하나라도 있으면 종료 코드 1 로 끝난다.
 *
 * 배포 뒤에 운영자가 `node apps/web/scripts/ops/seo-index-check.ts --origin <운영 주소>` 로 직접 돌린다(tsx 없음).
 * 상대 import 에 `.ts` 를 붙이고 지워도 남는 문법만 쓴다.
 * 판정 모듈은 확장자 없는 import 를 쓰는 계보라 쓰는 함수 안에서 동적으로 가져온다.
 * 시험이 main 을 import 해도 종료 코드가 바뀌지 않게 직접 실행할 때만 main 을 돈다.
 */

import { register } from "node:module";
import { parseArgs } from "node:util";

import { LANDING_SKIP_HEADERS } from "../../server/landing/decide.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

const USAGE = "사용: node apps/web/scripts/ops/seo-index-check.ts --origin <주소>";

/** 네트워크를 대신할 수 있게 받는 함수를 밖에서 넣는다. */
export type PageFetch = (url: string) => Promise<Response>;

const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/**
 * 옮겨 간 주소는 사이트맵에 있으면 안 되므로 따라가지 않고 3xx 그대로 본다.
 * 표지를 달아 우리 점검이 착지 기록에 쌓이지 않게 한다(ADR-0034 2.2).
 */
const fetchPage: PageFetch = (url) => fetch(url, { redirect: "manual", headers: { [LANDING_SKIP_HEADERS[0]]: "1" } });

export async function main(argv: string[], fetcher: PageFetch = fetchPage): Promise<OpsResult> {
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: { origin: { type: "string" }, help: { type: "boolean" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${errorText(error)}`, USAGE] };
  }
  if (values.help) return { exitCode: 0, lines: [USAGE] };
  if (values.origin === undefined) return { exitCode: 1, lines: ["--origin 이 필요하다.", USAGE] };

  try {
    const { decodeHtmlEntities } = await import("../../server/seo/body-overlap.ts");
    const { runIndexCheck } = await import("../../server/seo/indexability.ts");

    const sitemapUrl = `${values.origin.replace(/\/$/, "")}/sitemap.xml`;
    const sitemap = await fetcher(sitemapUrl);
    if (sitemap.status !== 200) throw new Error(`${sitemapUrl} 응답 ${sitemap.status}`);
    const sitemapUrls = [...(await sitemap.text()).matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, loc = ""]) =>
      decodeHtmlEntities(loc),
    );
    // 빈 사이트맵은 「문제 0건」 으로 읽히지 않게 실패로 낸다. 2026-11-27 배포가 빈 사이트맵으로 나간 적이 있다.
    if (sitemapUrls.length === 0) throw new Error(`${sitemapUrl} 에 주소가 없다`);
    // 다른 사이트 주소가 섞이면 물어본 곳이 아닌 곳을 점검하고 통과할 수 있다.
    const { origin } = new URL(sitemapUrl);
    const foreign = sitemapUrls.find((url) => !URL.canParse(url) || new URL(url).origin !== origin);
    if (foreign !== undefined) throw new Error(`${sitemapUrl} 에 ${origin} 밖의 주소가 있다: ${foreign}`);

    const problems = await runIndexCheck({
      sitemapUrls,
      fetcher: async (url) => {
        const response = await fetcher(url);
        return { url, status: response.status, headers: Object.fromEntries(response.headers), html: await response.text() };
      },
    });
    return {
      exitCode: problems.length === 0 ? 0 : 1,
      lines: [
        ...problems.map((p) => `${p.reason} ${p.url} ${p.detail}`),
        `사이트맵 주소 ${sitemapUrls.length}개, 문제 ${problems.length}건`,
      ],
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${errorText(error)}`] };
  }
}

// 직접 실행할 때만 별칭 해석 hook 을 건다. 판정 모듈이 확장자 없는 상대 import 를 쓴다(alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./alias-hook.mjs", import.meta.url));
  return main(argv);
});
