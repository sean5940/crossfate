/**
 * 사이트맵 주소의 응답이 색인될 수 있는지 보는 순수 판정이다 (ADR-0076 2.2·6절).
 * 인수 시험과 운영 점검이 함께 쓴다.
 * 지금은 스텁이다. 빈 목록은 「문제 없음」 으로 읽히므로 판정 함수는 가짜 문제 한 줄을 낸다.
 */

export interface ResponseView {
  /** 요청한 절대 주소 */
  url: string;
  status: number;
  /** 이름은 소문자다. */
  headers: Readonly<Record<string, string>>;
  html: string;
}

export type UrlIndexReason = "status" | "noindex" | "canonical" | "hreflang_status" | "hreflang_return";

export interface UrlIndexProblem {
  url: string;
  reason: UrlIndexReason;
  detail: string;
}

/** 200 이 아니거나 noindex 이거나 canonical 이 자기 주소 하나가 아니면 그 이유를 낸다. */
export function checkSitemapUrl(view: ResponseView): readonly UrlIndexProblem[] {
  return [{ url: view.url, reason: "status", detail: "stub" }];
}

export interface HreflangLink {
  hreflang: string;
  href: string;
}

/** `<link rel="alternate" hreflang>` 을 문서 순서로 낸다. */
export function hreflangLinksOf(html: string): readonly HreflangLink[] {
  void html;
  return [];
}

/** 키는 절대 주소다. 대체 언어 대상이 200 이 아니거나 처음 주소를 되가리키지 않으면 그 이유를 낸다. */
export function checkHreflangSet(views: ReadonlyMap<string, ResponseView>): readonly UrlIndexProblem[] {
  const [first] = views.keys();
  return first === undefined ? [] : [{ url: first, reason: "hreflang_status", detail: "stub" }];
}

export type ResponseFetcher = (url: string) => Promise<ResponseView>;

/** 사이트맵 주소와 그 대체 언어 대상을 한 번씩만 받아 위의 두 판정을 함께 돌린다. */
export async function runIndexCheck(input: {
  sitemapUrls: readonly string[];
  fetcher: ResponseFetcher;
}): Promise<readonly UrlIndexProblem[]> {
  void input;
  return [{ url: "", reason: "status", detail: "stub" }];
}
