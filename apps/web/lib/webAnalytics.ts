/**
 * 방문 통계(Cloudflare Web Analytics) 비컨.
 *
 * 토큰은 Cloudflare 대시보드의 Web Analytics 에서 crossfate.app 으로 만든 값이다.
 * 페이지 HTML 에 그대로 실리는 공개 값이라 비밀이 아니다. 비컨은 쿠키와 브라우저
 * 저장소를 쓰지 않는다.
 *
 * 토큰은 사이트 주소에 묶여 있어서 다른 주소에서 비컨을 보내면 Cloudflare 가
 * CORS 로 거절하고 브라우저 콘솔에 오류가 찍힌다. 운영 빌드는 로컬 프리뷰
 * (localhost:8787)와 개발 Worker 에도 그대로 올라가므로 브라우저 주소가 배포
 * 주소와 같을 때만 비컨을 붙인다.
 *
 * 클라이언트 컴포넌트로 붙이지 않고 루트 레이아웃이 인라인 스크립트로 싣는다.
 * 루트 레이아웃에 클라이언트 컴포넌트를 더하면 입력 화면의 서버 액션이 결과
 * 화면으로 넘길 때 빌드에 없는 조각 파일을 불러 404 가 났다(2026-10-09, 연기
 * 테스트의 콘솔 오류 검사).
 */

const BEACON_SRC = "https://static.cloudflareinsights.com/beacon.min.js";

/**
 * 비컨을 붙이지 않는 쪽이다. 소원지 한 장(`/wish/<열쇠>`)과 소원지 쓰기(`/bell/wish`)이고 언어 접두어가 붙어도 같다.
 * 비컨은 쪽 주소와 바로 앞 쪽 주소를 그대로 보낸다. 열쇠를 아는 사람은 접어서 건 글까지 읽으므로 앞 주소도 본다.
 */
const WISH_PAGE = /\/wish(\/|$)/;
const WISH_KEY = /\/wish\/./;

/** 문자열을 스크립트 안의 JS 문자열로 넣는다. `<` 를 막아 `</script>` 로 끊기지 않게 한다. */
function jsString(value: string): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** 레이아웃에 실을 인라인 스크립트. 토큰이나 배포 주소가 없으면 null. */
export function beaconLoaderScript(
  token: string | undefined,
  siteUrl: string | undefined,
): string | null {
  if (!token || !siteUrl) return null;
  let siteHost: string;
  try {
    siteHost = new URL(siteUrl).hostname;
  } catch {
    return null;
  }
  const config = JSON.stringify({ token });
  return (
    `if(location.hostname===${jsString(siteHost)}&&!${WISH_PAGE}.test(location.pathname)&&!${WISH_KEY}.test(document.referrer)){` +
    `var s=document.createElement("script");s.defer=true;s.src=${jsString(BEACON_SRC)};` +
    `s.setAttribute("data-cf-beacon",${jsString(config)});document.head.appendChild(s)}`
  );
}
