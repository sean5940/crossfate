/** 친구가 보낸 종 주소를 읽은 숫자로 다시 만든다. 받은 주소의 글자는 옮기지 않는다. 0 과 없는 값은 싣지 않는다. */
export function receivedBellPath(path: string, { n, w }: { n?: number; w?: number | null }): string {
  const query = new URLSearchParams();
  if (n) query.set("n", String(n));
  if (w) query.set("w", String(w));
  return query.size === 0 ? path : `${path}?${query}`;
}
