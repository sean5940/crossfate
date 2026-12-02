/**
 * 3D 장면 모듈을 늦게 받는다 (ADR-0057 2.1·6절). `./scene` 을 부르는 곳은 아래 `import()` 하나다.
 * 첫 화면 스크립트에 three 가 실리지 않게 다른 곳에서 `./scene` 을 import 하지 않는다.
 */

export type BucketSceneModule = typeof import("./scene");

export function loadBucketSceneModule(): Promise<BucketSceneModule> {
  return import("./scene");
}
