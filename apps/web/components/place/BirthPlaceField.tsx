"use client";

import { useMemo, useState, useSyncExternalStore, type KeyboardEvent } from "react";

import type { Locale } from "@crossfate/narrate";

import { useI18n } from "@/i18n/client";
import { COUNTRIES } from "@/lib/geo/place";
import { searchCities, type City } from "@/lib/geo/search";

import { CityOptions } from "./CityOptions";
import { useCities } from "./useCities";

const FIELD =
  "h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-3 text-[15px] outline-none focus:border-[var(--color-gold)]/60 disabled:opacity-40";

/**
 * 나라 이름 목록.
 *
 * 나라 이름은 런타임이 언어별로 갖고 있다. 서버와 브라우저의 이름이 조금씩 달라서
 * 서버는 골라 둔 나라 하나만 그리고 전체 목록은 화면이 뜬 뒤에 채운다.
 */
function useCountryNames(locale: Locale, selected: string) {
  // 서버와 첫 그리기에서는 false, 화면이 뜬 뒤에는 true 다.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: "region" });
    const codes = mounted ? COUNTRIES : [selected];
    return codes
      .map((code) => ({ code, name: names.of(code) ?? code }))
      .sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [locale, mounted, selected]);
}

export function BirthPlaceField({ defaultCountry, uxKey }: { defaultCountry: string; uxKey?: string }) {
  const { locale, t: messages } = useI18n();
  const t = messages.birthForm;
  const [country, setCountry] = useState(defaultCountry);
  const countries = useCountryNames(locale, country);
  const list = useCities(locale, country);

  const [picked, setPicked] = useState<{ country: string; city: City } | null>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // 이 나라에서 고른 도시가 없으면 가장 큰 도시를 골라 둔다. 고르지 않고 넘어가도 계산이 된다.
  const city =
    list.status !== "ready"
      ? null
      : picked?.country === country
        ? picked.city
        : (list.cities[0] ?? null);

  const cities = list.status === "ready" ? list.cities : null;
  const matches = useMemo(() => (cities ? searchCities(cities, query) : []), [cities, query]);

  function choose(c: City) {
    setPicked({ country, city: c });
    setQuery("");
    setOpen(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      // 목록이 열려 있을 때 엔터는 폼을 보내지 않고 도시를 고른다.
      e.preventDefault();
      const c = matches[active];
      if (c) choose(c);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  }

  const loading = list.status === "loading";

  return (
    <div data-ux-key={uxKey}>
      <span className="block text-[13px] font-semibold text-[var(--color-text)]">{t.place}</span>
      <div className="mt-2 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
        <select
          aria-label={t.country}
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className={FIELD}
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code} suppressHydrationWarning>
              {c.name}
            </option>
          ))}
        </select>

        <div className="relative">
          <input
            type="text"
            role="combobox"
            aria-label={t.city}
            aria-expanded={open}
            aria-controls="birth-city-options"
            aria-activedescendant={open && matches[active] ? `birth-city-options-${matches[active]!.id}` : undefined}
            autoComplete="off"
            disabled={loading}
            value={open ? query : (city?.name ?? "")}
            placeholder={loading ? t.cityLoading : t.cityPlaceholder}
            onFocus={() => {
              setQuery("");
              setActive(0);
              setOpen(true);
            }}
            onBlur={() => setOpen(false)}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={onKeyDown}
            className={FIELD}
          />
          {open && list.status === "ready" && (
            <CityOptions
              id="birth-city-options"
              matches={matches}
              active={active}
              emptyLabel={t.cityEmpty}
              onChoose={choose}
            />
          )}
        </div>
      </div>

      {/* 계산은 서버가 한다. 고른 도시의 좌표와 시간대를 함께 보낸다. */}
      {city && (
        <>
          <input type="hidden" name="placeCountry" value={country} />
          <input type="hidden" name="placeCity" value={city.id} />
          <input type="hidden" name="placeName" value={city.name} />
          <input type="hidden" name="placeLat" value={city.lat} />
          <input type="hidden" name="placeLon" value={city.lon} />
          <input type="hidden" name="placeTz" value={city.tz} />
        </>
      )}

      <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
        {city?.admin && city.admin !== city.name ? `${city.admin} · ` : ""}
        {t.placeNote}
      </p>
      <p className="mt-1 text-[11px] text-[var(--color-muted)]/70">{t.placeSource}</p>
    </div>
  );
}
