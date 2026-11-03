/**
 * 사이트맵·robots 객체를 Next 가 응답으로 내는 텍스트로 바꾼다.
 * Next 의 비공개 경로(`resolve-route-data`)를 apps/web 사본에서 빌려 쓴다. Next 버전을 올리면 깨질 수 있어 이 파일 한 곳에서만 부른다.
 */

import { requireFromWeb } from "../../open-to-unlock/support/web-modules";

interface RouteData {
  resolveSitemap: (entries: unknown[]) => string;
  resolveRobots: (data: unknown) => string;
}

const routeData = requireFromWeb("next/dist/build/webpack/loaders/metadata/resolve-route-data") as Partial<RouteData>;

if (typeof routeData.resolveSitemap !== "function" || typeof routeData.resolveRobots !== "function") {
  throw new Error("next resolve-route-data 에서 resolveSitemap·resolveRobots 를 찾지 못했다");
}

const { resolveSitemap, resolveRobots } = routeData as RouteData;

// 테스트 계획 1절이 부르는 이름 그대로도 쓸 수 있게 내보낸다.
export { resolveSitemap, resolveRobots };

/** 사이트맵 항목 배열을 `<urlset>` XML 문자열로 만든다. */
export function sitemapXml(entries: { url: string; lastModified?: string | Date; alternates?: unknown }[]): string {
  return resolveSitemap(entries);
}

/** robots 객체(`rules`·`sitemap`·`host`)를 robots.txt 문자열로 만든다. */
export function robotsText(data: unknown): string {
  return resolveRobots(data);
}
