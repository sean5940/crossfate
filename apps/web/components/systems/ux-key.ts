/** 체계 해설과 비교 쪽에 붙인 구획의 UX Key 다. 표와 읽은 자료와 날짜 줄은 해설 글의 Key 를 함께 쓴다. */
export const SYSTEMS_DEPTH_UX_KEYS = {
  example: "ux.systems_depth.01.example",
  questions: "ux.systems_depth.01.questions",
  references: "ux.systems_depth.01.references",
} as const;

export const COMPARE_DEPTH_UX_KEYS = {
  example: "ux.compare_depth.01.example",
  questions: "ux.compare_depth.01.questions",
  references: "ux.compare_depth.01.references",
} as const;

export type DepthUxKeys = typeof SYSTEMS_DEPTH_UX_KEYS | typeof COMPARE_DEPTH_UX_KEYS;
