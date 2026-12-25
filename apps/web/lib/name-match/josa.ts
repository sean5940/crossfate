/** 숫자 뒤의 조사다. 숫자를 우리말로 읽은 끝소리에 받침이 있는지 본다. */
const WITH_BATCHIM: ReadonlySet<number> = new Set([0, 1, 3, 6, 7, 8]);

const hasBatchim = (value: number): boolean => WITH_BATCHIM.has(value % 10);

export const withGwa = (value: number): string => `${value}${hasBatchim(value) ? "과" : "와"}`;
export const withEul = (value: number): string => `${value}${hasBatchim(value) ? "을" : "를"}`;
