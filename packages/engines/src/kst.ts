/** 한국 표준시와 UTC 의 차이(9시간)를 밀리초로 적은 값. */
export const KST_OFFSET_MS = 32_400_000;

/**
 * 한국 시각 기준의 해. 실행기의 시간대를 읽지 않고 에포크 밀리초에 9시간을 더해 UTC 해를 읽는다.
 * 엔진이 불러야 해서 구현은 여기 하나만 두고, axes 와 apps/web 이 이 함수를 다시 내보낸다.
 */
export function kstYear(at: Date): number {
  return new Date(at.getTime() + KST_OFFSET_MS).getUTCFullYear();
}
