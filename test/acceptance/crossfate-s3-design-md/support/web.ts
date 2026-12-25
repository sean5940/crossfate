/**
 * 이 에픽이 쓰는 빌드 셋이다: 운영 빌드, 배포 전 빌드, 글 늘림 빌드.
 * 빌드는 한 번만 짓고 시험 파일이 나눠 쓴다. 서버와 파일 저장소는 시험 파일마다 따로 띄운다.
 */
import { startIsolatedWeb, type IsolatedWeb } from "../../three-js-bucket/web-server";
import { EPIC_ROOT_COMMIT } from "./expected";

/** 만든 사람 쿠키를 서명하는 시험용 값이다. 운영 비밀값이 아니다. */
export const OWNER_SECRET = "acceptance-owner-secret";

/** 빌드와 기동에 함께 넘긴다. 측정 아이디는 가짜이고 브라우저는 바깥 주소를 모두 끊는다. */
export const WEB_ENV = {
  GA4_MEASUREMENT_ID: "G-TEST1234",
  NEXT_PUBLIC_SITE_URL: "https://crossfate.test",
  GLOBAL_LAUNCH: "on",
  ENABLED_LOCALES: "ko,en",
  SEO_GEO_AEO_INDEXING: "on",
  FORTUNE_CALENDAR_PHASES: "group",
  OWNER_SECRET,
} as const;

export type Web = IsolatedWeb;

/** 지금 트리의 운영 빌드다. */
export function startWeb(): Promise<Web> {
  return startIsolatedWeb({ env: WEB_ENV });
}

/** 이 에픽이 손대기 전 커밋의 운영 빌드다. 글을 일부러 바꾼 뒤의 판과 견주려면 `ref` 를 넘긴다. */
export function startBeforeWeb(ref: string = EPIC_ROOT_COMMIT): Promise<Web> {
  return startIsolatedWeb({ ref, env: WEB_ENV });
}

/** 화면 문구를 1.5배로 늘린 시험 빌드다. */
export function startStretchedWeb(): Promise<Web> {
  return startIsolatedWeb({ env: WEB_ENV, stretch: true });
}

export interface Fetched {
  status: number;
  html: string;
}

/** 이동을 따라가지 않고 받는다. 못 받으면 상태 0 이다. */
export async function fetchHtml(baseUrl: string, path: string, headers: Record<string, string> = {}): Promise<Fetched> {
  try {
    const response = await fetch(`${baseUrl}${path}`, { redirect: "manual", headers });
    return { status: response.status, html: await response.text() };
  } catch {
    return { status: 0, html: "" };
  }
}

/** `sitemap.xml` 에 실린 주소의 경로다. 문서 차례 그대로다. */
export async function sitemapPaths(baseUrl: string): Promise<string[]> {
  const { html } = await fetchHtml(baseUrl, "/sitemap.xml");
  return [...html.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
    const url = new URL((m[1] ?? "").replace(/&amp;/g, "&"));
    return `${url.pathname}${url.search}`;
  });
}
