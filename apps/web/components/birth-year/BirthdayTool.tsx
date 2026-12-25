"use client";

/**
 * 태어난 날을 고르면 오늘 나이와 띠가 나오는 도구다. 고른 날짜는 이 부품의 상태에만 있다.
 * 폼으로 감싸지 않고 칸에 `name` 도 달지 않는다. 스크립트가 늦어도 날짜가 주소에 실리지 않는다.
 */
import { useId, useState, type JSX, type ReactNode } from "react";

import { civilDateAt, type CivilDate } from "@crossfate/engines/birth-year/age";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { birthdayAnswer, type BirthdayAnswer } from "@/lib/birth-year/answer";
import { clockText, dateText } from "@/lib/birth-year/text";
import { branchOfYear, readTurn, type TurnDates, type TurnRow } from "@/lib/birth-year/turns";
import { fillTemplate } from "@/lib/fill-template";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import type { BirthYearCopy } from "@/server/birth-year/packs";
import type { SignFact } from "@/server/birth-year/view";

import { SignRibbon } from "./SignRibbon";

export interface BirthdayToolCopy {
  tool: BirthYearCopy["tool"];
  ribbon: BirthYearCopy["ribbon"];
  weekdays: BirthYearCopy["weekdays"];
  stageOrder: BirthYearCopy["stageOrder"];
}

const key = (name: string) => `ux.birth_year.01.${name}`;

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);
const DAYS = Array.from({ length: 31 }, (_, index) => index + 1);

function Pick({
  label,
  placeholder,
  value,
  options,
  uxKey,
  invalid,
  describedBy,
  onPick,
}: {
  label: string;
  placeholder: string;
  value: number | null;
  options: readonly { value: number; label: string }[];
  uxKey: string;
  invalid: boolean;
  describedBy: string;
  onPick: (value: number) => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`${KR_LABEL} mb-1.5 block`}>
        {label}
      </label>
      <select
        id={id}
        data-ux-key={uxKey}
        value={value ?? ""}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onPick(Number(event.target.value))}
        className={`${FIELD_CLASS} px-2!`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Fact({ term, value, wide = false, children }: { term: string; value: string; wide?: boolean; children?: ReactNode }) {
  return (
    <Patch tone="kr-saemosi" className={wide ? "col-span-2" : ""}>
      <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>{term}</dt>
      <dd>
        <span className={`${KR_HEADLINE} block tabular-nums`}>{value}</span>
        {children}
      </dd>
    </Patch>
  );
}

const NOTE = `${KR_BODY} mt-1`;

function Answer({
  locale,
  birth,
  turn,
  answer,
  signs,
  copy,
}: {
  locale: BirthYearLocale;
  birth: CivilDate;
  turn: TurnDates;
  answer: BirthdayAnswer;
  signs: readonly SignFact[];
  copy: BirthdayToolCopy;
}) {
  const { tool } = copy;
  const nameOf = (branch: number) => signs[branch]?.name ?? "";
  const { common, saju, ipchunDay } = answer.signs;
  const samjae = signs[common]?.samjae;
  const span = samjae?.current ?? samjae?.next;
  const newYear = dateText(locale, turn.newYear);
  const branch = branchOfYear(turn.year);
  const previousBranch = branchOfYear(turn.year - 1);
  return (
    <>
      <Patch tone="kr-yeonchija" weave>
        <p data-ux-key={key("answer")} className={`${KR_DISPLAY} text-balance`}>
          {fillTemplate(tool.answer, { age: answer.age })}
        </p>
        {answer.isBirthday ? <p className={`${KR_BODY} mt-1`}>{tool.birthday}</p> : null}
      </Patch>
      <dl className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px]">
        <Patch tone="kr-saemosi" className="col-span-2">
          <dt className={`${KR_LABEL} text-(--kr-text-muted)`}>{tool.sign}</dt>
          <dd className="mt-1 flex items-start gap-4">
            <KitFigure asset={kitAssetOfBranch(common)} size={160} box={96} alt={signs[common]?.alt ?? ""} />
            <span className="block min-w-0">
              <span data-ux-key={key("sign")} className={`${KR_HEADLINE} block`}>
                {nameOf(common)}
              </span>
              <span className={`${NOTE} block`}>
                {fillTemplate(answer.beforeNewYear ? tool.signBeforeNewYear : tool.signAfterNewYear, {
                  year: turn.year,
                  date: newYear,
                })}
              </span>
              {ipchunDay ? (
                <span className={`${NOTE} block`}>
                  {fillTemplate(tool.signIpchunDay, {
                    clock: clockText(locale, turn.ipchun),
                    before: nameOf(previousBranch),
                    after: nameOf(branch),
                  })}
                </span>
              ) : saju === common ? null : (
                <span className={`${NOTE} block`}>{fillTemplate(tool.signSaju, { name: nameOf(saju) })}</span>
              )}
            </span>
          </dd>
        </Patch>
        {samjae === undefined || span === undefined ? null : (
          <Fact term={tool.samjae} value={fillTemplate(tool.samjaeNow, { from: span[0], to: span[2] })}>
            <span className={`${NOTE} block`}>
              {samjae.stage === null
                ? fillTemplate(tool.samjaeNextNote, { previous: samjae.previous[2] })
                : fillTemplate(tool.samjaeNowNote, { order: copy.stageOrder[samjae.stage], next: samjae.next[0] })}
            </span>
          </Fact>
        )}
        <Fact term={tool.hwangap} value={fillTemplate(tool.hwangapValue, { year: answer.hwangapYear })}>
          <span className={`${NOTE} block`}>{tool.hwangapNote}</span>
        </Fact>
        <Fact term={tool.counting} value={fillTemplate(tool.countingValue, { age: answer.counting })} />
        <Fact term={tool.days} value={fillTemplate(tool.daysValue, { days: answer.dayNumber.toLocaleString("en-US") })} />
        <Fact
          wide
          term={tool.next}
          value={fillTemplate(tool.nextValue, {
            date: dateText(locale, answer.next.date),
            weekday: copy.weekdays[answer.next.weekday] ?? "",
          })}
        >
          <span className={`${NOTE} block`}>{fillTemplate(tool.nextLeft, { days: answer.next.days, age: answer.next.age })}</span>
        </Fact>
      </dl>
      {answer.pin === null ? null : (
        <Patch tone="kr-saemosi">
          <h2 className={`${KR_HEADLINE} mb-4`}>{fillTemplate(tool.ribbonTitle, { year: turn.year })}</h2>
          <SignRibbon
            locale={locale}
            turn={turn}
            before={nameOf(previousBranch)}
            after={nameOf(branch)}
            copy={copy.ribbon}
            birthday={birth}
            uxKey={key("ribbon")}
          />
        </Patch>
      )}
    </>
  );
}

interface Choice {
  year: number | null;
  month: number | null;
  day: number | null;
}

export function BirthdayTool({
  locale,
  title,
  lead,
  turns,
  signs,
  offsetMinutes,
  copy,
}: {
  locale: BirthYearLocale;
  title: string;
  lead: string;
  turns: readonly TurnRow[];
  signs: readonly SignFact[];
  offsetMinutes: number;
  copy: BirthdayToolCopy;
}): JSX.Element {
  const { tool } = copy;
  const messageId = useId();
  const [choice, setChoice] = useState<Choice>({ year: null, month: null, day: null });
  /** 고른 순간의 오늘이다. 화면을 켜 둔 채 자정을 넘겨도 다시 고르면 새 날짜로 센다. */
  const [today, setToday] = useState<CivilDate | null>(null);

  function pick(part: Partial<Choice>) {
    setChoice((before) => ({ ...before, ...part }));
    setToday(civilDateAt(new Date(), offsetMinutes));
  }

  const { year, month, day } = choice;
  const row = turns.find(([each]) => each === year);
  const birth = year !== null && month !== null && day !== null ? { year, month, day } : null;
  const turn = row === undefined ? null : readTurn(row);
  const answer = birth === null || turn === null || today === null ? null : birthdayAnswer(birth, turn, today);
  const problem = typeof answer === "string" ? answer : null;
  const field = { invalid: problem !== null, describedBy: messageId, placeholder: tool.choose };

  return (
    <div>
      <PatchGrid columns={1}>
        <Patch tone="kr-chija" weave>
          <h1 data-ux-key={key("title")} className={`${KR_DISPLAY} text-balance`}>
            {title}
          </h1>
          <p className={`${KR_BODY} mt-2`}>{lead}</p>
          <div role="group" aria-label={tool.title} className="mt-5 grid max-w-[560px] grid-cols-[1.3fr_1fr_1fr] gap-2">
            <Pick
              {...field}
              label={tool.year}
              value={year}
              uxKey={key("year")}
              options={turns.map(([value]) => ({ value, label: fillTemplate(tool.yearOption, { year: value }) })).reverse()}
              onPick={(value) => pick({ year: value })}
            />
            <Pick
              {...field}
              label={tool.month}
              value={month}
              uxKey={key("month")}
              options={MONTHS.map((value) => ({ value, label: fillTemplate(tool.monthOption, { month: value }) }))}
              onPick={(value) => pick({ month: value })}
            />
            <Pick
              {...field}
              label={tool.day}
              value={day}
              uxKey={key("day")}
              options={DAYS.map((value) => ({ value, label: fillTemplate(tool.dayOption, { day: value }) }))}
              onPick={(value) => pick({ day: value })}
            />
          </div>
          <div id={messageId} className="mt-3">
            {problem === null || birth === null ? (
              <p className={KR_CAPTION}>{tool.privacy}</p>
            ) : (
              <p role="alert" className={`${FIELD_ERROR_CLASS} font-bold`}>
                {fillTemplate(problem === "future" ? tool.future : tool.noDate, { ...birth })}
              </p>
            )}
          </div>
        </Patch>
      </PatchGrid>
      {/* 위 묶음의 솔기와 겹쳐 한 장으로 이어 보이게 2px 올린다. */}
      <div role="status" className="-mt-[2px]" data-ux-key={key("result")}>
        {answer === null || typeof answer === "string" || birth === null || turn === null ? null : (
          <PatchGrid columns={1}>
            <Answer locale={locale} birth={birth} turn={turn} answer={answer} signs={signs} copy={copy} />
          </PatchGrid>
        )}
      </div>
    </div>
  );
}
