/**
 * 운영 색인 조건 확인 CLI다 (ADR-0064 6절). 운영 주소의 robots.txt·사이트맵·사이트맵 주소·첫 화면 링크·소유 확인을
 * `server/seo/indexability.ts` 의 판정 함수로 돈다.
 *
 * 운영자가 `node apps/web/scripts/ops/seo-index-check.ts --origin https://crossfate.app [--checked-on YYYY-MM-DD]` 로
 * 직접 돌린다(tsx 없음. ADR 6절 「사용」 줄의 tsx 꼴 대신 같은 폴더 선례를 따른다).
 * 상대 import 에 `.ts` 를 붙이고 `@/` 별칭을 쓰지 않는다. 지워도 남는 문법만 쓴다.
 *
 * 출력은 ops-log.md 「색인 조건 확인」 표 줄(check | url | status | result | checked_on)이다.
 * 종료 코드: 문제가 없으면 0, 문제가 하나라도 있으면 1, 요청이 하나라도 실패하면 2 다(요청 실패 줄은 status 가 빈칸이다).
 */

import { parseArgs } from "node:util";

import { SUPPORTED_LOCALES } from "../../i18n/config.ts";
import {
  checkHomeVerification,
  checkRobots,
  checkSitemapUrl,
  classifyLink,
  extractSameSiteLinks,
  hasNoindex,
  parseRobotsTxt,
  sitemapLocs,
} from "../../server/seo/indexability.ts";
import type { ResponseView, UrlIndexProblem } from "../../server/seo/indexability.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

/** robots.txt·sitemap.xml 을 요청하는 user-agent 다(ADR-0064 2.3). */
export const CHECK_USER_AGENTS = ["curl/8.7.1", "Python-urllib/3.12"] as const;

/**
 * 페이지를 요청하는 user-agent 다. Google 소유 확인 봇이 쓰는 값이다.
 * Next 는 이 꼴(`HTML_LIMITED_BOT_UA_RE`)에만 메타데이터를 `<head>` 에 막아 넣는다.
 * curl 같은 일반 값으로 받으면 동적 페이지의 robots·소유 확인 `<meta>` 가 스트리밍으로 `<head>` 밖에 와서 거짓 실패가 난다.
 */
export const PAGE_USER_AGENT = "Mozilla/5.0 (compatible; Google-Site-Verification/1.0)";

/** 비공개 경로 첫 조각이다(`public-pages.ts` 의 PRIVATE_PATH_SEGMENTS). `@/` 별칭 모듈이라 가져오지 못해 다시 적는다. */
const PRIVATE_SEGMENTS = ["result", "match", "invite"] as const;
const DEFAULT_LOCALE = "ko";

/** 요청이 던져 응답을 못 받은 줄의 result 값이다. 종료 코드 2 의 근거다. */
export const REQUEST_FAILED = "request_failed";

export const INDEX_CHECK_HEADER = ["| check | url | status | result | checked_on |", "|---|---|---|---|---|"] as const;

type Fetcher = (url: string, userAgent?: string) => Promise<ResponseView>;

/**
 * 운영 robots 의 언어로 `privateDisallowPaths` 를 다시 만든다. 켜진 언어는 사이트맵 주소의 첫 조각으로 안다.
 * 등록표 밖 켜진 언어도 사이트맵에 홈이 들어가므로(`buildSitemap`) 켜진 언어가 모두 잡힌다. 한국어는 늘 켜져 있다.
 */
function expectedDisallowFor(locs: readonly string[]): string[] {
  const locales = new Set<string>([DEFAULT_LOCALE]);
  for (const loc of locs) {
    let first: string | undefined;
    try {
      first = new URL(loc).pathname.split("/").filter(Boolean)[0];
    } catch {
      continue;
    }
    if (first !== undefined && (SUPPORTED_LOCALES as readonly string[]).includes(first)) locales.add(first);
  }
  const ordered = SUPPORTED_LOCALES.filter((l) => locales.has(l));
  return ordered.flatMap((l) => PRIVATE_SEGMENTS.map((s) => (l === DEFAULT_LOCALE ? `/${s}/` : `/${l}/${s}/`)));
}

function row(check: string, url: string, status: string, result: string, checkedOn: string): string {
  return `| ${check} | ${url} | ${status} | ${result} | ${checkedOn} |`;
}

/** 시험은 가짜 fetcher 를 넘긴다. 같은 주소·user-agent 는 한 번만 요청한다. */
export async function runIndexCheck(
  origin: string,
  fetcher: Fetcher,
  checkedOn: string,
): Promise<{ rows: readonly string[]; problems: readonly UrlIndexProblem[] }> {
  const base = new URL(origin).origin;
  const rows: string[] = [];
  const problems: UrlIndexProblem[] = [];
  const pageAgent = PAGE_USER_AGENT;

  const cache = new Map<string, Promise<ResponseView | null>>();
  const get = (url: string, userAgent: string): Promise<ResponseView | null> => {
    const key = `${userAgent} ${url}`;
    let found = cache.get(key);
    if (found === undefined) {
      found = fetcher(url, userAgent).then(
        (view) => view,
        () => null,
      );
      cache.set(key, found);
    }
    return found;
  };
  const report = (check: string, url: string, view: ResponseView | null, found: readonly UrlIndexProblem[]): void => {
    problems.push(...found);
    if (view === null) {
      rows.push(row(check, url, "", REQUEST_FAILED, checkedOn));
      return;
    }
    const result = found.length === 0 ? "ok" : [...new Set(found.map((p) => p.reason))].join(",");
    rows.push(row(check, url, String(view.status), result, checkedOn));
  };

  // 1. 두 파일을 두 user-agent 로 요청한다. 사이트맵은 <urlset 이 있어야 한다.
  const robotsUrl = `${base}/robots.txt`;
  const sitemapUrl = `${base}/sitemap.xml`;
  let robotsText: string | null = null;
  let sitemapXml: string | null = null;
  for (const url of [robotsUrl, sitemapUrl]) {
    for (const userAgent of CHECK_USER_AGENTS) {
      const view = await get(url, userAgent);
      const isSitemap = url === sitemapUrl;
      const ok = view !== null && view.status === 200 && (!isSitemap || /<urlset\b/i.test(view.html));
      report(`fetch ${userAgent}`, url, view, view === null || !ok ? [{ url, reason: "status" }] : []);
      if (ok && isSitemap && sitemapXml === null) sitemapXml = view.html;
      if (ok && !isSitemap && robotsText === null) robotsText = view.html;
    }
  }

  // 2. 사이트맵 주소마다 상태·noindex·canonical.
  const locs = sitemapXml === null ? [] : sitemapLocs(sitemapXml);
  for (const loc of locs) {
    const view = await get(loc, pageAgent);
    report("sitemap_url", loc, view, view === null ? [{ url: loc, reason: "status" }] : checkSitemapUrl(loc, view));
  }

  // 3. robots.txt 의 사이트맵 줄·비공개 Disallow·사이트맵 안 비공개 주소.
  if (robotsText !== null) {
    const found = checkRobots(parseRobotsTxt(robotsText), sitemapUrl, expectedDisallowFor(locs), locs);
    report("robots", robotsUrl, { status: 200, headers: {}, html: robotsText }, found);
  }

  // 4. 첫 화면 링크마다 사이트맵에 있거나 noindex 인 것 가운데 정확히 하나.
  const homeUrl = `${base}/`;
  const home = await get(homeUrl, pageAgent);
  if (home === null || home.status !== 200) {
    report("home", homeUrl, home, [{ url: homeUrl, reason: "status" }]);
  } else {
    const sitemapSet = new Set(locs);
    for (const path of extractSameSiteLinks(home.html, base)) {
      const url = base + path;
      const view = await get(url, pageAgent);
      if (view === null) {
        report("home_link", url, null, [{ url, reason: "status" }]);
        continue;
      }
      const state = classifyLink(path, sitemapSet, base, hasNoindex(view));
      const found: UrlIndexProblem[] =
        state === "both" ? [{ url, reason: "link_both" }] : state === "neither" ? [{ url, reason: "link_neither" }] : [];
      report("home_link", url, view, found);
    }

    // 5. 첫 화면 소유 확인 표시.
    const found = checkHomeVerification(home.html).map((p) => ({ url: homeUrl, reason: p.reason }));
    report("verification", homeUrl, home, found);
  }

  return { rows, problems };
}

const USAGE = "사용: node apps/web/scripts/ops/seo-index-check.ts --origin <주소> [--checked-on YYYY-MM-DD]";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const today = (): string => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(new Date());
const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** 쿠키 없이 요청한다. 넘겨주기를 따라가지 않아 3xx 도 그대로 상태로 남긴다. 헤더 이름은 소문자다. */
async function networkFetcher(url: string, userAgent?: string): Promise<ResponseView> {
  const response = await fetch(url, {
    headers: userAgent === undefined ? {} : { "user-agent": userAgent },
    redirect: "manual",
  });
  const headers: Record<string, string> = {};
  response.headers.forEach((value, name) => {
    headers[name.toLowerCase()] = value;
  });
  return { status: response.status, headers, html: await response.text() };
}

export async function main(argv: string[], fetcher: Fetcher = networkFetcher): Promise<OpsResult> {
  let values;
  try {
    values = parseArgs({
      args: argv,
      options: { origin: { type: "string" }, "checked-on": { type: "string" }, help: { type: "boolean" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${errorText(error)}`, USAGE] };
  }
  if (values.help) return { exitCode: 0, lines: [USAGE] };
  if (values.origin === undefined) return { exitCode: 1, lines: ["--origin 이 필요하다.", USAGE] };
  let origin: string;
  try {
    origin = new URL(values.origin).origin;
  } catch {
    return { exitCode: 1, lines: [`--origin 값 "${values.origin}" 은 주소가 아니다.`, USAGE] };
  }
  const checkedOn = values["checked-on"] ?? today();
  if (!DATE_PATTERN.test(checkedOn)) return { exitCode: 1, lines: ["--checked-on 은 YYYY-MM-DD 꼴이어야 한다.", USAGE] };

  const { rows, problems } = await runIndexCheck(origin, fetcher, checkedOn);
  const failedRequest = rows.some((line) => line.includes(`| ${REQUEST_FAILED} |`));
  const exitCode = failedRequest ? 2 : problems.length > 0 ? 1 : 0;
  return { exitCode, lines: [...INDEX_CHECK_HEADER, ...rows] };
}

runAsEntry(import.meta.url, (argv) => main(argv));
