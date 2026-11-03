/**
 * 한국어가 아닌 로캘로 열린 그룹 주소를 한국어 주소로 옮길 때 쓰는 이동 주소를 만든다.
 * 그룹 페이지와 들어오기 페이지가 같이 쓰는 순수 함수라 저장소나 Next 런타임이 필요 없다.
 */

export type GroupRedirectSearchParams = Record<string, string | string[] | undefined>;

/**
 * 쿼리는 값이 있는 것만 원래 순서대로 이어 붙인다.
 * 배열은 값마다 같은 이름으로 한 번씩 붙인다. 빈 문자열과 undefined 는 뺀다.
 * 쿼리가 하나도 남지 않으면 `?` 도 붙이지 않는다.
 */
export function koreanGroupRedirectPath(
  groupId: string,
  page: "group" | "join",
  searchParams?: GroupRedirectSearchParams,
): string {
  const base = page === "join" ? `/ko/group/${groupId}/join` : `/ko/group/${groupId}`;
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(searchParams ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined && item !== "") query.append(name, item);
    }
  }
  const text = query.toString();
  return text === "" ? base : `${base}?${text}`;
}
