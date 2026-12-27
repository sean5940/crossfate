"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KitFigure } from "@/components/newyear/KitFigure";
import {
  KR_BODY,
  KR_CAPTION,
  KR_HEADLINE,
  KR_LABEL,
  KR_PRIMARY_BUTTON,
  KR_SECONDARY_BUTTON,
  KrIcon,
  KrPiece,
} from "@/components/newyear/kr-ui";
import { fillCopy, kitAlt, newyearCopy, newyearFamilyCopy } from "@/components/newyear/newyear-copy";
import { SQUEEZED_FORM } from "@/components/newyear/squeeze";
import { trackEvent } from "@/lib/analytics/client";
import { westernYear } from "@/lib/inputFormat";
import {
  FAMILY_SIZE,
  familyBranchOf,
  familyYearError,
  type FamilySign,
  type FamilyYearError,
} from "@/server/newyear/family";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";
import { shownYear } from "@/server/newyear/shown-year";
import type { NewyearLocale } from "@/server/newyear/texts";

const uxKey = (name: string) => `ux.newyear_screens.04.${name}`;

/** 이름표 글자 수다. 표의 첫 칸이 좁다. */
const NAME_MAX = 12;

interface Person {
  id: number;
  name: string;
  year: string;
}

interface FamilyRow {
  id: number;
  name: string;
  year: number;
  branch: number;
}

const blank = (id: number): Person => ({ id, name: "", year: "" });

/**
 * 가족 띠·삼재 입력과 표다. 셈은 이 브라우저 안에서 끝나고 넣은 값은 화면 상태에만 있다.
 * 서버·저장소·주소·분석 이벤트 어디에도 이름표와 태어난 해를 넣지 않는다.
 */
export function NewyearFamily({
  locale,
  signs,
}: {
  locale: NewyearLocale;
  /** 지지 번호 차례의 열두 띠다. */
  signs: readonly FamilySign[];
}) {
  const copy = newyearFamilyCopy(locale);
  const { form } = newyearCopy(locale);
  const id = useId();
  const noteId = `${id}-note`;

  const [people, setPeople] = useState<readonly Person[]>(() => Array.from({ length: FAMILY_SIZE.min }, (_, i) => blank(i)));
  const [errors, setErrors] = useState<Readonly<Record<number, FamilyYearError>>>({});
  const [rows, setRows] = useState<readonly FamilyRow[] | null>(null);

  const nextId = useRef<number>(FAMILY_SIZE.min);
  /** 다시 그린 뒤 옮겨 갈 요소의 id 다. */
  const focusAfter = useRef<string | null>(null);

  useEffect(() => {
    if (focusAfter.current === null) return;
    document.getElementById(focusAfter.current)?.focus();
    focusAfter.current = null;
  });

  const nameId = (person: number) => `${id}-name-${person}`;
  const yearId = (person: number) => `${id}-year-${person}`;
  const errorId = (person: number) => `${id}-error-${person}`;

  const change = (target: number, field: "name" | "year", value: string) =>
    setPeople((current) => current.map((person) => (person.id === target ? { ...person, [field]: value } : person)));

  const add = () => {
    if (people.length >= FAMILY_SIZE.max) return;
    const added = nextId.current++;
    focusAfter.current = nameId(added);
    setPeople([...people, blank(added)]);
  };

  const remove = (target: number) => {
    if (people.length <= FAMILY_SIZE.min) return;
    const at = people.findIndex((person) => person.id === target);
    const rest = people.filter((person) => person.id !== target);
    const next = rest[Math.min(at, rest.length - 1)];
    if (next !== undefined) focusAfter.current = nameId(next.id);
    setPeople(rest);
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => Number(key) !== target)));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: Record<number, FamilyYearError> = {};
    for (const person of people) {
      const error = familyYearError(person.year);
      if (error !== null) found[person.id] = error;
    }
    setErrors(found);
    const firstWrong = people.find((person) => found[person.id] !== undefined);
    if (firstWrong !== undefined) {
      focusAfter.current = yearId(firstWrong.id);
      return;
    }
    focusAfter.current = `${id}-result`;
    setRows(
      people.map((person) => {
        const year = Number(person.year);
        return { id: person.id, name: person.name.trim(), year, branch: familyBranchOf(year) };
      }),
    );
    trackEvent("newyear_family_result", { lang: locale });
  };

  const field = `${KR_BODY} h-14 w-full rounded-[4px] bg-(--kr-bg) px-3 tabular-nums`;
  const removable = people.length > FAMILY_SIZE.min;

  return (
    <>
      <TrackOnMount event="newyear_family_view" params={{ lang: locale }} />
      <KrPiece className={SQUEEZED_FORM.piece} as="div">
        {/* 입력 칸에 name 을 달지 않는다. 스크립트가 붙기 전에 누르면 브라우저가 폼을 GET 으로 보내 태어난 해가 주소에 실린다. */}
        <form onSubmit={onSubmit} noValidate className={`grid ${SQUEEZED_FORM.form}`}>
          <p>{copy.lead}</p>
          {people.map((person, index) => {
            const error = errors[person.id];
            const n = String(index + 1);
            return (
              <fieldset key={person.id} data-ux-key={uxKey("person")} className="min-w-0">
                <legend className="sr-only">{fillCopy(copy.person, { n })}</legend>
                <div
                  className={`grid items-end gap-2 ${
                    removable ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_48px]" : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
                  }`}
                >
                  <div className="min-w-0">
                    <label htmlFor={nameId(person.id)} className={`${KR_LABEL} mb-1.5 block`}>
                      {copy.nameField}
                    </label>
                    <input
                      id={nameId(person.id)}
                      type="text"
                      autoComplete="off"
                      maxLength={NAME_MAX}
                      value={person.name}
                      onChange={(event) => change(person.id, "name", event.target.value)}
                      data-ux-key={uxKey("name_field")}
                      className={`${field} border border-(--kr-text-muted)`}
                    />
                  </div>
                  <div className="min-w-0">
                    <label
                      htmlFor={yearId(person.id)}
                      className={`${KR_LABEL} mb-1.5 block ${error ? "font-bold text-(--kr-somok) dark:text-(--kr-text)" : ""}`}
                    >
                      {copy.yearField}
                    </label>
                    <input
                      id={yearId(person.id)}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={4}
                      value={person.year}
                      onChange={(event) => change(person.id, "year", westernYear(event.target.value, locale))}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId(person.id) : undefined}
                      data-ux-key={uxKey("year_field")}
                      className={`${field} ${
                        error ? "border-2 border-(--kr-somok) dark:border-(--kr-hongwha)" : "border border-(--kr-text-muted)"
                      }`}
                    />
                  </div>
                  {removable ? (
                    <button
                      type="button"
                      onClick={() => remove(person.id)}
                      aria-label={fillCopy(copy.remove, { n })}
                      data-ux-key={uxKey("remove_person")}
                      className="flex h-14 w-12 items-center justify-center rounded-[4px]"
                    >
                      <KrIcon name="close" size={20} />
                    </button>
                  ) : null}
                </div>
                {error ? (
                  <p
                    id={errorId(person.id)}
                    data-ux-key={uxKey("field_error")}
                    className={`${KR_LABEL} mt-2 text-(--kr-somok) dark:text-(--kr-text)`}
                  >
                    {copy.errors[error]}
                  </p>
                ) : null}
              </fieldset>
            );
          })}
          {people.length < FAMILY_SIZE.max ? (
            <button type="button" onClick={add} data-ux-key={uxKey("add_person")} className={KR_SECONDARY_BUTTON}>
              <KrIcon name="add" size={20} />
              {copy.add}
            </button>
          ) : (
            <p className={`${KR_LABEL} text-center`}>{copy.full}</p>
          )}
          <div>
            <button type="submit" aria-describedby={noteId} data-ux-key={uxKey("submit")} className={KR_PRIMARY_BUTTON}>
              {copy.submit}
            </button>
            <p id={noteId} className={`${KR_CAPTION} mt-2 text-center`}>
              {copy.privacy}
            </p>
          </div>
          {Object.keys(errors).length > 0 ? (
            <p role="alert" className="sr-only">
              {form.errorTitle}
            </p>
          ) : null}
        </form>
      </KrPiece>
      {rows === null ? null : (
        <KrPiece labelledBy={`${id}-result`}>
          <h2 id={`${id}-result`} tabIndex={-1} className={`${KR_HEADLINE} scroll-mt-4`}>
            {copy.resultTitle}
          </h2>
          <FamilyTable locale={locale} rows={rows} signs={signs} labelledBy={`${id}-result`} />
        </KrPiece>
      )}
    </>
  );
}

/** 사람마다 두 줄이다. 윗줄에 이름표·띠·삼재를, 아랫줄에 한 줄 띠 글을 둬 좁은 폭에서도 옆으로 밀리지 않는다. */
function FamilyTable({
  locale,
  rows,
  signs,
  labelledBy,
}: {
  locale: NewyearLocale;
  rows: readonly FamilyRow[];
  signs: readonly FamilySign[];
  labelledBy: string;
}) {
  const copy = newyearFamilyCopy(locale);
  const { result } = newyearCopy(locale);
  return (
    <table aria-labelledby={labelledBy} data-ux-key={uxKey("table")} className="mt-3 w-full table-fixed border-collapse text-left">
      <thead>
        <tr className={KR_CAPTION}>
          <th scope="col" className="w-[30%] py-2 pr-2 font-medium">
            {copy.columnPerson}
          </th>
          <th scope="col" className="w-[38%] py-2 pr-2 font-medium">
            {copy.columnSign}
          </th>
          <th scope="col" className="py-2 font-medium">
            {copy.columnSamjae}
          </th>
        </tr>
      </thead>
      {rows.map((row) => {
        const sign = signs[row.branch];
        if (sign === undefined) return null;
        const asset = kitAssetOfBranch(row.branch);
        const born = fillCopy(copy.born, { year: String(shownYear(locale, row.year)) });
        return (
          <tbody key={row.id} data-ux-key={uxKey("table_person")} className="border-t border-(--kr-seam-line)">
            <tr className="align-middle">
              <th scope="rowgroup" className="pt-3 pr-2 font-normal">
                {row.name === "" ? (
                  <span className={`${KR_LABEL} block font-bold`}>{born}</span>
                ) : (
                  <>
                    <span className={`${KR_LABEL} block font-bold [overflow-wrap:anywhere]`}>{row.name}</span>
                    <span className={`${KR_CAPTION} block tabular-nums`}>{born}</span>
                  </>
                )}
              </th>
              <td className="pt-3 pr-2">
                <span className="flex flex-wrap items-center gap-x-2">
                  <KitFigure asset={asset} size={160} box={40} alt={kitAlt(locale, "grid", asset)} />
                  <span className={`${KR_LABEL} font-bold`}>{fillCopy(result.ddiName, { name: sign.name })}</span>
                </span>
              </td>
              <td className="pt-3">
                <span
                  className={`${KR_LABEL} inline-block ${
                    sign.stage === "none"
                      ? ""
                      : "bg-(--kr-jjok) px-2 py-0.5 font-bold text-(--kr-mosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)"
                  }`}
                >
                  {copy.stages[sign.stage]}
                </span>
              </td>
            </tr>
            <tr>
              <td colSpan={3} className={`${KR_BODY} pt-2 pb-4`}>
                {sign.line}
              </td>
            </tr>
          </tbody>
        );
      })}
    </table>
  );
}
