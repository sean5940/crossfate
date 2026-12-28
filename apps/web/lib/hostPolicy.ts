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

/**
 * 운영 주소를 암호화하지 않은 `http` 로 열면 본 주소의 `https` 로 보낸다. 옮길 일이 없으면 null 이다.
 *
 * 생년월일을 넣는 사이트라 글자가 그대로 지나가면 안 된다. 메신저는 앞을 떼고 적은 `crossfate.app` 을
 * `http` 주소로 잇기도 한다. 308 이라 폼을 낸 요청도 방법과 본문을 지킨 채 다시 간다.
 * `www` 로 온 것도 여기서 본 주소로 바로 보내 두 번 옮기지 않는다. 로컬 프리뷰와 시험 서버의 `http` 는 건드리지 않는다.
 * 정적 자산은 Worker 앞에서 나가므로 이 이동을 거치지 않는다.
 */
export function moveToHttps(request: Request): Response | null {
  const url = new URL(request.url);
  if (url.protocol !== "http:" || !isProductionHost(url.hostname)) return null;
  return new Response(null, {
    status: 308,
    headers: { location: `https://crossfate.app${url.pathname}${url.search}` },
  });
}
