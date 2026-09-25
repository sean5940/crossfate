"use client";

import { useEffect, useState } from "react";

import type { Locale } from "@crossfate/narrate";

import { cityFileUrl, type CityFile } from "@/lib/geo/place";
import { citiesOf, type City } from "@/lib/geo/search";

export type CityList =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; cities: City[] };

/**
 * 고른 나라의 도시 목록을 내려받는다. 파일은 정적 자산이라 브라우저가 캐시한다.
 *
 * 받은 목록은 주소와 함께 둔다. 나라를 바꾸면 주소가 달라져서 새 목록이 올
 * 때까지 불러오는 중으로 보인다.
 */
export function useCities(locale: Locale, country: string): CityList {
  const url = cityFileUrl(locale, country);
  const [result, setResult] = useState<{ url: string; cities: City[] | null }>({
    url: "",
    cities: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<CityFile>;
      })
      .then((file) => setResult({ url, cities: citiesOf(file) }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ url, cities: null });
      });
    return () => controller.abort();
  }, [url]);

  if (result.url !== url) return { status: "loading" };
  return result.cities ? { status: "ready", cities: result.cities } : { status: "error" };
}
