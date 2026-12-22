import { calculationBasisNotice } from "@crossfate/narrate";
import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";

/** 계산 기준 안내. 아직 어느 화면에도 넣지 않았다. */
export function CalculationBasisNotice({ locale }: { locale: AppLocale }): JSX.Element {
  const notice = calculationBasisNotice(locale);
  return (
    <section data-calc-basis className="space-y-2 border-t border-[var(--color-line)] pt-3">
      <h2 className="text-sm font-bold break-keep text-[var(--color-text)]">{notice.title}</h2>
      <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--color-muted)]">
        {notice.items.map(({ id, text }) => (
          <li key={id} data-basis-item={id}>
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}
