/**
 * 색인 조건 판정 함수다 (ADR-0064 2.1·6절). 응답 HTML·헤더·사이트맵·robots.txt 를 글로 받아 판정한다.
 * 순수 모듈이라 `server-only` 를 붙이지 않는다. 운영 확인 CLI(`scripts/ops/seo-index-check.ts`)가 `node` 로 바로 가져오므로
 * 타입 말고는 아무것도 가져오지 않는다.
 *
 * 지금은 `NOINDEX_ROBOTS` 와 타입만 실제다. 나머지 함수는 인수 시험이 assertion 으로 red 가 되게 둔 스텁이고
 * 몸체는 TASK-1 이 채운다.
 */
import type { Metadata, MetadataRoute } from "next";

/** 등록표 밖 같은 사이트 경로가 다는 robots 지시. 색인만 막고 그 페이지의 링크는 로봇이 계속 따라가게 둔다. */
export const NOINDEX_ROBOTS: NonNullable<Metadata["robots"]> = { index: false, follow: true };

/** 응답 하나. 헤더 이름은 소문자다. */
export interface ResponseView {
  status: number;
  headers: Readonly<Record<string, string>>;
  html: string;
}

/** x-robots-tag 헤더나 robots·googlebot `<meta>` 에 noindex 가 있으면 참이다. 스텁. */
export function hasNoindex(_view: ResponseView): boolean {
  return false;
}

/** 첫 `<link rel="canonical">` 의 href. 없으면 null. 스텁. */
export function canonicalOf(_html: string): string | null {
  return null;
}

/** 사이트맵의 `<loc>` 값을 문서 순서로 낸다. 스텁. */
export function sitemapLocs(_xml: string): readonly string[] {
  return [];
}

/** Next 가 내는 것과 같은 꼴의 사이트맵 XML. 스텁. */
export function sitemapXmlFromEntries(_entries: MetadataRoute.Sitemap): string {
  return "";
}

/** Next 가 내는 robots.txt 와 같은 줄 꼴. 스텁. */
export function robotsTxtFromRules(_rules: MetadataRoute.Robots): string {
  return "";
}

export interface RobotsView {
  sitemapLines: readonly string[];
  disallowForStar: readonly string[];
}

/** 'Sitemap:' 줄 값 전부와 'User-agent: *' 묶음의 Disallow 값 전부. 스텁. */
export function parseRobotsTxt(_text: string): RobotsView {
  return { sitemapLines: [], disallowForStar: [] };
}

/** `<a href>` 가운데 같은 사이트 경로를 쿼리·'#' 뒤를 떼고 중복 없이 문서 순서로 낸다. 스텁. */
export function extractSameSiteLinks(_html: string, _origin: string): readonly string[] {
  return [];
}

export type LinkIndexState = "in_sitemap" | "noindex" | "both" | "neither";

/** 경로 하나가 사이트맵에 있는지와 noindex 인지로 상태를 정한다. 'in_sitemap'·'noindex' 만 통과. 스텁. */
export function classifyLink(
  _path: string,
  _sitemapUrls: ReadonlySet<string>,
  _origin: string,
  _noindex: boolean,
): LinkIndexState {
  return "neither";
}

export interface UrlIndexProblem {
  url: string;
  reason:
    | "status"
    | "noindex"
    | "canonical"
    | "private_in_sitemap"
    | "link_both"
    | "link_neither"
    | "robots_sitemap_line"
    | "robots_disallow"
    | "verification";
}

/** 사이트맵 주소 하나: 상태 200, noindex 없음, canonical 이 자기 주소. 스텁. */
export function checkSitemapUrl(_url: string, _view: ResponseView): readonly UrlIndexProblem[] {
  return [];
}

/** robots.txt: 사이트맵 줄 하나, 비공개 Disallow 전부, 사이트맵에 비공개 주소 없음. 스텁. */
export function checkRobots(
  _view: RobotsView,
  _sitemapUrl: string,
  _expectedDisallow: readonly string[],
  _locs: readonly string[],
): readonly UrlIndexProblem[] {
  return [];
}

/**
 * 첫 화면 `<head>` 의 구글·네이버 소유 확인 `<meta>` 가 각각 하나이고 값이 있는지 본다. 스텁.
 * 지금 첫 화면이 이미 두 `<meta>` 를 내므로 빈 배열을 돌려주면 인수 시험이 처음부터 통과한다.
 * red-first 를 지키려고 문제 하나를 낸다(task N절).
 */
export function checkHomeVerification(_html: string): readonly UrlIndexProblem[] {
  return [{ url: "", reason: "verification" }];
}
