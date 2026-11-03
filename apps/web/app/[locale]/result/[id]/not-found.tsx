"use client";

import { NotFoundScreen } from "@/components/NotFoundScreen";
import { uxKeyGL } from "@/components/global-launch/ux-key";

/** 결과를 찾을 수 없을 때. 공통 404 와 같은 화면이고 Key 만 02.result_error 다. */
export default function ResultNotFound() {
  return <NotFoundScreen uxKey={uxKeyGL("02", "result_error")} />;
}
