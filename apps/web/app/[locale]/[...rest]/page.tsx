import { notFound } from "next/navigation";

/**
 * 맞는 경로가 없는 주소를 받는다.
 *
 * 이 경로가 없으면 없는 주소는 최상위 기본 404(영어 한 줄)로 갔다. 언어 아래에서
 * notFound() 를 불러야 [locale]/not-found.tsx 가 레이아웃 안에서 화면 언어로 뜬다.
 * 더 구체적인 경로가 먼저 걸리므로 다른 화면을 가리지 않는다.
 */
export default function UnknownPath() {
  notFound();
}
