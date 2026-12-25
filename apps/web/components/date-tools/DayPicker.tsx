import { useRef, useState, type JSX } from "react";

import type { DateKey } from "@crossfate/engines/date-tools";

import { KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { FIELD_CLASS } from "@/components/ui/Field";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";
import { ILJIN_DAY_RANGE, isPickableDay, shiftDay } from "@/lib/date-tools/iljin-day";

import { dateToolKey, dateWords } from "./messages";

const key = (name: string) => dateToolKey("iljin", name);

/** 일진을 볼 날을 앞뒤로 옮기거나 날짜로 고른다. */
export function DayPicker({
  copy,
  day,
  today,
  onDay,
}: {
  copy: DateToolScreenCopy;
  day: DateKey;
  today: DateKey;
  onDay: (day: DateKey) => void;
}): JSX.Element {
  /** 치는 도중의 값이다. 바로 되돌리면 해를 네 자리까지 칠 수 없다. */
  const [typed, setTyped] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const words = copy.iljin;

  // 범위 밖으로 가는 걸음은 누를 수 없다. 오늘은 범위를 지나도 그대로 보인다.
  const step = (label: string, uxKey: string, to: DateKey) => (
    <button
      type="button"
      data-ux-key={key(uxKey)}
      disabled={!isPickableDay(to)}
      onClick={() => {
        setTyped(null);
        onDay(to);
      }}
      className={`${KR_SECONDARY_BUTTON} min-h-14 shrink-0 px-3 disabled:opacity-60`}
    >
      {label}
    </button>
  );

  const previous = step(words.previous, "day_previous", shiftDay(day, -1));
  // 단추 글이 긴 언어에서 한 줄에 셋을 놓으면 날짜가 잘린다.
  const oneRow = copy.locale === "ko";
  const field = (
    <input
      id="date-tool-iljin-day"
      data-ux-key={key("day_field")}
      type="date"
      autoComplete="off"
      min={ILJIN_DAY_RANGE.min}
      max={ILJIN_DAY_RANGE.max}
      value={typed ?? day}
      onChange={(event) => {
        const { value } = event.target;
        setTyped(value);
        if (isPickableDay(value) && value !== day) onDay(value);
      }}
      onBlur={() => setTyped(null)}
      className={oneRow ? FIELD_CLASS : `${FIELD_CLASS} col-span-2`}
    />
  );

  return (
    <div ref={box} tabIndex={-1} className="mt-4 space-y-2 outline-none">
      <label htmlFor="date-tool-iljin-day" className={`${KR_LABEL} block`}>
        {words.pick}
      </label>
      <div className={`grid gap-2 ${oneRow ? "grid-cols-[auto_minmax(0,1fr)_auto]" : "grid-cols-[repeat(2,minmax(0,1fr))]"}`}>
        {oneRow ? previous : field}
        {oneRow ? field : previous}
        {step(words.next, "day_next", shiftDay(day, 1))}
      </div>
      {day === today ? null : (
        <Button
          variant="link"
          uxKey={key("day_today")}
          onClick={() => {
            // 이 버튼은 오늘로 가면 사라진다. 초점이 문서 처음으로 튀지 않게 곁에 붙잡아 둔다.
            box.current?.focus({ preventScroll: true });
            onDay(today);
          }}
        >
          {words.backToToday}
        </Button>
      )}
      <p role="status" className="sr-only">
        {fmt(words.watching, { date: dateWords(copy.date, day).monthDayWeekday })}
      </p>
    </div>
  );
}
