"use client";

// 변환, 10년치 표, 우리 집 날짜를 잇는 화면이다. 셈은 이 브라우저 안에서 끝나고 넣은 값은 서버·주소·분석 이벤트에 싣지 않는다.
import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";

import type { LeapRule, LunarDay } from "@crossfate/engines/anniversary";

import { standalone } from "@/components/date-tools/messages";
import { KR_BRAND, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { HeadingText } from "@/components/ui/HeadingText";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { fmt } from "@/i18n/format";
import { westernYear } from "@/lib/inputFormat";
import { EMPTY_INPUT, readInput, shownDay, type DateInput, type Way } from "@/lib/lunar/convert";
import { isInApp, lunarDevice, type LunarDevice } from "@/lib/lunar/device";
import { browserStores, readFamily, writeFamily, type HomeDate, type StoredFamily } from "@/lib/lunar/family";
import { eventsByYear, homeEvents, homeFeedDays, peopleCount, singleFeedDays } from "@/lib/lunar/schedule";
import { dayName, fullDate, lunarName, yearName, yearOf, type LunarWords } from "@/lib/lunar/words";
import { comingLeapYear, tenYears, type TenYears as Years } from "@/lib/lunar/years";

import { ConvertCard } from "./ConvertCard";
import { LeapRuleChoices } from "./FamilyForm";
import { FamilySection } from "./FamilySection";
import { InAppNote, PhoneButton } from "./PhoneBlock";
import { PrintSheet } from "./PrintSheet";
import { TenYears } from "./TenYears";
import { lunarKey } from "./keys";

const subscribeNothing = () => () => {};

/** 서버는 어느 기기인지 모른다. 첫 그림을 맞춘 뒤에 안다. */
function useDevice(): LunarDevice | null {
  return useSyncExternalStore(
    subscribeNothing,
    () => lunarDevice(navigator.userAgent, navigator.maxTouchPoints),
    () => null,
  );
}

/** 표에서 눈에 띄는 해를 풀어 적는다. */
function tableNotes(words: LunarWords, day: LunarDay, { panels }: Years, today: string): readonly string[] {
  const { ten } = words.tool;
  const all = panels.flatMap(({ days }) => days);
  const missing = panels.filter(({ days }) => days.length === 0).map(({ year }) => yearName(words, year));
  const chineseDates = all.flatMap(({ chineseDate }) => (chineseDate === null ? [] : [fullDate(words, chineseDate)]));
  const leapYear = day.leap ? comingLeapYear(day.month, today) : null;
  return [
    ...(day.leap ? [leapYear === null ? fmt(ten.noLeap, { m: day.month }) : fmt(ten.nextLeap, { m: day.month, year: yearOf(words, leapYear) })] : []),
    ...(all.some(({ clamped }) => clamped) ? [ten.clampedNote] : []),
    ...(missing.length > 0 ? [fmt(ten.missing, { years: missing.join(ten.comma) })] : []),
    ...(chineseDates.length > 0 ? [fmt(ten.chinese, { dates: chineseDates.join(ten.comma) })] : []),
  ];
}

export function LunarTool({
  words,
  today,
  path,
  pageUrl,
  hero,
}: {
  words: LunarWords;
  /** 한국 시각의 오늘이다. 서버가 정해 첫 그림이 어긋나지 않는다. */
  today: string;
  /** 언어 접두어가 붙은 이 쪽 주소다. 넣은 값은 붙이지 않는다. */
  path: string;
  /** 달력 일정의 메모에 적는 주소다. */
  pageUrl: string;
  hero: ReactNode;
}): JSX.Element {
  const { ten, phone, family: familyCopy, print } = words.tool;
  const device = useDevice();
  const [input, setInput] = useState<DateInput>(EMPTY_INPUT);
  const [way, setWay] = useState<Way>("lunar");
  const [leapRule, setLeapRule] = useState<LeapRule>("plain");
  const [{ dates: family, keep }, setStored] = useState<StoredFamily>({ dates: [], keep: false });
  const [form, setForm] = useState<{ key: number; start: LunarDay | null; rule: LeapRule } | null>(null);
  const nextId = useRef(0);

  const start = useEffectEvent(() => {
    const stored = readFamily(browserStores());
    nextId.current = stored.dates.length;
    setStored(stored);
  });
  // eslint-disable-next-line react-hooks/set-state-in-effect -- 브라우저 저장소는 서버에 없어 첫 그림을 맞춘 뒤에야 읽는다
  useEffect(() => start(), []);

  function store(next: StoredFamily) {
    setStored(next);
    writeFamily(browserStores(), next);
  }

  const reading = useMemo(() => readInput({ ...input, year: westernYear(input.year, words.locale) }), [input, words.locale]);
  const { day, chosen } = useMemo(() => shownDay(reading, way), [reading, way]);
  const rule = useMemo(() => ({ leapRule: day.leap ? leapRule : "plain", eve: false }) as const, [day, leapRule]);
  const years = useMemo(() => tenYears(day, rule, today), [day, rule, today]);
  const events = useMemo(() => homeEvents(family, today), [family, today]);
  const byYear = useMemo(() => eventsByYear(events, today), [events, today]);
  const feedDays = useMemo(
    () => (family.length > 0 ? homeFeedDays(words, events, today) : singleFeedDays(words, day, rule, today)),
    [words, family, events, day, rule, today],
  );

  const openForm = () => setForm((current) => ({ key: (current?.key ?? 0) + 1, start: chosen ? day : null, rule: rule.leapRule }));
  const count =
    family.length > 0
      ? fmt(phone.countFamily, { people: phone.people[peopleCount(family) - 1] ?? "", n: feedDays.length })
      : fmt(phone.countOne, { lunar: lunarName(words, day), n: feedDays.length });
  const inApp = device !== null && isInApp(device);
  const phoneButton = inApp ? null : <PhoneButton words={words} device={device} days={feedDays} count={count} pageUrl={pageUrl} />;
  const notes = tableNotes(words, day, years, today);

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <PatchGrid columns={1} className="min-[1100px]:grid-cols-[minmax(0,336fr)_minmax(0,560fr)]">
          {hero}
          <Patch tone="kr-saemosi" className="max-[599px]:px-3.5 max-[599px]:py-3">
            <ConvertCard
              words={words}
              input={input}
              reading={reading}
              way={way}
              onInput={(next) => {
                setInput(next);
                setWay("lunar");
              }}
              onWay={setWay}
            />
          </Patch>
        </PatchGrid>

        <section aria-labelledby="lunar-ten">
          <h2 id="lunar-ten" className={`${KR_BRAND} mb-2`}>
            <HeadingText text={chosen ? standalone(fmt(ten.title, { lunar: lunarName(words, day) })) : ten.chuseok} locale={words.locale} />
          </h2>
          {years.leftover.map(({ date }) => (
            <p key={date} className={`${KR_LABEL} mb-2`}>
              {fmt(ten.leftover, { date: dayName(words, date) })}
            </p>
          ))}
          <TenYears words={words} panels={years.panels} labelledBy="lunar-ten" />
          {notes.map((note) => (
            <p key={note} className={`${KR_LABEL} mt-2 max-w-[640px]`}>
              {note}
            </p>
          ))}
          {day.leap ? (
            <div className="mt-4 max-w-[560px]">
              <LeapRuleChoices words={words} value={leapRule} uxKey={lunarKey("leap_rule")} onChange={setLeapRule} />
            </div>
          ) : null}
          {device === null ? null : (
            <div className="mt-5 empty:hidden">
              <InAppNote words={words} device={device} path={path} />
            </div>
          )}
          {family.length > 0 ? null : (
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-end gap-3 min-[1100px]:grid-cols-2 min-[1100px]:items-start min-[1100px]:gap-8">
              {phoneButton}
              <button type="button" onClick={openForm} data-ux-key={lunarKey("open_form")} className={`${KR_SECONDARY_BUTTON} max-w-[560px] min-h-14! min-[1100px]:mt-[30px]`}>
                <KrIcon name="add" size={20} />
                {familyCopy.open}
              </button>
            </div>
          )}
        </section>
      </div>

      <FamilySection
        words={words}
        family={family}
        keep={keep}
        events={events}
        years={byYear}
        today={today}
        path={path}
        form={form}
        phone={phoneButton}
        canPrint={!inApp}
        onOpenForm={openForm}
        onAdd={(date: Omit<HomeDate, "id">) => store({ dates: [...family, { ...date, id: nextId.current++ }], keep })}
        onRemove={(id) => store({ dates: family.filter((home) => home.id !== id), keep })}
        onKeep={(on) => store({ dates: family, keep: on })}
        onClear={() => store({ dates: [], keep: false })}
      />
      {family.length > 0 ? <PrintSheet words={words} family={family} years={byYear} footer={print.footer} /> : null}
    </>
  );
}
