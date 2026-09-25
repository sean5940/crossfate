import type { BirthInput } from "@crossfate/engines";
import type { Locale } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";
import { formatUtcOffset } from "@/lib/geo/zone";

interface Props {
  input: BirthInput;
  locale: Locale;
  t: UiMessages["result"];
}

/**
 * 계산 근거에 붙이는 출생지 줄.
 *
 * 어느 도시의 몇 시 기준으로 셌는지 밝힌다. 서머타임을 뺐으면 그 사실도 적는다.
 * 출생지를 받기 전에 만든 결과에는 나오지 않는다.
 */
export function BirthPlaceRow({ input, locale, t }: Props) {
  const place = input.place;
  if (!place) return null;

  const country = new Intl.DisplayNames([locale], { type: "region" }).of(place.country);
  const parts = [place.name, country, formatUtcOffset(input.tzOffsetMinutes ?? 0)];

  const dst = input.dstMinutes ?? 0;
  if (dst) {
    const amount = dst % 60 === 0 ? fmt(t.hours, { n: dst / 60 }) : fmt(t.minutes, { n: dst });
    parts.push(fmt(t.placeDst, { amount }));
  }

  return (
    <div className="flex items-baseline gap-3 rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-2.5">
      <span className="w-20 shrink-0 text-[12px] text-[var(--color-muted)]">{t.placeLabel}</span>
      <span className="text-[13px]">{parts.filter(Boolean).join(" · ")}</span>
    </div>
  );
}
