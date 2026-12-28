"use client";

/** 새해나 설까지 남은 시간이다. 보는 사람의 시계로 세고, 켜 둔 탭에서 해가 바뀌면 `onNewYear` 를 한 번 부른다. */
import { useEffect, useEffectEvent, useState, type JSX } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import type { BellPlayCopy } from "@/content/bell";
import { fillBell } from "@/lib/bell/fill";
import { bellClock, crossedNewYear, type BellClock as Clock, type CalendarDay } from "@/lib/bell/when";

const two = (n: number) => String(n).padStart(2, "0");

function clockText(clock: Clock, copy: BellPlayCopy["clock"]): string {
  switch (clock.kind) {
    case "final":
      return fillBell(copy.eve, { time: `00:00:${two(clock.seconds)}` });
    case "eve":
      return fillBell(copy.eve, { time: [clock.hours, clock.minutes, clock.seconds].map(two).join(":") });
    case "newYear":
      return fillBell(copy.newYear, { days: String(clock.days), hours: String(clock.hours) });
    case "firstDay":
      return copy.firstDay;
    case "lunar":
      return fillBell(copy.lunar, { days: String(clock.days) });
    case "lunarToday":
      return copy.lunarToday;
    case "wishes":
      return clock.days === 0 ? copy.wishesToday : fillBell(copy.wishes, { days: String(clock.days) });
    case "nextEve":
      return fillBell(copy.nextEve, { days: String(clock.days) });
  }
}

export function BellClock({
  copy,
  lunarNewYears,
  wishesUntil,
  onNewYear,
  onFinal,
}: {
  copy: BellPlayCopy["clock"];
  lunarNewYears: readonly CalendarDay[];
  wishesUntil: CalendarDay | null;
  onNewYear(): void;
  /** 마지막 10초의 숫자다. 해가 막 바뀌면 0 이고 그 밖의 때는 null 이다. */
  onFinal(seconds: number | null): void;
}): JSX.Element {
  const [clock, setClock] = useState<Clock | null>(null);
  const crossed = useEffectEvent(onNewYear);
  const counted = useEffectEvent(onFinal);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let previous = new Date();
    const update = () => {
      const now = new Date();
      if (crossedNewYear(previous, now)) crossed();
      previous = now;
      const next = bellClock(now, lunarNewYears, wishesUntil);
      setClock(next);
      counted(next.kind === "final" ? next.seconds : next.kind === "firstDay" && next.fresh ? 0 : null);
      // 초가 바뀌는 때에 맞춰 다시 본다.
      timer = setTimeout(update, 1010 - now.getMilliseconds());
    };
    timer = setTimeout(update, 0);
    return () => clearTimeout(timer);
  }, [lunarNewYears, wishesUntil]);

  return (
    // 0시에 줄이 늘어 치는 단추가 밀리지 않게 인사는 한 줄로 둔다.
    <p className={`${KR_LABEL} min-h-[22px] tabular-nums text-(--kr-text-muted) ${clock?.kind === "firstDay" ? "whitespace-nowrap" : ""}`}>
      {clock === null ? null : clockText(clock, copy)}
    </p>
  );
}
