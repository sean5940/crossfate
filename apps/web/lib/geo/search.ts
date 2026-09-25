/**
 * 도시 목록 풀기와 찾기.
 *
 * 화면에서 글자를 칠 때마다 부르므로 비교용 글자는 목록을 풀 때 한 번만 만든다.
 */

import type { CityFile } from "./place";

export interface City {
  id: number;
  lat: number;
  lon: number;
  tz: string;
  name: string;
  /** 도·주 같은 1단계 행정구역. 없으면 빈 문자열이다. */
  admin: string;
  /** 비교용으로 접은 이름, 영어 이름, 행정구역. */
  keys: [string, string, string];
}

/**
 * 대소문자와 악센트를 무시하려고 글자를 접는다.
 *
 * 한글은 자모로 풀려서 "서우"로도 "서울"을 찾는다.
 */
export function fold(s: string): string {
  return s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function citiesOf(file: CityFile): City[] {
  return file.cities.map(([id, lat, lon, tzi, ai, name, en]) => {
    const admin = ai >= 0 ? (file.admin[ai] ?? "") : "";
    return {
      id,
      lat,
      lon,
      tz: file.tz[tzi]!,
      name,
      admin,
      keys: [fold(name), fold(en ?? ""), fold(admin)],
    };
  });
}

/**
 * 친 글자로 도시를 찾는다.
 *
 * 이름이 그 글자로 시작하는 도시를 먼저 보여 준다. 나머지는 이름이나 행정구역
 * 어딘가에 그 글자가 든 도시다. 목록이 인구 순이라 각 무리 안에서는 큰 도시가
 * 앞에 온다.
 */
export function searchCities(cities: City[], query: string, limit = 8): City[] {
  const q = fold(query);
  if (!q) return cities.slice(0, limit);

  const head: City[] = [];
  const rest: City[] = [];
  for (const c of cities) {
    const [name, en, admin] = c.keys;
    if (name.startsWith(q) || en.startsWith(q)) {
      head.push(c);
      if (head.length >= limit) break;
    } else if (rest.length < limit && (name.includes(q) || en.includes(q) || admin.includes(q))) {
      rest.push(c);
    }
  }
  return [...head, ...rest].slice(0, limit);
}
