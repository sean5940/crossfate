/**
 * 두 지지를 묶는 옛 표다. 다른 모듈을 부르지 않아 브라우저의 작은 도구도 그대로 가져온다.
 * 번호는 지지 차례다. 0 이 쥐, 11 이 돼지다.
 */
export type BranchPair = readonly [number, number];

export const YUKHAP_PAIRS: readonly BranchPair[] = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
export const HAE_PAIRS: readonly BranchPair[] = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
export const HYEONG_PAIRS: readonly BranchPair[] = [[0, 3], [2, 5], [5, 8], [2, 8], [1, 10], [7, 10], [1, 7]];
export const PA_PAIRS: readonly BranchPair[] = [[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]];

/** 두 지지가 그 표에 있는가다. 앞뒤를 바꿔도 같다. */
export const inPairs = (pairs: readonly BranchPair[], a: number, b: number): boolean => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
