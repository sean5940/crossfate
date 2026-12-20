/**
 * 육각 상자 장면을 늦게 불러온다 (ADR-0069 6절).
 *
 * `./scene` 을 부르는 자리는 이 함수 하나다. 정적 import 를 두면 three·Rapier 가 첫 화면 청크에 섞인다.
 */

import type { BoxSceneModule } from "./scene";

export function loadBoxScene(): Promise<BoxSceneModule> {
  return import("./scene");
}
