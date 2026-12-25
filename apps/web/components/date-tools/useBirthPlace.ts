"use client";

import { useState } from "react";

import { useCities, type CityList } from "@/components/place/useCities";
import type { AppLocale } from "@/i18n/config";

import { placeValue } from "./BirthPlaceInput";

export interface BirthPlaceState {
  country: string;
  cities: CityList;
  /** 계산과 요약에 쓰는 출생지다. 도시 이름은 되도록 화면 언어로 적는다. */
  place: string;
  /** 처음 골라 둘 도시를 아직 몰라 계산을 미뤄야 하는 동안이다. */
  waiting: boolean;
  chooseCountry: (country: string) => void;
}

/**
 * 출생지의 나라와 도시다.
 * 한국어 화면은 한국 도시만 받고 비워 두면 서울 시각으로 계산한다. 다른 언어 화면은 개인 결과 폼처럼 나라를 고르고,
 * 도시를 고르지 않았으면 그 나라에서 가장 큰 도시를 쓴다. 한국 시각으로 몰래 계산하면 해외에서 태어난 사람의 기둥이 틀린다.
 */
export function useBirthPlace(locale: AppLocale, firstCountry: string, chosen: string): BirthPlaceState {
  const korean = locale === "ko";
  const [picked, setPicked] = useState(firstCountry);
  const [chosenCountry = "", chosenCity = ""] = chosen.split("|");
  const country = korean || chosenCountry === "" ? picked : chosenCountry;
  // 폼이 접혀도 받은 목록을 들고 있어야 인터넷이 끊긴 뒤에도 다른 도시를 고른다.
  const cities = useCities(locale, country);

  const listed = cities.status === "ready" ? cities.cities : [];
  const city = chosen === "" ? listed[0] : listed.find(({ id }) => String(id) === chosenCity);
  const place = korean || city === undefined ? chosen : placeValue(country, city);
  return { country, cities, place, waiting: !korean && place === "" && cities.status === "loading", chooseCountry: setPicked };
}
