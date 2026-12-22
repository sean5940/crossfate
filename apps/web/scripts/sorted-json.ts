/** 스크립트가 쓰는 JSON 꼴. 객체 키를 코드 단위로 세워 같은 값이면 바이트까지 같은 글이 나오게 한다. */

/** 객체 키를 이름순으로 세운다. 배열 순서는 그대로 둔다. */
export function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, item]) => [key, sortKeys(item)]),
  );
}

/** 들여쓰기 2칸에 끝 줄바꿈 하나다. */
export function sortedJson(value: unknown): string {
  return `${JSON.stringify(sortKeys(value), null, 2)}\n`;
}
