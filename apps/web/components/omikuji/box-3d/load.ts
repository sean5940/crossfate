/**
 * 육각 상자 장면을 늦게 불러온다 (ADR-0069 6절).
 *
 * `./scene` 을 부르는 자리는 이 함수 하나다. 정적 import 를 두면 three·Rapier 가 첫 화면 청크에 섞인다.
 * 장면은 브라우저에서만 돈다. 아래 `window` 확인이 없으면 Next 가 서버 묶음에도 장면과 Rapier(약 5MB)를 싣는다.
 */

import type { BoxSceneModule } from "./scene";

export function loadBoxScene(): Promise<BoxSceneModule> {
  if (typeof window === "undefined") return Promise.reject(new Error("산통 장면은 브라우저에서만 불러온다"));
  return import("./scene");
}
