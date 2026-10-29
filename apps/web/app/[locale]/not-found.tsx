"use client";

import { NotFoundScreen } from "@/components/NotFoundScreen";
import { uxKeyGL } from "@/components/global-launch/ux-key";

/**
 * 찾을 수 없는 화면.
 *
 * 이 파일이 없으면 Next 기본 404(영어 한 줄)가 떴다. 표시는 NotFoundScreen 이 맡고
 * 결과 라우트는 같은 화면을 자기 Key 로 따로 쓴다.
 */
export default function NotFound() {
  return <NotFoundScreen uxKey={uxKeyGL("06", "not_found")} />;
}
