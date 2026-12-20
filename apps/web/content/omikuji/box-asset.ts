/**
 * 육각 상자 GLB 자산이다 (ADR-0069 6절).
 *
 * 사본은 시제품 omikuji3d-proto-v2 의 `model/omikuji-box.glb` 를 그대로 옮긴다.
 * 해시가 빈 문자열이면 사본을 아직 넣지 않은 것이다. 사본을 넣는 커밋이 해시를 함께 채운다.
 * `apps/web/test-support/__tests__/adr-0069-exports.test.ts` 가 사본과 해시가 맞는지 본다.
 */

export const OMIKUJI_BOX_GLB_URL = "/omikuji/box/omikuji-box.glb";

export const OMIKUJI_BOX_GLB_SHA256: string = "557b41f285e6b50961d50e3cea9da1402ffe25087ad1df05b2ed3ab83b300453";
