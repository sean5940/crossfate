"use client";

import { useId, useState, type FormEvent, type JSX, type Ref } from "react";

import type { LeapRule, LunarDay } from "@crossfate/engines/anniversary";

import { KR_BRAND, KR_CAPTION, KR_LABEL, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { choiceClass, FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { fmt } from "@/i18n/format";
import { lunarDayError, NAME_MAX, type HomeDate, type HomeDateKind } from "@/lib/lunar/family";
import type { LunarWords } from "@/lib/lunar/words";

import { LeapCheck, NumberField } from "./ConvertCard";
import { lunarKey } from "./keys";

/** 여럿 중 하나를 고르는 줄이다. */
export function Choices<T extends string>({
  legend,
  options,
  value,
  uxKey,
  onChange,
}: {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  uxKey: string;
  onChange: (value: T) => void;
}): JSX.Element {
  const group = useId();
  return (
    <fieldset data-ux-key={uxKey}>
      <legend className={`${KR_CAPTION} mb-1 font-medium`}>{legend}</legend>
      <div className="flex gap-2">
        {options.map((option) => (
          <label key={option.value} className={choiceClass(option.value === value)}>
            <input type="radio" name={group} checked={option.value === value} onChange={() => onChange(option.value)} className="sr-only" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function LeapRuleChoices({ words, value, uxKey, onChange }: { words: LunarWords; value: LeapRule; uxKey: string; onChange: (rule: LeapRule) => void }): JSX.Element {
  const { leapRule } = words.tool.ten;
  const options = (["plain", "leap", "both"] as const).map((rule) => ({ value: rule, label: leapRule[rule] }));
  return (
    <div>
      <Choices legend={leapRule.legend} options={options} value={value} uxKey={uxKey} onChange={onChange} />
      <p className={`${KR_CAPTION} mt-1.5`}>{leapRule.note}</p>
    </div>
  );
}

/** 한 사람 몫을 받는다. 더하면 칸을 비우고 이름 칸으로 돌아가 다음 사람을 이어서 넣는다. */
export function FamilyForm({
  words,
  start,
  startRule,
  nameRef,
  onAdd,
}: {
  words: LunarWords;
  /** 맨 위에서 고른 음력 날짜다. 같은 날짜를 다시 치게 하지 않는다. */
  start: LunarDay | null;
  startRule: LeapRule;
  nameRef: Ref<HTMLInputElement>;
  onAdd: (date: Omit<HomeDate, "id">) => void;
}): JSX.Element {
  const { family, convert } = words.tool;
  const id = useId();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<HomeDateKind>("birthday");
  const [month, setMonth] = useState(start === null ? "" : String(start.month));
  const [day, setDay] = useState(start === null ? "" : String(start.day));
  const [leap, setLeap] = useState(start?.leap ?? false);
  const [leapRule, setLeapRule] = useState<LeapRule>(startRule);
  const [eve, setEve] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (month === "" || day === "") {
      setError(family.missingDate);
      return;
    }
    const date = { month: Number(month), day: Number(day), leap };
    const wrong = lunarDayError(date);
    if (wrong !== null) {
      setError(fmt(convert.errors[wrong], { m: date.month }));
      return;
    }
    onAdd({ ...date, name: name.trim(), kind, leapRule: leap ? leapRule : "plain", eve: kind === "jesa" && eve });
    setName("");
    setKind("birthday");
    setEve(false);
    setMonth("");
    setDay("");
    setLeap(false);
    setLeapRule("plain");
    setError(null);
  }

  return (
    <form onSubmit={submit} noValidate autoComplete="off" aria-labelledby={`${id}-title`} className="grid gap-4">
      <h3 id={`${id}-title`} className={KR_BRAND}>
        {family.formTitle}
      </h3>
      <div>
        <label htmlFor={`${id}-name`} className={`${KR_CAPTION} mb-0.5 block font-medium`}>
          {family.name}
        </label>
        <input
          ref={nameRef}
          id={`${id}-name`}
          type="text"
          autoComplete="off"
          maxLength={NAME_MAX}
          placeholder={family.namePlaceholder}
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby={`${id}-name-note`}
          data-ux-key={lunarKey("name_field")}
          className={`${FIELD_COMPACT_CLASS} placeholder:text-(--kr-text-muted)`}
        />
        <p id={`${id}-name-note`} className={`${KR_CAPTION} mt-1`}>
          {family.nameNote}
        </p>
      </div>
      <Choices
        legend={family.kind}
        options={(["birthday", "jesa"] as const).map((value) => ({ value, label: family.kinds[value] }))}
        value={kind}
        uxKey={lunarKey("kind")}
        onChange={setKind}
      />
      <div>
        <div className="grid grid-cols-2 gap-2">
          <NumberField label={family.month} value={month} digits={2} uxKey={lunarKey("home_month")} describedBy={`${id}-date-note`} invalid={error !== null} onChange={setMonth} />
          <NumberField label={family.day} value={day} digits={2} uxKey={lunarKey("home_day")} describedBy={`${id}-date-note`} invalid={error !== null} onChange={setDay} />
        </div>
        <div id={`${id}-date-note`}>
          {error === null ? null : (
            <p role="alert" className={`${FIELD_ERROR_CLASS} mt-2`}>
              {error}
            </p>
          )}
          <p className={`${KR_CAPTION} mt-1`}>{kind === "jesa" ? family.jesaNote : family.solarNote}</p>
        </div>
        <LeapCheck label={convert.leap} checked={leap} uxKey={lunarKey("home_leap")} onChange={setLeap} />
      </div>
      {leap ? <LeapRuleChoices words={words} value={leapRule} uxKey={lunarKey("home_leap_rule")} onChange={setLeapRule} /> : null}
      {kind === "jesa" ? (
        <Choices
          legend={family.eve.legend}
          options={(["same", "eve"] as const).map((value) => ({ value, label: family.eve[value] }))}
          value={eve ? "eve" : "same"}
          uxKey={lunarKey("eve")}
          onChange={(value) => setEve(value === "eve")}
        />
      ) : null}
      <button type="submit" data-ux-key={lunarKey("add")} className={KR_SECONDARY_BUTTON}>
        <KrIcon name="add" size={20} />
        {family.add}
      </button>
      <p className={KR_LABEL}>{family.solarDates}</p>
    </form>
  );
}
