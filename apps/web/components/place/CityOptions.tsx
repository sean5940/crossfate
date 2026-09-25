"use client";

import type { City } from "@/lib/geo/search";

interface Props {
  id: string;
  matches: City[];
  active: number;
  emptyLabel: string;
  onChoose: (city: City) => void;
}

/** 도시 칸 아래에 펼쳐지는 찾기 결과. */
export function CityOptions({ id, matches, active, emptyLabel, onChoose }: Props) {
  return (
    <ul
      id={id}
      role="listbox"
      className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-xl border border-[var(--color-line)] bg-[var(--color-card)] py-1 shadow-xl"
    >
      {matches.length === 0 && (
        <li className="px-4 py-3 text-[13px] text-[var(--color-muted)]">{emptyLabel}</li>
      )}
      {matches.map((c, i) => (
        <li
          key={c.id}
          id={`${id}-${c.id}`}
          role="option"
          aria-selected={i === active}
          // 누르는 순간 칸이 포커스를 잃어 목록이 닫히지 않게 막는다.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChoose(c)}
          className={`cursor-pointer px-4 py-2.5 text-[14px] ${
            i === active ? "bg-[var(--color-gold)]/12 text-[var(--color-gold)]" : ""
          }`}
        >
          {c.name}
          {c.admin && c.admin !== c.name && (
            <span className="ml-2 text-[12px] text-[var(--color-muted)]">{c.admin}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
