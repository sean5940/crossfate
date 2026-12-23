/**
 * 지난 기간 목록이다 (ADR-0006 6절 `PastPeriodList`).
 * `items` 가 비면 null 을 돌려주고, 고른 항목(`selected` 와 `periodKey` 가 같은 것)에만 `aria-current="true"` 를 단다.
 * 컨테이너·머리말·항목 Key 는 화면마다 다르다. 01 은 `past_weeks`·`past_week_item`, 03·07 은 `past_years`·`past_year_item` 이다.
 */

import { AREA_CLASS, AREA_TITLE_CLASS } from "./area-style";
import { fcKeyAttr } from "./ux-key";

export interface PastPeriodListProps {
  screen: "01" | "03" | "07";
  heading: string;
  items: ReadonlyArray<{ periodKey: string; label: string; href: string }>;
  selected?: string;
}

export function PastPeriodList({ screen, heading, items, selected }: PastPeriodListProps) {
  if (items.length === 0) return null;
  const unit = screen === "01" ? "week" : "year";
  return (
    <section className={AREA_CLASS} {...fcKeyAttr(screen, `past_${unit}s`)}>
      <h3 className={AREA_TITLE_CLASS}{...fcKeyAttr(screen, `past_${unit}s_heading`)}>
        {heading}
      </h3>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.periodKey}>
            <a
              href={item.href}
              aria-current={item.periodKey === selected ? "true" : undefined}
              className="flex min-h-12 items-center rounded-[4px] border border-(--kr-text-muted) px-4 text-[15px] leading-[22px] break-keep aria-[current=true]:border-(--kr-text) aria-[current=true]:bg-(--kr-piece-2) aria-[current=true]:font-bold"
              {...fcKeyAttr(screen, `past_${unit}_item`)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
