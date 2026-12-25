import { use } from "react";

import { locale as rootLocale } from "next/root-params";

import { isOmikujiLocale, type OmikujiLocale } from "@/server/omikuji/paths";

/**
 * 404 화면과 불러오는 화면이 쓸 요청 언어다. Next 는 이 두 파일에 `params` 를 주지 않아 루트 매개변수에서 읽는다.
 * 화면 언어 하나만 그려야 다른 언어의 글이 브라우저로 가지 않는다. 산통 화면이 없는 언어면 한국어다. 서버 컴포넌트만 부른다.
 */
export function useOmikujiRootLocale(): OmikujiLocale {
  // 이 모듈의 타입은 Next 가 빌드 때 만든다. 만들기 전에도 타입 검사가 통과하게 여기서 적는다.
  const locale = use(rootLocale() as Promise<string>);
  return isOmikujiLocale(locale) ? locale : "ko";
}
