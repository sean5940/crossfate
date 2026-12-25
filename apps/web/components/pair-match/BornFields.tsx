"use client";

/** 한 사람이 태어난 나라와 도시다. 이 칸이 열릴 때 그 나라의 도시 목록을 받는다. */
import { useId, type JSX } from "react";

import { BirthPlaceInput } from "@/components/date-tools/BirthPlaceInput";
import { CountrySelect } from "@/components/date-tools/CountrySelect";
import { useBirthPlace } from "@/components/date-tools/useBirthPlace";
import type { PairToolCopy } from "@/content/pair-match/types";
import type { MatchPageLocale } from "@/i18n/match-page-locales";
import type { PairBirthDraft } from "@/lib/pair-match/input";

import type { Seat } from "./PersonFields";

export function BornFields({
  locale,
  seat,
  copy,
  draft,
  uxKey,
  onChange,
}: {
  locale: MatchPageLocale;
  seat: Seat;
  copy: NonNullable<PairToolCopy["born"]>;
  draft: PairBirthDraft;
  uxKey: (name: string) => string;
  onChange: (part: Partial<PairBirthDraft>) => void;
}): JSX.Element {
  const id = useId();
  const { country, cities, place, chooseCountry } = useBirthPlace(locale, draft.country, draft.place);
  return (
    <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
      <CountrySelect
        id={`${id}-country`}
        locale={locale}
        label={copy.country[seat]}
        country={country}
        uxKey={uxKey("country")}
        onCountry={(next) => {
          chooseCountry(next);
          onChange({ country: next, place: "" });
        }}
      />
      <BirthPlaceInput
        id={`${id}-city`}
        copy={{ ...copy, place: copy.city[seat], placeExample: copy.cityExample }}
        list={cities}
        country={country}
        value={place}
        clearable={false}
        uxKey={uxKey("city")}
        onChange={(next) => onChange({ place: next })}
      />
    </div>
  );
}
