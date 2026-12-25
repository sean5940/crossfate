/** 도시를 고르지 않은 사람의 자리를 그 나라에서 가장 큰 도시로 채운다. 요청에는 나라만 드러난다. */
import { placeValue } from "@/components/date-tools/BirthPlaceInput";
import { cityBaseUrl, type CityBase } from "@/lib/geo/place";
import { citiesOf } from "@/lib/geo/search";
import type { PairBirthDraft } from "@/lib/pair-match/input";

export async function filledPlace({ country, place }: Pick<PairBirthDraft, "country" | "place">): Promise<string> {
  if (place !== "") return place;
  const response = await fetch(cityBaseUrl(country));
  if (!response.ok) throw new Error(`${country} 의 도시 목록을 받지 못했다: ${response.status}`);
  const [largest] = citiesOf((await response.json()) as CityBase);
  if (largest === undefined) throw new Error(`${country} 에 도시가 없다`);
  return placeValue(country, largest);
}
