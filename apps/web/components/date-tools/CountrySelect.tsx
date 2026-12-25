import type { JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { useCountryNames } from "@/components/place/BirthPlaceField";
import { FIELD_COMPACT_CLASS } from "@/components/ui/Field";
import type { AppLocale } from "@/i18n/config";

/** 나라 고르기다. 한국어 화면에는 그리지 않는다. */
export function CountrySelect({
  locale,
  label,
  country,
  onCountry,
  uxKey,
  id = "date-tool-country",
}: {
  locale: AppLocale;
  label: string;
  country: string;
  onCountry: (country: string) => void;
  uxKey?: string;
  /** 한 화면에 나라 칸이 둘이면 서로 다른 값을 준다. */
  id?: string;
}): JSX.Element {
  const countries = useCountryNames(locale, country);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`${KR_LABEL} mb-1 block`}>
        {label}
      </label>
      <select
        id={id}
        data-ux-key={uxKey}
        autoComplete="off"
        value={country}
        onChange={(event) => onCountry(event.target.value)}
        className={FIELD_COMPACT_CLASS}
      >
        {countries.map(({ code, name }) => (
          <option key={code} value={code} suppressHydrationWarning>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
