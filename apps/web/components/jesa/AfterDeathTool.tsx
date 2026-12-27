"use client";

/**
 * 49재와 삼우제 날짜를 세는 도구다. 고르는 칸과 답, 모든 날짜 표, 다르게 센 날 표가 같은 두 날을 읽는다.
 * 고른 날짜는 `AfterDeathDays` 의 상태에만 있다. 폼으로 감싸지 않고 칸에 `name` 을 달지 않으며 저장소와 주소에 쓰지 않는다.
 */
import { createContext, useContext, useId, useMemo, useState, type JSX, type ReactNode } from "react";

import { dateWords } from "@/components/date-tools/messages";
import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { copyShareUrl } from "@/components/omikuji/share-actions";
import { FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { Link } from "@/components/ui/Link";
import type { DateCopy } from "@/content/date-tools";
import { ALL_DAYS, ANSWER, COUNTED, FEAST_NAMES, NOTES, OTHER, PICK, PROBLEMS, ROW_WORDS } from "@/content/jesa/after-tool";
import { todayInKorea } from "@/lib/date-tools/today";
import { fillTemplate } from "@/lib/fill-template";
import {
  addDays,
  type AfterDeath,
  countDays,
  dayRows,
  type DayRow,
  daysBetween,
  deathDays,
  deathMonths,
  feastNear,
  feastOn,
  funeralDays,
  jaeWays,
  samuWays,
  type Way,
  weekendBefore,
} from "@/lib/jesa/after-death";

import { jesaKey } from "./keys";
import { CELL, HEAD_CELL } from "./table-style";

const key = (name: string) => jesaKey("after", name);

const OLDER = "older";

interface Choice {
  /** `YYYY-MM` 이나 「그보다 전」 이다. */
  month: string | null;
  death: string | null;
  funeral: string | null;
  /** 돌아가신 날을 바꾸면서 맞지 않아 비운 장례 날의 까닭이다. */
  dropped: "funeral_before_death" | "funeral_too_far" | null;
  /** 고른 순간의 오늘이다. 화면을 켜 둔 채 자정을 넘겨도 다시 고르면 새 날짜로 센다. */
  today: string;
}

interface Days extends Choice {
  date: DateCopy;
  fromDeath: AfterDeath | null;
  samu: string | null;
  problem: keyof typeof PROBLEMS | null;
  pickMonth: (month: string) => void;
  pickDeath: (death: string) => void;
  pickFuneral: (funeral: string | null) => void;
}

const DaysContext = createContext<Days | null>(null);

function useDays(): Days {
  const days = useContext(DaysContext);
  if (days === null) throw new Error("AfterDeathDays 안에 둡니다");
  return days;
}

/** 돌아가신 날이 바뀌면 고를 수 없게 된 장례 날을 비운다. */
function settled(choice: Omit<Choice, "dropped">): Choice {
  const { death, funeral, today } = choice;
  if (funeral === null || funeralDays(death, today).includes(funeral)) return { ...choice, dropped: null };
  return { ...choice, funeral: null, dropped: death === null ? null : funeral < death ? "funeral_before_death" : "funeral_too_far" };
}

/** `today` 는 서버가 그린 날의 한국 날짜다. */
export function AfterDeathDays({ today, date, children }: { today: string; date: DateCopy; children: ReactNode }): JSX.Element {
  const [choice, setChoice] = useState<Choice>({ month: null, death: null, funeral: null, dropped: null, today });
  const value = useMemo<Days>(() => {
    const change = (next: (before: Choice, now: string) => Partial<Choice>) => {
      const now = todayInKorea(Date.now());
      setChoice((before) => settled({ ...before, ...next(before, now), today: now }));
    };
    const { problem, fromDeath, samu } = countDays(choice, choice.today);
    return {
      ...choice,
      date,
      fromDeath,
      samu,
      problem: choice.dropped ?? problem,
      pickMonth: (month) =>
        change(({ death }, now) => {
          // 달만 고쳐 고르면 고른 날은 그대로 둔다. 그달에 없는 날이면 비운다.
          const same = death === null || month === OLDER ? null : `${month}${death.slice(7)}`;
          return { month, death: same !== null && deathDays(month, now).includes(same) ? same : null };
        }),
      pickDeath: (death) => change(() => ({ death })),
      pickFuneral: (funeral) => change(() => ({ funeral })),
    };
  }, [choice, date]);
  return <DaysContext value={value}>{children}</DaysContext>;
}

/** 해가 오늘과 같으면 해를 적지 않는다. */
function useDayText(): (day: string) => string {
  const { date, today } = useDays();
  return (day) => {
    const words = dateWords(date, day);
    return day.slice(0, 4) === today.slice(0, 4) ? words.monthDayWeekday : words.fullWeekday;
  };
}

function Pick({ label, hiddenLabel = false, value, uxKey, describedBy, invalid = false, disabled = false, onPick, children }: {
  label: string;
  /** 묶음 이름이 위에 보이는 칸은 이름표를 소리로만 읽힌다. */
  hiddenLabel?: boolean;
  value: string;
  uxKey: string;
  describedBy: string;
  invalid?: boolean;
  disabled?: boolean;
  onPick: (value: string) => void;
  children: ReactNode;
}): JSX.Element {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={hiddenLabel ? "sr-only" : `${KR_LABEL} mb-1 block font-bold!`}>
        {label}
      </label>
      <select
        id={id}
        data-ux-key={uxKey}
        value={value}
        autoComplete="off"
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onPick(event.target.value)}
        className={`${FIELD_CLASS} px-3!`}
      >
        {children}
      </select>
    </div>
  );
}

/** `lunarHref` 는 옛 제삿날을 찾는 사람이 갈 음력 변환 주소다. 고른 달을 싣지 않는다. */
export function DayPicks({ lunarHref }: { lunarHref: string }): JSX.Element {
  const { month, death, funeral, today, date, problem, pickMonth, pickDeath, pickFuneral } = useDays();
  const text = useDayText();
  const groupId = useId();
  const helpId = useId();
  const problemId = useId();
  const help = problem === null ? helpId : `${problemId} ${helpId}`;
  const deathWrong = problem === "future_death" || problem === "no_such_day";
  return (
    <>
      <div role="group" aria-labelledby={groupId}>
        <p id={groupId} className={`${KR_LABEL} mb-1 font-bold!`}>
          {PICK.death}
        </p>
        {/* 폭 320 에서 둘을 나란히 두면 「2026년 12월」 이 잘린다. */}
        <div className="grid gap-2 min-[360px]:grid-cols-2">
          <Pick label={PICK.deathMonth} hiddenLabel value={month ?? ""} uxKey={key("death_month")} describedBy={help} invalid={deathWrong} onPick={pickMonth}>
            <option value="" disabled>
              {PICK.chooseMonth}
            </option>
            {deathMonths(today).map((each) => (
              <option key={each} value={each}>
                {dateWords(date, each).yearMonth}
              </option>
            ))}
            <option value={OLDER}>{PICK.older}</option>
          </Pick>
          <Pick label={PICK.death} hiddenLabel value={death ?? ""} uxKey={key("death_day")} describedBy={help} invalid={deathWrong} disabled={month === OLDER} onPick={pickDeath}>
            <option value="" disabled>
              {PICK.chooseDay}
            </option>
            {month === null || month === OLDER
              ? null
              : deathDays(month, today).map((each) => {
                  const { day, weekday } = dateWords(date, each);
                  return (
                    <option key={each} value={each}>
                      {day}일 {weekday}
                    </option>
                  );
                })}
          </Pick>
        </div>
      </div>
      <div className="mt-3">
        <Pick label={PICK.funeral} value={funeral ?? ""} uxKey={key("funeral")} describedBy={help} invalid={problem !== null && !deathWrong} onPick={(value) => pickFuneral(value === "" ? null : value)}>
          <option value="">{PICK.noFuneral}</option>
          {funeralDays(death, today).map((each) => (
            <option key={each} value={each}>
              {death === null ? text(each) : fillTemplate(PICK.nth, { date: text(each), nth: daysBetween(death, each) + 1 })}
            </option>
          ))}
        </Pick>
      </div>
      {problem === null ? null : (
        <p id={problemId} role="alert" className={`${FIELD_ERROR_CLASS} mt-2 font-bold!`}>
          {PROBLEMS[problem]}
        </p>
      )}
      <Answer lunarHref={lunarHref} />
      <div id={helpId} className={`${KR_LABEL} mt-4 space-y-1`}>
        {PICK.help.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p data-print-hide="" className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
        {PICK.privacy}
      </p>
    </>
  );
}

const jaeOf = (fromDeath: AfterDeath | null): string | null => fromDeath?.jae.at(-1) ?? null;

function countedText(fromDeath: AfterDeath | null, samu: string | null): string | null {
  if (fromDeath === null) return samu === null ? null : COUNTED.funeral;
  return samu === null ? COUNTED.death : COUNTED.both;
}

function Answer({ lunarHref }: { lunarHref: string }): JSX.Element {
  const { month, death, funeral, fromDeath, samu, today } = useDays();
  const text = useDayText();
  const jae = jaeOf(fromDeath);
  const nothing = death === null && funeral === null;
  const counted = countedText(fromDeath, samu);
  const spoken = [jae === null ? null : `${ANSWER.jae} ${text(jae)}.`, samu === null ? null : `${ANSWER.samu} ${text(samu)}.`].filter((line) => line !== null).join(" ");
  return (
    <>
      <p role="status" className="sr-only">
        {spoken}
      </p>
      <dl data-ux-key={key("answer")} className="mt-4 border-2 border-(--kr-text)">
        {/* 종이에는 바탕색이 찍히지 않아 흰 글자가 사라진다. 인쇄할 때는 검은 글자와 굵은 테두리로 바꾼다. */}
        <div data-answer="jae" className={`px-4 py-3 ${jae === null ? "" : "bg-(--kr-text) text-(--kr-bg) print:border-[3px] print:border-black print:bg-white print:text-black"}`}>
          <dt className={`${KR_LABEL} font-bold!`}>{ANSWER.jae}</dt>
          {jae !== null ? (
            <dd className={`${KR_HEADLINE} tabular-nums`}>{text(jae)}</dd>
          ) : month === OLDER ? (
            <dd className={KR_BODY}>
              {ANSWER.older}{" "}
              <OlderLink href={lunarHref} />
            </dd>
          ) : (
            <dd className={KR_BODY}>{nothing ? ANSWER.jaeRule : ANSWER.jaeEmpty}</dd>
          )}
        </div>
        <div data-answer="samu" className="border-t-2 border-(--kr-text) px-4 py-3">
          <dt className={`${KR_LABEL} font-bold!`}>{ANSWER.samu}</dt>
          {samu === null ? <dd className={KR_BODY}>{nothing ? ANSWER.samuRule : ANSWER.samuEmpty}</dd> : <dd className={`${KR_HEADLINE} tabular-nums`}>{text(samu)}</dd>}
        </div>
      </dl>
      {counted === null ? null : <p className={`${KR_LABEL} mt-2`}>{counted}</p>}
      {jae === null ? null : <JaeNotes jae={jae} today={today} />}
    </>
  );
}

function OlderLink({ href }: { href: string }): JSX.Element {
  return (
    <Link href={href} prefetch={false} data-ux-key={key("older_lunar")} className="inline-flex min-h-11 items-center underline underline-offset-4">
      {ANSWER.olderLink}
    </Link>
  );
}

/** 49재와 붙은 명절, 평일이면 바로 앞 주말을 알린다. 지난 날은 말하지 않는다. */
function JaeNotes({ jae, today }: { jae: string; today: string }): JSX.Element | null {
  const { date } = useDays();
  if (jae < today) return null;
  const words = (day: string) => dateWords(date, day);
  const lines: string[] = [];
  const near = feastNear(jae);
  if (near !== null) lines.push(fillTemplate(NOTES.feast[`${near.at}`], { feast: FEAST_NAMES[near.feast] }));
  const weekend = weekendBefore(jae, today);
  const [first, second] = weekend;
  if (first !== undefined) {
    const { weekday } = words(jae);
    const line =
      second === undefined
        ? fillTemplate(NOTES.sunday, { weekday, sunday: words(first).monthDay })
        : fillTemplate(NOTES.weekend, { weekday, saturday: words(first).monthDayWeekday, sunday: words(second).monthDayWeekday });
    const feasts = weekend.flatMap((day) => {
      const feast = feastOn(day);
      // 49재 바로 전날이 명절이면 위에서 이미 말했다.
      return feast === null || day === addDays(jae, -1) ? [] : [fillTemplate(NOTES.weekendFeast, { date: words(day).monthDay, feast: FEAST_NAMES[feast] })];
    });
    lines.push([line, ...feasts].join(" "));
  }
  if (lines.length === 0) return null;
  return (
    <div data-ux-key={key("jae_notes")} className={`${KR_LABEL} mt-2 space-y-1`}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

/** 당겨 적은 날과 겹친 날을 까닭과 함께 적는다. */
function tableNotes({ fromDeath, samu, date }: Days): readonly string[] {
  if (fromDeath === null) return [];
  const { jae, lunar, firstLunar, firstSolar } = fromDeath;
  return [
    fillTemplate(NOTES.weekday, { weekday: dateWords(date, jae[0]!).weekday }),
    ...(samu === jae[0] ? [NOTES.sameDay] : []),
    ...(lunar.leap ? [fillTemplate(NOTES.leapMonth, { month: lunar.month })] : []),
    ...(firstLunar.moved ? [fillTemplate(NOTES.lunarMoved, { month: lunar.month })] : []),
    ...(firstSolar.moved ? [NOTES.solarMoved] : []),
  ];
}

/** 음력 기일에는 지내는 날의 음력 날짜를 함께 적는다. 30일이 없는 해에는 29일이다. */
function lunarVars({ lunar, firstLunar }: AfterDeath): { month: number; day: number } {
  return { month: lunar.month, day: firstLunar.moved ? 29 : lunar.day };
}

function shortName(row: DayRow, fromDeath: AfterDeath | null): string {
  const { short } = ROW_WORDS[row.key];
  return row.key === "first_lunar" && fromDeath !== null ? fillTemplate(short, lunarVars(fromDeath)) : short;
}

export function AllDaysTable({ caption }: { caption: string }): JSX.Element {
  const days = useDays();
  const { fromDeath, samu, today } = days;
  const text = useDayText();
  const rows = dayRows(fromDeath, samu);
  const dated = rows.filter((row): row is DayRow & { date: string } => row.date !== null);
  const picked = dated.length > 0;
  const next = dated.find(({ date }) => date >= today)?.key;
  const notes = tableNotes(days);
  const missing = !picked ? null : fromDeath === null ? ALL_DAYS.onlySamu : samu === null ? ALL_DAYS.noSamu : null;
  const message = [...dated.map((row) => `${shortName(row, fromDeath)} ${text(row.date)}`), countedText(fromDeath, samu)].join("\n");
  return (
    <>
      <table data-ux-key={key("all_days")} className="mt-3 w-full border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={HEAD_CELL}>
              {ALL_DAYS.head.name}
            </th>
            <th scope="col" className={`${HEAD_CELL} w-[56%] pr-0!`}>
              {picked ? ALL_DAYS.head.date : ALL_DAYS.head.rule}
            </th>
          </tr>
        </thead>
        <tbody>
          {(picked ? dated : rows).map((row) => {
            const { name, rule } = ROW_WORDS[row.key];
            const strong = row.key === "samu" || row.key === "jae7";
            const anniversary = row.key === "first_lunar" || row.key === "first_solar";
            return (
              <tr key={row.key} data-row={row.key} className="break-inside-avoid">
                <th scope="row" className={`${KR_LABEL} ${CELL} ${strong ? "font-bold!" : ""}`}>
                  {name}
                  {picked ? <span className={`${KR_CAPTION} block font-normal text-(--kr-text-muted)`}>{row.key === "first_lunar" && fromDeath !== null ? fillTemplate(ALL_DAYS.lunar, lunarVars(fromDeath)) : rule}</span> : null}
                </th>
                <td className={`${KR_LABEL} ${CELL} pr-0! tabular-nums`}>
                  {row.date === null ? (
                    rule
                  ) : (
                    <>
                      <span className={strong ? "font-bold" : ""}>{text(row.date)}</span>
                      {row.key === next ? <span className={`${KR_CAPTION} block font-bold`}>{ALL_DAYS.next}</span> : null}
                      {anniversary ? <span className={`${KR_CAPTION} block text-(--kr-text-muted)`}>{fillTemplate(ALL_DAYS.eve, { date: text(addDays(row.date, -1)) })}</span> : null}
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {missing === null && notes.length === 0 ? null : (
        <div data-ux-key={key("table_notes")} className={`${KR_LABEL} mt-3 space-y-1`}>
          {[...(missing === null ? [] : [missing]), ...notes].map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
      {picked ? <CopyDays message={message} label={fromDeath === null ? ALL_DAYS.copySamu : ALL_DAYS.copy} /> : null}
    </>
  );
}

/** 기기에 복사만 한다. 공유 창을 열지 않고 우리 이름과 주소를 붙이지 않으며 눌렀는지 세지 않는다. */
function CopyDays({ message, label }: { message: string; label: string }): JSX.Element {
  const [done, setDone] = useState<{ message: string; ok: boolean } | null>(null);
  // 날을 고쳐 고르면 앞서 복사한 글을 거둔다. 옛 날짜가 화면에 남으면 그것을 믿는다.
  const shown = done?.message === message ? done : null;
  return (
    <div data-print-hide="" className="mt-4">
      <button type="button" data-ux-key={key("copy_all")} onClick={() => void copyShareUrl(message).then((outcome) => setDone({ message, ok: outcome === "copied" }))} className={KR_SECONDARY_BUTTON}>
        {label}
      </button>
      <p role="status" className={`${KR_LABEL} ${shown === null ? "" : "mt-2 flex items-center gap-1.5"}`}>
        {shown?.ok ? <KrIcon name="check" size={20} /> : null}
        {shown === null ? "" : shown.ok ? ALL_DAYS.copied : ALL_DAYS.copyFailed}
      </p>
      {shown === null ? null : (
        <p data-ux-key={key("copy_text")} className={`${KR_LABEL} mt-2 border-l-2 border-(--kr-text-muted) pl-3 whitespace-pre-wrap select-all`}>
          {message}
        </p>
      )}
    </div>
  );
}

function WaysTable<Key extends string>({ name, rows, words, kind }: { name: string; rows: readonly Way<Key>[]; words: Readonly<Record<Key, string>>; kind: "jae" | "samu" }): JSX.Element {
  const text = useDayText();
  return (
    <table data-ways={kind} className="mt-4 w-full border-collapse self-start">
      <thead>
        <tr>
          <th scope="col" className={`${HEAD_CELL} w-[44%]`}>
            {name}
          </th>
          <th scope="col" className={`${HEAD_CELL} pr-0!`}>
            {OTHER.how}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ date, ways }) => (
          <tr key={date} className="break-inside-avoid">
            <th scope="row" className={`${KR_LABEL} ${CELL} tabular-nums ${(ways as readonly string[]).includes("base") ? "font-bold!" : ""}`}>
              {text(date)}
            </th>
            <td className={`${KR_LABEL} ${CELL} pr-0!`}>
              {ways.map((way) => (
                <span key={way} className="block">
                  {words[way]}
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** 고르기 전에는 세는 법이 다르면 며칠 달라지는지만 말한다. */
export function OtherWays(): JSX.Element {
  const { death, funeral, fromDeath, samu } = useDays();
  if (fromDeath === null && samu === null)
    return (
      <ul className={`${KR_BODY} mt-4 space-y-2`}>
        {OTHER.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    );
  return (
    <div className="grid gap-x-10 min-[1100px]:grid-cols-2">
      {death === null || fromDeath === null ? null : <WaysTable kind="jae" name={ANSWER.jae} rows={jaeWays(death, samu === null ? null : funeral)} words={OTHER.jae} />}
      {funeral === null || samu === null ? null : <WaysTable kind="samu" name={ANSWER.samu} rows={samuWays(funeral)} words={OTHER.samu} />}
    </div>
  );
}
