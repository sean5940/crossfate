/**
 * 운영이 아닌 주소의 색인을 막는다.
 *
 * 개발 서버(workers.dev)와 버전 미리보기 주소는 운영과 같은 화면을 낸다. 검색에 잡히면
 * 같은 글이 두 주소로 색인되고 테스트 결제 화면까지 노출된다. 요청 호스트가 운영 두 개가
 * 아니면 `X-Robots-Tag: noindex, nofollow` 를 붙인다. 정확히 일치하는 호스트만 운영으로 본다.
 */

const PRODUCTION_HOSTS = new Set(["crossfate.app", "www.crossfate.app"]);

export function isProductionHost(host: string): boolean {
  return PRODUCTION_HOSTS.has(host.toLowerCase());
}

export function noindexOffProduction(url: string, response: Response): Response {
  if (isProductionHost(new URL(url).hostname)) return response;

  // fetch 로 받은 응답의 헤더는 고칠 수 없는 경우가 있어 복사한 응답에 붙인다.
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
