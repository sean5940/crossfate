"use client";

import { useMemo, useState, type JSX, type KeyboardEvent } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { CityOptions } from "@/components/place/CityOptions";
import type { CityList } from "@/components/place/useCities";
import { FIELD_CLASS } from "@/components/ui/Field";
import { searchCities, type City } from "@/lib/geo/search";

import { placeName } from "./messages";

const INPUT_ID = "date-tool-place";
const OPTIONS_ID = "date-tool-place-options";

/** 비워 둘 수 있는 출생지 칸이다. 글을 고치면 고른 곳이 풀리고 목록에서 골라야 다시 찬다. */
export function BirthPlaceInput({
  list,
  value,
  onChange,
  uxKey,
}: {
  list: CityList;
  value: string;
  onChange: (place: string) => void;
  uxKey: string;
}): JSX.Element {
  /** 찾는 중인 글이다. null 이면 고른 도시 이름을 보인다. */
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const cities = list.status === "ready" ? list.cities : null;
  const matches = useMemo(() => (cities && query ? searchCities(cities, query) : []), [cities, query]);
  const open = Boolean(query) && cities !== null;

  function choose(city: City) {
    onChange(["KR", city.id, city.name, city.lat, city.lon, city.tz].join("|"));
    setQuery(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글을 조합하는 중의 키는 글자를 맺는 것이라 도시 고르기로 세지 않는다.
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
  return (
    <div className="min-w-0">
      <label htmlFor={INPUT_ID} className={`${KR_LABEL} mb-1.5 block`}>
        태어난 곳 (선택)
      </label>
      <div className="relative">
        <input
          id={INPUT_ID}
          data-ux-key={uxKey}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={OPTIONS_ID}
          aria-activedescendant={activeCity ? `${OPTIONS_ID}-${activeCity.id}` : undefined}
          autoComplete="off"
          placeholder="예: 서울"
          value={query ?? placeName(value)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            onChange("");
          }}
          // 고르지 않고 떠나면 찾던 글을 지운다. 남겨 두면 곳을 고른 것처럼 보인다.
          onBlur={() => setQuery(null)}
          onKeyDown={onKeyDown}
          className={FIELD_CLASS}
        />
        {open ? (
          <CityOptions
            id={OPTIONS_ID}
            matches={matches}
            active={active}
            emptyLabel="찾는 도시가 없어요. 가까운 큰 도시를 골라 주세요."
            onChoose={choose}
          />
        ) : null}
      </div>
      {query && list.status !== "ready" ? (
        <p role="status" className={`${KR_CAPTION} mt-1.5 text-(--kr-text-muted)`}>
          {list.status === "loading"
            ? "도시 목록을 불러오는 중이에요."
            : "도시 목록을 불러오지 못했어요. 비워 두어도 볼 수 있어요."}
        </p>
      ) : null}
    </div>
  );
}
