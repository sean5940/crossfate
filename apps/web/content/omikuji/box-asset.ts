/**
 * 산통 GLB 자산이다(ADR-0078 2.8).
 *
 * 해시는 `public/omikuji/santong/santong.glb` 바이트의 sha256 이다. 모델을 바꾸면 해시도 함께 바꾼다.
 * `apps/web/test-support/__tests__/adr-0069-exports.test.ts` 가 모델과 해시가 맞는지 본다.
 */

export const OMIKUJI_SANTONG_GLB_URL = "/omikuji/santong/santong.glb";

export const OMIKUJI_SANTONG_GLB_SHA256: string = "3866f11b5bcfc11a6f0593f6b5c1004b90c588559ad2ddb59a7f508ac661cf8c";
