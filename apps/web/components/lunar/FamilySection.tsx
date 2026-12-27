"use client";

import { useEffect, useId, useRef, useState, type JSX, type ReactNode } from "react";

import type { LeapRule, LunarDay } from "@crossfate/engines/anniversary";

import { standalone } from "@/components/date-tools/messages";
import { DdiGreetingSend } from "@/components/newyear/DdiGreetingSend";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { FIELD_COMPACT_CLASS } from "@/components/ui/Field";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { fmt } from "@/i18n/format";
import { FAMILY_MAX, type HomeDate } from "@/lib/lunar/family";
import type { EventYear, HomeEvent } from "@/lib/lunar/schedule";
import { dayName, eventTitle, fullDayName, lunarName, occurrenceNotes, yearName, yearOf, type LunarWords } from "@/lib/lunar/words";

import { LeapCheck } from "./ConvertCard";
import { FamilyForm } from "./FamilyForm";
import { lunarKey } from "./keys";

function rulesOf({ tool: { family } }: LunarWords, { kind, eve, leap, leapRule }: HomeDate): readonly string[] {
  return [...(kind === "jesa" && eve ? [family.rules.eve] : []), ...(leap ? [family.rules[leapRule]] : [])];
}

function HomeRow({ words, home, next, onRemove }: { words: LunarWords; home: HomeDate; next: string | undefined; onRemove: () => void }): JSX.Element {
  const { family } = words.tool;
  const title = eventTitle(words, home);
  return (
    <li className="flex items-start gap-2 border-b border-(--kr-seam-line) py-3">
      <div className="min-w-0 flex-1">
        <p className={`${KR_BODY} font-bold [overflow-wrap:anywhere]`}>{title}</p>
        <p className={KR_LABEL}>{standalone([lunarName(words, home), ...rulesOf(words, home)].join(words.tool.ten.comma))}</p>
        {next === undefined ? null : <p className={KR_CAPTION}>{fmt(family.next, { date: fullDayName(words, next) })}</p>}
      </div>
      <button type="button" data-home-remove="" onClick={onRemove} aria-label={fmt(family.remove, { title })} data-ux-key={lunarKey("remove")} className="flex size-12 shrink-0 items-center justify-center rounded-[4px]">
        <KrIcon name="close" size={20} />
      </button>
    </li>
  );
}

function YearList({ words, years }: { words: LunarWords; years: readonly EventYear[] }): JSX.Element {
  const { family, event } = words.tool;
  return (
    <div data-ux-key={lunarKey("year_list")} className="border-t border-(--kr-seam-line)">
      {years.map(({ year, events }, index) => (
        <details key={year} open={index === 0} className="group border-b border-(--kr-seam-line)">
          <summary className={`${KR_BODY} flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden`}>
            {fmt(family.yearTitle, { year: yearOf(words, year), n: events.length })}
            <KrIcon name="down" size={20} className="group-open:rotate-180" />
          </summary>
          {events.length === 0 ? <p className={`${KR_LABEL} pb-3`}>{family.none}</p> : null}
          <ul className="pb-3">
            {events.map(({ home, twin, found }) => {
              const notes = occurrenceNotes(words, home, found);
              return (
                <li key={`${home.id}-${twin}-${found.date}`} className={`${KR_LABEL} py-1.5 [overflow-wrap:anywhere]`}>
                  {fmt(event.line, { date: dayName(words, found.date), title: eventTitle(words, home), lunar: lunarName(words, home) })}
                  {notes.map((note) => (
                    <span key={note} className={`${KR_CAPTION} block`}>
                      {note}
                    </span>
                  ))}
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </div>
  );
}

function SendYear({ words, years, path }: { words: LunarWords; years: readonly EventYear[]; path: string }): JSX.Element {
  const { send } = words.tool;
  const id = useId();
  const [picked, setPicked] = useState<number | null>(null);
  const year = years.find((one) => one.year === picked) ?? years.find(({ events }) => events.length > 0) ?? years[0];
  const lines = (year?.events ?? []).map(({ home, found }) => fmt(send.line, { date: dayName(words, found.date), title: eventTitle(words, home), lunar: lunarName(words, home) }));
  const text = [fmt(send.head, { year: year === undefined ? "" : yearOf(words, year.year) }), ...lines].join("\n");
  return (
    <section aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className={KR_BRAND}>
        {send.title}
      </h3>
      <label htmlFor={`${id}-year`} className={`${KR_CAPTION} mt-3 mb-0.5 block font-medium`}>
        {send.year}
      </label>
      <select id={`${id}-year`} value={year?.year} onChange={(event) => setPicked(Number(event.target.value))} data-ux-key={lunarKey("send_year")} className={`${FIELD_COMPACT_CLASS} max-w-[200px]`}>
        {years.map((one) => (
          <option key={one.year} value={one.year}>
            {yearName(words, one.year)}
          </option>
        ))}
      </select>
      <p data-ux-key={lunarKey("send_text")} className={`${KR_LABEL} mt-3 border-l-2 border-(--kr-text-muted) pl-3 [overflow-wrap:anywhere] whitespace-pre-line`}>
        {text}
      </p>
      <p className={`${KR_CAPTION} mt-3`}>{send.note}</p>
      <DdiGreetingSend text={text} path={path} words={send.words} uxKey={lunarKey("year")} />
    </section>
  );
}

/**
 * 온 집안 명단이다. 이름과 날짜는 이 브라우저 안에만 있고 서버·주소·분석 이벤트 어디에도 싣지 않는다.
 * `formStart` 가 있으면 폼이 열려 있다. 열 때마다 `formKey` 가 바뀌어 맨 위에서 고른 날짜를 다시 받는다.
 */
export function FamilySection({
  words,
  family,
  keep,
  events,
  years,
  today,
  path,
  form,
  phone,
  canPrint,
  onOpenForm,
  onAdd,
  onRemove,
  onKeep,
  onClear,
}: {
  words: LunarWords;
  family: readonly HomeDate[];
  keep: boolean;
  events: readonly HomeEvent[];
  years: readonly EventYear[];
  today: string;
  path: string;
  form: { key: number; start: LunarDay | null; rule: LeapRule } | null;
  phone: ReactNode;
  canPrint: boolean;
  onOpenForm: () => void;
  onAdd: (date: Omit<HomeDate, "id">) => void;
  onRemove: (id: number) => void;
  onKeep: (keep: boolean) => void;
  onClear: () => void;
}): JSX.Element {
  const { family: copy, print } = words.tool;
  const [notice, setNotice] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  /** 다시 그린 뒤 초점을 옮길 곳이다. 숫자는 명단의 줄 차례다. */
  const focusAfter = useRef<"heading" | number | null>(null);
  const formKey = form?.key ?? null;
  const full = family.length >= FAMILY_MAX;

  useEffect(() => {
    if (formKey !== null) nameRef.current?.focus();
  }, [formKey]);

  useEffect(() => {
    const target = focusAfter.current;
    if (target === null) return;
    focusAfter.current = null;
    const buttons = listRef.current?.querySelectorAll<HTMLElement>("[data-home-remove]") ?? [];
    const button = typeof target === "number" ? buttons[Math.min(target, buttons.length - 1)] : undefined;
    (button ?? headingRef.current)?.focus();
  });

  function add(date: Omit<HomeDate, "id">) {
    onAdd(date);
    setNotice(fmt(copy.added, { title: eventTitle(words, date) }));
    if (family.length + 1 >= FAMILY_MAX) focusAfter.current = "heading";
    else nameRef.current?.focus();
  }

  function remove(home: HomeDate, at: number) {
    onRemove(home.id);
    setNotice(fmt(copy.removed, { title: eventTitle(words, home) }));
    focusAfter.current = at;
  }

  function clear() {
    onClear();
    setNotice(copy.cleared);
    focusAfter.current = "heading";
  }

  const adding =
    full ? <p className={KR_LABEL}>{copy.full}</p>
    : form !== null ? (
      <PatchGrid columns={1} className="self-start">
        <Patch tone="kr-saemosi" weave>
          <FamilyForm key={form.key} words={words} start={form.start} startRule={form.rule} nameRef={nameRef} onAdd={add} />
        </Patch>
      </PatchGrid>
    )
    : family.length > 0 ? (
      <button type="button" onClick={onOpenForm} data-ux-key={lunarKey("open_form_again")} className={KR_SECONDARY_BUTTON}>
        <KrIcon name="add" size={20} />
        {copy.open}
      </button>
    )
    : null;

  return (
    <section aria-labelledby="lunar-family">
      <h2 id="lunar-family" ref={headingRef} tabIndex={-1} className={`${KR_HEADLINE} scroll-mt-4`}>
        {copy.heading}
      </h2>
      <p role="status" className={notice === "" ? "sr-only" : `${KR_LABEL} mt-2`}>
        {notice}
      </p>
      {family.length === 0 ? <p className={`${KR_BODY} mt-2`}>{copy.empty}</p> : null}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 min-[1100px]:grid-cols-2 min-[1100px]:gap-8">
        {family.length === 0 ? null : (
          <div className="grid content-start gap-5">
            <ul ref={listRef} data-ux-key={lunarKey("home_list")} className="border-t border-(--kr-seam-line)">
              {family.map((home, at) => (
                <HomeRow key={home.id} words={words} home={home} next={events.find((event) => event.home.id === home.id && event.found.date >= today)?.found.date} onRemove={() => remove(home, at)} />
              ))}
            </ul>
            {phone}
          </div>
        )}
        {adding}
      </div>
      {family.length === 0 ? null : (
        <>
          <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 min-[1100px]:grid-cols-2">
            <YearList words={words} years={years} />
            <SendYear words={words} years={years} path={path} />
          </div>
          <div className="mt-6 max-w-[560px]">
            {canPrint ? (
              <button type="button" onClick={() => window.print()} data-ux-key={lunarKey("print")} className={KR_SECONDARY_BUTTON}>
                {print.button}
              </button>
            ) : null}
            <div className="mt-2">
              <LeapCheck label={copy.keep} checked={keep} uxKey={lunarKey("keep")} onChange={onKeep} />
              <p className={KR_CAPTION}>{copy.keepNote}</p>
              <Button variant="link" uxKey={lunarKey("clear")} onClick={clear}>
                {copy.clear}
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
