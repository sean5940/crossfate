"use client";

import { useEffect, useState } from "react";

import type { Locale } from "@crossfate/narrate";

import { cityBaseUrl, cityNamesUrl, type CityBase, type CityNames } from "@/lib/geo/place";
import { citiesOf, type City } from "@/lib/geo/search";

export type CityList =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; cities: City[] };

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(String(res.status));
  return res.json() as Promise<T>;
}

/**
 * 고른 나라의 도시 목록을 내려받는다. 파일은 정적 자산이라 브라우저가 캐시한다.
 *
 * 공통 파일(좌표·영어 이름)과 언어 파일(그 언어 이름)을 함께 받는다. 언어 파일을
 * 받지 못하면 영어 이름으로 보여 준다. 받은 목록은 나라·언어 열쇠와 함께 두어서
 * 나라를 바꾸면 새 목록이 올 때까지 불러오는 중으로 보인다.
 */
export function useCities(locale: Locale, country: string): CityList {
  const key = `${locale}/${country}`;
  const [result, setResult] = useState<{ key: string; cities: City[] | null }>({
    key: "",
    cities: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([
      getJson<CityBase>(cityBaseUrl(country), signal),
      getJson<CityNames>(cityNamesUrl(locale, country), signal).catch(() => undefined),
    ])
      .then(([base, names]) => setResult({ key, cities: citiesOf(base, names) }))
      .catch(() => {
        if (!signal.aborted) setResult({ key, cities: null });
      });
    return () => controller.abort();
  }, [key, locale, country]);

  if (result.key !== key) return { status: "loading" };
  return result.cities ? { status: "ready", cities: result.cities } : { status: "error" };
}
