/** 출생지가 한국인지, 비었는지, 해외인지 가른다. 갈래마다 시계를 읽는 법이 다르다. */

import { DEFAULT_LAT, DEFAULT_LON, type BirthInput } from "../types";

export interface KoreanBirthplace {
  /** GeoNames 도시 아이디. */
  id: string;
  lat: number;
  lon: number;
}

export type BirthplaceClass = "korea" | "empty" | "foreign";

/** 고른 도시가 없으면 `empty` 다. 좌표가 서울 기본값이어도 고른 것으로 보지 않는다. */
export function birthplaceClassOf(input: BirthInput): BirthplaceClass {
  if (input.place === undefined) return "empty";
  return input.place.country === "KR" ? "korea" : "foreign";
}

/** 한국에서 고른 도시와 그 좌표. 비었거나 해외면 null 이다. */
export function koreanBirthplaceOf(input: BirthInput): KoreanBirthplace | null {
  if (input.place === undefined || birthplaceClassOf(input) !== "korea") return null;
  return {
    id: String(input.place.city),
    lat: input.lat ?? DEFAULT_LAT,
    lon: input.lon ?? DEFAULT_LON,
  };
}

/** 고른 도시의 경도. 도시를 비웠거나 해외 도시인데 좌표가 없으면 null 이다. */
export function birthplaceLongitudeOf(input: BirthInput): number | null {
  const korean = koreanBirthplaceOf(input);
  if (korean !== null) return korean.lon;
  return input.place === undefined ? null : (input.lon ?? null);
}
