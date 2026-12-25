/**
 * 산통 장면을 못 띄울 때 보이는 정지 그림이다(ADR-0078 2.8).
 * 첫 화면은 그림 주소만 쓴다. `santong-scene.ts` 를 부르면 물리 엔진(Rapier, 2MB)까지 서버 묶음에 실려 여기 따로 둔다.
 */
export const SANTONG_STILLS = {
  still: "/omikuji/santong/santong.webp",
  top: "/omikuji/santong/santong-top.webp",
  stick: "/omikuji/santong/sangaji.webp",
} as const;
