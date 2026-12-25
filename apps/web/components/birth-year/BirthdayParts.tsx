"use client";

/**
 * 생일을 고르는 칸과 그 답이다. 나이표(`/age`)와 해별 쪽(`/age/<해>`)이 함께 쓴다.
 * 고른 날짜는 `useBirthday` 의 상태에만 있다. 폼으로 감싸지 않고 칸에 `name` 도 달지 않는다.
 * 스크립트가 늦어도 날짜가 주소에 실리지 않는다.
 */
import { useId, useState, type JSX, type ReactNode } from "react";

import { civilDateAt, type CivilDate } from "@crossfate/engines/birth-year/age";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { Patch } from "@/components/ui/Patch";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { birthdayAnswer, type BirthdayAnswer, type BirthdayProblem } from "@/lib/birth-year/answer";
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

type UxKey = (name: string) => string;

interface Choice {
  year: number | null;
  month: number | null;
  day: number | null;
}

export interface BirthdayPick {
  choice: Choice;
  pick(part: Partial<Choice>): void;
  /** 답이 나온 생일이다. 덜 골랐거나 없는 날짜면 null 이다. */
  found: { birth: CivilDate; turn: TurnDates; answer: BirthdayAnswer } | null;
  problem: { kind: BirthdayProblem; birth: CivilDate } | null;
}

/** `year` 를 주면 그 해로 굳고 월과 일만 고른다. */
export function useBirthday(turns: readonly TurnRow[], offsetMinutes: number, year: number | null = null): BirthdayPick {
  const [choice, setChoice] = useState<Choice>({ year, month: null, day: null });
  /** 고른 순간의 오늘이다. 화면을 켜 둔 채 자정을 넘겨도 다시 고르면 새 날짜로 센다. */
  const [today, setToday] = useState<CivilDate | null>(null);
  const row = turns.find(([each]) => each === choice.year);
  const birth =
    choice.year !== null && choice.month !== null && choice.day !== null
      ? { year: choice.year, month: choice.month, day: choice.day }
      : null;
  const turn = row === undefined ? null : readTurn(row);
  const answer = birth === null || turn === null || today === null ? null : birthdayAnswer(birth, turn, today);
  return {
    choice,
    pick(part) {
      setChoice((before) => ({ ...before, ...part }));
      setToday(civilDateAt(new Date(), offsetMinutes));
    },
    found: birth === null || turn === null || answer === null || typeof answer === "string" ? null : { birth, turn, answer },
    problem: birth === null || typeof answer !== "string" ? null : { kind: answer, birth },
  };
}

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

/** 날짜 칸과 그 아래 안내다. `years` 를 주면 해 칸도 그린다. */
export function BirthdayFields({
  birthday: { choice, pick, problem },
  years = null,
  tool,
  uxKey,
}: {
  birthday: BirthdayPick;
  years?: readonly number[] | null;
  tool: BirthYearCopy["tool"];
  uxKey: UxKey;
}): JSX.Element {
  const messageId = useId();
  const field = { invalid: problem !== null, describedBy: messageId, placeholder: tool.choose };
  return (
    <>
      <div
        role="group"
        aria-label={tool.title}
        className={`grid gap-2 ${years === null ? "max-w-[380px] grid-cols-2" : "max-w-[560px] grid-cols-[1.3fr_1fr_1fr]"}`}
      >
        {years === null ? null : (
          <Pick
            {...field}
            label={tool.year}
            value={choice.year}
            uxKey={uxKey("year")}
            options={years.map((value) => ({ value, label: fillTemplate(tool.yearOption, { year: value }) }))}
            onPick={(value) => pick({ year: value })}
          />
        )}
        <Pick
          {...field}
          label={tool.month}
          value={choice.month}
          uxKey={uxKey("month")}
          options={MONTHS.map((value) => ({ value, label: fillTemplate(tool.monthOption, { month: value }) }))}
          onPick={(value) => pick({ month: value })}
        />
        <Pick
          {...field}
          label={tool.day}
          value={choice.day}
          uxKey={uxKey("day")}
          options={DAYS.map((value) => ({ value, label: fillTemplate(tool.dayOption, { day: value }) }))}
          onPick={(value) => pick({ day: value })}
        />
      </div>
      <div id={messageId} className="mt-3">
        {problem === null ? (
          <p className={KR_CAPTION} data-cf-template="">
            {tool.privacy}
          </p>
        ) : (
          <p role="alert" className={`${FIELD_ERROR_CLASS} font-bold`}>
            {fillTemplate(problem.kind === "future" ? tool.future : tool.noDate, { ...problem.birth })}
          </p>
        )}
      </div>
    </>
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

/** 고른 생일의 답 조각들이다. `brief` 는 쪽에 이미 나와 있는 값(환갑, 세는나이, 그해 띠의 삼재, 날짜 띠)을 뺀다. */
export function BirthdayAnswerPatches({
  locale,
  found: { birth, turn, answer },
  signs,
  copy,
  uxKey,
  brief = false,
}: {
  locale: BirthYearLocale;
  found: NonNullable<BirthdayPick["found"]>;
  signs: readonly SignFact[];
  copy: BirthdayToolCopy;
  uxKey: UxKey;
  brief?: boolean;
}): JSX.Element {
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
        <p data-ux-key={uxKey("answer")} className={`${KR_DISPLAY} text-balance`}>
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
              <span data-ux-key={uxKey("sign")} className={`${KR_HEADLINE} block`}>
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
        {samjae === undefined || span === undefined || (brief && common === branch) ? null : (
          <Fact wide={brief} term={tool.samjae} value={fillTemplate(tool.samjaeNow, { from: span[0], to: span[2] })}>
            <span className={`${NOTE} block`}>
              {samjae.stage === null
                ? fillTemplate(tool.samjaeNextNote, { previous: samjae.previous[2] })
                : fillTemplate(tool.samjaeNowNote, { order: copy.stageOrder[samjae.stage], next: samjae.next[0] })}
            </span>
          </Fact>
        )}
        {brief ? null : (
          <>
            <Fact term={tool.hwangap} value={fillTemplate(tool.hwangapValue, { year: answer.hwangapYear })}>
              <span className={`${NOTE} block`}>{tool.hwangapNote}</span>
            </Fact>
            <Fact term={tool.counting} value={fillTemplate(tool.countingValue, { age: answer.counting })} />
          </>
        )}
        <Fact
          wide={brief}
          term={tool.days}
          value={fillTemplate(tool.daysValue, { days: answer.dayNumber.toLocaleString("en-US") })}
        />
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
      {brief || answer.pin === null ? null : (
        <Patch tone="kr-saemosi">
          <h2 className={`${KR_HEADLINE} mb-4`}>{fillTemplate(tool.ribbonTitle, { year: turn.year })}</h2>
          <SignRibbon
            locale={locale}
            turn={turn}
            before={nameOf(previousBranch)}
            after={nameOf(branch)}
            copy={copy.ribbon}
            birthday={birth}
            uxKey={uxKey("ribbon")}
          />
        </Patch>
      )}
    </>
  );
}
