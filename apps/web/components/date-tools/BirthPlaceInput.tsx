"use client";

import { useMemo, useState, type JSX, type KeyboardEvent } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { CityOptions } from "@/components/place/CityOptions";
import type { CityList } from "@/components/place/useCities";
import { FIELD_COMPACT_CLASS } from "@/components/ui/Field";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { searchCities, type City } from "@/lib/geo/search";

import { placeName } from "./messages";

/** 화면에 도시 칸이 하나뿐일 때의 아이디다. */
const ONLY_ID = "date-tool-place";

/** 고른 도시를 탭 저장소와 계산이 읽는 한 줄로 잇는다. */
export function placeValue(country: string, city: City): string {
  return [country, city.id, city.name, city.lat, city.lon, city.tz].join("|");
}

/**
 * 출생지의 도시 칸이다. 목록에서 골라야 값이 찬다.
 * `clearable` 이면 글을 고칠 때 고른 곳이 풀려 비워 둘 수 있다. 아니면 새로 고를 때까지 앞서 고른 도시를 지킨다.
 */
export function BirthPlaceInput({
  copy,
  list,
  country,
  value,
  clearable,
  onChange,
  uxKey,
  id = ONLY_ID,
}: {
  copy: Pick<DateToolScreenCopy["birth"], "place" | "placeExample" | "cityEmpty" | "cityLoading" | "cityError">;
  list: CityList;
  country: string;
  value: string;
  clearable: boolean;
  onChange: (place: string) => void;
  uxKey: string;
  /** 한 화면에 도시 칸이 둘이면 서로 다른 값을 준다. */
  id?: string;
}): JSX.Element {
  const optionsId = `${id}-options`;
  /** 찾는 중인 글이다. null 이면 고른 도시 이름을 보인다. */
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const cities = list.status === "ready" ? list.cities : null;
  const matches = useMemo(() => (cities && query ? searchCities(cities, query) : []), [cities, query]);
  const open = Boolean(query) && cities !== null;

  function choose(city: City) {
    onChange(placeValue(country, city));
    setQuery(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 글자를 조합하는 중의 키는 글자를 맺는 것이라 도시 고르기로 세지 않는다.
    if (!open || event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, matches.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      // 목록이 열려 있을 때 엔터는 폼을 보내지 않고 도시를 고른다.
      event.preventDefault();
      const city = matches[active];
      if (city) choose(city);
    } else if (event.key === "Escape") {
      setQuery(null);
    }
  }

  const activeCity = open ? matches[active] : undefined;
  // 비워 둘 수 없는 화면에서는 목록을 받지 못한 것이 계산 기준을 바꾸므로 찾기 전에도 알린다.
  const noticeOpen = list.status !== "ready" && (clearable ? Boolean(query) : Boolean(query) || value === "");
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`${KR_LABEL} mb-1 block`}>
        {copy.place}
      </label>
      <div className="relative">
        <input
          id={id}
          data-ux-key={uxKey}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={optionsId}
          aria-activedescendant={activeCity ? `${optionsId}-${activeCity.id}` : undefined}
          autoComplete="off"
          placeholder={copy.placeExample}
          value={query ?? placeName(value)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            if (clearable) onChange("");
          }}
          // 고르지 않고 떠나면 찾던 글을 지운다. 남겨 두면 곳을 고른 것처럼 보인다.
          onBlur={() => setQuery(null)}
          onKeyDown={onKeyDown}
          className={FIELD_COMPACT_CLASS}
        />
        {open ? (
          <CityOptions
            id={optionsId}
            matches={matches}
            active={active}
            emptyLabel={copy.cityEmpty}
            onChoose={choose}
          />
        ) : null}
      </div>
      {noticeOpen ? (
        <p role="status" className={`${KR_CAPTION} mt-1.5 text-(--kr-text-muted)`}>
          {list.status === "loading" ? copy.cityLoading : copy.cityError}
        </p>
      ) : null}
    </div>
  );
}
