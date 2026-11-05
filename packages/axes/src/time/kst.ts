/** 한국 표준시와 UTC 의 차이(9시간)를 밀리초로 적은 값. */
export const KST_OFFSET_MS = 32_400_000;

/** 구현 전 스텁이다. 한국 시각 기준의 해를 구하는 일은 시기 축 구현 task 가 채운다. */
export function kstYear(_at: Date): number {
  return 0;
}
