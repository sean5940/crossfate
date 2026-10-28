/**
 * AI 크롤러 user-agent 여섯으로 공개 페이지를 받아 상태와 제목 유무를 확인한다.
 * 운영 주소와 비교 주소(`cf:preview`)의 robots.txt 는 바이트로 견준다.
 * 출력은 ops-log.md 「크롤러 확인」·「robots 대조」 표 줄 꼴이다.
 *
 * 운영자가 `node apps/web/scripts/ops/seo-crawler-check.ts` 로 직접 돌린다(tsx 없음).
 * 상대 import 에 `.ts` 를 붙이고 `@/` 별칭을 쓰지 않는다. 지워도 남는 문법만 쓴다.
 */

import { parseArgs } from "node:util";

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/seo-crawler-check.ts --origin <주소> [--compare-robots <주소>] [--pages <경로,경로>]";
const AI_USER_AGENTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "CCBot"] as const;
const DEFAULT_PAGES = ["/", "/guides", "/en", "/en/guides"];

const today = (): string => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export async function main(argv: string[]): Promise<OpsResult> {
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: {
        origin: { type: "string" },
        "compare-origin": { type: "string" },
        "compare-robots": { type: "string" },
        pages: { type: "string" },
        help: { type: "boolean" },
      },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${errorText(error)}`, USAGE] };
  }
  if (values.help) return { exitCode: 0, lines: [USAGE] };
  if (values.origin === undefined) return { exitCode: 1, lines: ["--origin 이 필요하다.", USAGE] };

  const origin = values.origin.replace(/\/$/, "");
  const pages = values.pages === undefined ? DEFAULT_PAGES : values.pages.split(",").map((p) => p.trim());
  const checkedOn = today();
  const lines = ["| user_agent | url | status | title_found | checked_on |", "|---|---|---|---|---|"];
  let failed = false;

  for (const page of pages) {
    for (const userAgent of AI_USER_AGENTS) {
      const url = origin + page;
      let status = "-";
      let titleFound = false;
      try {
        const response = await fetch(url, { headers: { "user-agent": userAgent } });
        status = String(response.status);
        titleFound = /<title[^>]*>[^<]+<\/title>/i.test(await response.text());
        if (response.status !== 200 || !titleFound) failed = true;
      } catch (error) {
        failed = true;
        lines.push(`# ${userAgent} ${url} 요청 실패: ${errorText(error)}`);
      }
      lines.push(`| ${userAgent} | ${url} | ${status} | ${titleFound ? "예" : "아니오"} | ${checkedOn} |`);
    }
  }

  const compareArg = values["compare-robots"] ?? values["compare-origin"];
  if (compareArg === undefined) {
    lines.push("robots 대조는 건너뜀: --compare-robots 가 없다.");
  } else {
    const compareOrigin = compareArg.replace(/\/$/, "");
    try {
      const [a, b] = await Promise.all(
        [origin, compareOrigin].map(async (o) => Buffer.from(await (await fetch(`${o}/robots.txt`)).arrayBuffer())),
      );
      const matched = a !== undefined && b !== undefined && Buffer.compare(a, b) === 0;
      if (!matched) failed = true;
      lines.push("| matched | checked_on |", "|---|---|", `| ${matched ? "예" : "아니오"} | ${checkedOn} |`);
    } catch (error) {
      failed = true;
      lines.push(`# robots.txt 요청 실패: ${errorText(error)}`);
    }
  }

  return { exitCode: failed ? 1 : 0, lines };
}

runAsEntry(import.meta.url, main);
