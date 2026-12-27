/**
 * 소원지 화면은 늘 문서를 새로 열어 드나든다. 구글 분석이 도는 화면에 열쇠가 든 주소가 이어지지 않게 하고
 * 서버가 방금 심은 쿠키로 새로 그리게 한다.
 */
export function openPage(path: string): void {
  window.location.assign(path);
}
