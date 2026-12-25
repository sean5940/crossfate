"use client";

/**
 * 태어난 해와 생일로 잔칫날을 찾는 도구다. 셈은 이 브라우저 안에서 끝난다.
 * 넣은 값은 서버, 주소, 저장소, 쿠키, 분석 이벤트에 싣지 않는다. 그래서 칸에 `name` 을 달지 않고 `form` 으로 감싸지 않는다.
 */
import { useEffect, useId, useState, type JSX, type ReactNode } from "react";

import { CopyFailed, CopyLine } from "@/components/newyear/CopyLine";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { choiceClass, FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { fmt } from "@/i18n/format";
import { EMPTY_FIND, findFeasts, firstBirthYear, type FeastWhen, type FindInput, type Found, type FoundFeast } from "@/lib/hwangap/find";
import { hwangapKey } from "@/lib/hwangap/paths";
import { dayWithWeekday, familyText, fullDay, whenNotes, type ToolWords } from "@/lib/hwangap/words";

import { Marked } from "./Marked";

const FAMILY_ID = "to-siblings";
const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1));
/** 음력 달은 길어야 30일이다. */
const LONGEST_MONTH = { solar: 31, lunar: 30, "": 31 } as const;

export function FeastTool({ words, today, leap }: { words: ToolWords; today: string; leap: ReactNode }): JSX.Element {
  const { tool, family } = words;
  const id = useId();
  const [input, setInput] = useState<FindInput>(EMPTY_FIND);
  // 뒤로 가기가 화면을 통째로 되살리면 앞사람이 넣은 생일이 남는다.
  useEffect(() => {
    const clear = (event: PageTransitionEvent) => {
      if (event.persisted) setInput(EMPTY_FIND);
    };
    window.addEventListener("pageshow", clear);
    return () => window.removeEventListener("pageshow", clear);
  }, []);

  const change = (part: Partial<FindInput>) => setInput((old) => ({ ...old, born: "", ...part }));
  const thisYear = Number(today.slice(0, 4));
  const found = findFeasts(input, today);
  const births = found.kind === "ask" || found.kind === "feasts" ? found.births : [];
  const error = found.kind === "error" ? found : null;
  const yearError = error?.error === "early" || error?.error === "late";
  const errorId = `${id}-error`;
  const days = Array.from({ length: LONGEST_MONTH[input.calendar] }, (_, index) => String(index + 1));

  return (
    <div className="mt-4">
      <div className="grid gap-x-8 gap-y-5 min-[1100px]:grid-cols-2">
        <div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7em),1fr))] gap-3 text-[16px]">
            <div className="min-w-0">
              <label htmlFor={`${id}-year`} className={`${KR_LABEL} mb-1 block`}>
                {tool.year}
              </label>
              <input
                id={`${id}-year`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={input.year}
                onChange={(event) => change({ year: event.target.value.replace(/\D/g, "").slice(0, 4) })}
                aria-invalid={yearError || undefined}
                aria-describedby={error === null ? `${id}-privacy` : errorId}
                data-ux-key={hwangapKey("year_field")}
                className={`${FIELD_COMPACT_CLASS} tabular-nums`}
              />
            </div>
            <fieldset className="min-w-0">
              <legend className={`${KR_LABEL} mb-1`}>{tool.calendar}</legend>
              <div className="flex flex-wrap gap-2">
                {(["solar", "lunar"] as const).map((calendar) => (
                  <label key={calendar} className={choiceClass(input.calendar === calendar)}>
                    <input
                      type="radio"
                      name={`${id}-calendar`}
                      autoComplete="off"
                      checked={input.calendar === calendar}
                      onChange={() => change({ calendar, day: Number(input.day) > LONGEST_MONTH[calendar] ? "" : input.day })}
                      data-ux-key={hwangapKey(`calendar_${calendar}`)}
                      className="sr-only"
                    />
                    {tool[calendar]}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7em),1fr))] gap-3 text-[16px]">
            {(
              [
                { key: "month", values: MONTHS, option: tool.monthOption },
                { key: "day", values: days, option: tool.dayOption },
              ] as const
            ).map(({ key, values, option }) => (
              <div key={key} className="min-w-0">
                <label htmlFor={`${id}-${key}`} className={`${KR_LABEL} mb-1 block`}>
                  {tool[key]}
                </label>
                <select
                  id={`${id}-${key}`}
                  autoComplete="off"
                  value={input[key]}
                  onChange={(event) => change({ [key]: event.target.value })}
                  aria-invalid={(error !== null && !yearError && key === "day") || undefined}
                  data-ux-key={hwangapKey(`${key}_field`)}
                  className={FIELD_COMPACT_CLASS}
                >
                  <option value="">{tool.choose}</option>
                  {values.map((value) => (
                    <option key={value} value={value}>
                      {fmt(option, { month: value, day: value })}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <p id={`${id}-privacy`} className={`${KR_CAPTION} mt-3`}>
            {tool.privacy}
          </p>
          <div className={KR_CAPTION}>{leap}</div>
        </div>

        <div className="min-w-0">
          <div aria-live="polite" data-ux-key={hwangapKey("answer")}>
            {error === null ? null : (
              <p id={errorId} className={FIELD_ERROR_CLASS}>
                {fmt(tool.errors[error.error], { from: firstBirthYear(thisYear), thisYear, year: error.year, month: input.month, day: input.day })}
              </p>
            )}
            {births.length === 0 ? null : <Ask words={words} births={births} born={input.born} onPick={(born) => setInput((old) => ({ ...old, born }))} />}
            {found.kind === "feasts" ? <Answer words={words} found={found} calendar={input.calendar} /> : null}
          </div>
          {found.kind === "feasts" ? <Family text={familyText(words, found, input, today)} title={family.title} copy={family.copy} /> : null}
        </div>
      </div>
    </div>
  );
}

function Ask({ words: { tool }, births, born, onPick }: { words: ToolWords; births: Extract<Found, { kind: "ask" }>["births"]; born: string; onPick: (born: string) => void }): JSX.Element {
  return (
    <fieldset data-ux-key={hwangapKey("ask")} className={born === "" ? "" : "mb-5"}>
      <legend className={KR_BRAND}>{tool.ask}</legend>
      <p className={`${KR_LABEL} mt-1`}>{tool.askNote}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {births.map(({ solar }) => (
          <button
            key={solar}
            type="button"
            aria-pressed={solar === born}
            onClick={() => onPick(solar)}
            data-ux-key={hwangapKey("ask_pick")}
            className={`${KR_SECONDARY_BUTTON} w-auto! grow aria-pressed:bg-(--kr-text)! aria-pressed:font-bold! aria-pressed:text-(--kr-bg)!`}
          >
            {fullDay(tool, solar)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Answer({ words, found, calendar }: { words: ToolWords; found: Extract<Found, { kind: "feasts" }>; calendar: FindInput["calendar"] }): JSX.Element {
  const { tool } = words;
  const [first, ...rest] = found.feasts;
  return (
    <>
      {found.short ? <p className={KR_LABEL}>{fmt(tool.twoDigits, { year: found.year })}</p> : null}
      {found.needsCalendar ? <p className={`${KR_LABEL} font-bold!`}>{tool.pickCalendar}</p> : null}
      {first === undefined ? null : <Feast words={words} feast={first} calendar={calendar} main />}
      {found.born === null ? null : <p className={`${KR_LABEL} mt-3`}>{fmt(tool.bornNote, { date: fullDay(tool, found.born) })}</p>}
      {rest.length === 0 ? null : (
        <>
          <h4 className={`${KR_LABEL} mt-5 font-bold!`}>{tool.after}</h4>
          <div className="mt-2 border-t border-(--kr-seam-line)">
            {rest.map((feast) => (
              <Feast key={feast.id} words={words} feast={feast} calendar={calendar} />
            ))}
          </div>
        </>
      )}
    </>
  );
}

function Feast({ words: { tool, names }, feast, calendar, main = false }: { words: ToolWords; feast: FoundFeast; calendar: FindInput["calendar"]; main?: boolean }): JSX.Element {
  const { id, custom, full, status, crosses } = feast;
  const { name } = names[id];
  const title = status === null ? name : fmt(tool.titled, { name, status: tool.status[status] });
  const text = ({ date, year }: FeastWhen) => (date === null ? fmt(tool.yearOnly, { year }) : dayWithWeekday(tool, date));
  if (!main) {
    return (
      <div className="border-b border-(--kr-seam-line) py-2.5">
        <h5 className={`${KR_LABEL} font-bold!`}>{title}</h5>
        <p className={KR_LABEL}>{text(custom)}</p>
        {full === null ? null : (
          <p className={KR_LABEL}>
            {tool.full} {text(full)}
          </p>
        )}
      </div>
    );
  }
  const same = id === "hwangap" ? (custom.date === null ? tool.sameYear : calendar === "lunar" ? tool.sixtyLunar : tool.sixty) : id === "jingap" ? tool.afterSixty : null;
  return (
    <div>
      <h3 className={KR_BRAND}>{title}</h3>
      <dl className="mt-1 grid gap-3">
        {[
          { key: "custom", label: same ?? tool.counting, when: custom },
          ...(full === null ? [] : [{ key: "full", label: tool.full, when: full }]),
        ].map(({ key, label, when }) => (
          <div key={key} data-ux-key={hwangapKey(`answer_${key}`)}>
            <dt className={KR_LABEL}>{label}</dt>
            <dd>
              <span className={`${key === "custom" ? KR_HEADLINE : KR_BRAND} block`}>{text(when)}</span>
              {whenNotes(tool, when, calendar).map((note) => (
                <span key={note} className={`${KR_LABEL} mt-0.5 block`}>
                  {note}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      {crosses ? <p className={`${KR_LABEL} mt-2`}>{tool.crosses}</p> : null}
    </div>
  );
}

function Family({ text, title, copy }: { text: string | null; title: string; copy: string }): JSX.Element | null {
  if (text === null) return null;
  return (
    <div className="mt-5 border-t border-(--kr-seam-line) pt-4">
      <h3 className={`${KR_LABEL} font-bold!`}>{title}</h3>
      <p id={FAMILY_ID} className={`${KR_BODY} mt-1`}>
        <Marked text={text} />
      </p>
      <CopyFailed lineId={FAMILY_ID} />
      <CopyLine lineId={FAMILY_ID} label={copy} uxKey={hwangapKey("siblings.copy")} className={`${KR_LABEL} mt-1 inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`} />
    </div>
  );
}
