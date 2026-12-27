/**
 * 여자분의 본관과 성을 받는 칸이다. 한국어판은 본관과 성을 한글로 받고 다른 판은 성만 받아 그 성의 본관을 목록으로 보인다.
 * 넣은 글은 이 컴포넌트의 상태에만 있고 고른 본관만 `onClan` 으로 올린다. 다른 분으로 바꾸면 부르는 쪽이 `key` 를 바꿔 모두 지운다.
 */
import { useId, useState, type JSX, type ReactNode } from "react";

import { clansOfSurname, placeMatches, readClan, type AbroadClan, type Clan, type JibangKin } from "@crossfate/engines/jibang";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { choiceClass, Field } from "@/components/ui/Field";
import type { ClanByHangul, ClanByList, JibangToolCopy } from "@/content/jesa/jibang-copy/types";
import { fmt } from "@/i18n/format";
import { GLYPH_BOX, type JibangGlyphs } from "@/lib/jibang/glyphs";

import { JibangGlyph } from "./JibangSheet";
import { jesaKey } from "./keys";

export interface PickedClan {
  clan: Clan;
  /** 본관과 성을 읽는 소리다. 한글 소리를 그대로 쓰는 판은 null 이다. */
  spoken: string | null;
}

interface ClanFormProps {
  kin: JibangKin;
  copy: JibangToolCopy;
  glyphs: JibangGlyphs | null;
  onClan: (clan: PickedClan | null) => void;
}

const NOT_THIS = "none";
/** 이보다 많으면 땅 이름으로 줄을 위로 올리는 칸을 둔다. */
const SHORT_LIST = 8;
const FIELD = { autoComplete: "off", autoCorrect: "off", spellCheck: false } as const;

const clanId = (clan: Clan): string => clan.seatHanja + clan.surnameHanja;

export function ClanForm(props: ClanFormProps): JSX.Element | null {
  const { byHangul, byList } = props.copy;
  if (byHangul !== null) return <TypedClan {...props} words={byHangul} />;
  return byList === null ? null : <ListedClan {...props} words={byList} />;
}

function TypedClan({ kin, copy, glyphs, onClan, words }: ClanFormProps & { words: ClanByHangul }): JSX.Element {
  const [seat, setSeat] = useState("");
  const [surname, setSurname] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const reading = readClan(seat, surname);
  const note = reading.status === "typing" || reading.status === "found" ? null : words.notes[reading.status];

  function type(set: (value: string) => void, value: string) {
    set(value);
    setPicked(null);
    onClan(null);
  }

  return (
    <Shell kin={kin} copy={copy} husband={words.husbands[kin] ?? ""} note={note} fields={
      <div className="grid grid-cols-2 gap-3">
        <Field {...FIELD} maxLength={8} label={words.seat} placeholder={words.seatHint} uxKey={jesaKey("jibang", "seat")} value={seat} onChange={(event) => type(setSeat, event.target.value)} />
        <Field {...FIELD} maxLength={8} label={copy.clan.surname} placeholder={copy.clan.surnameHint} uxKey={jesaKey("jibang", "surname")} value={surname} onChange={(event) => type(setSurname, event.target.value)} />
      </div>
    }>
      {reading.status === "found" && glyphs !== null ? (
        <ClanChoices
          copy={copy}
          glyphs={glyphs}
          clans={reading.clans}
          picked={picked}
          onPick={(id) => {
            const clan = reading.clans.find((one) => clanId(one) === id);
            setPicked(id);
            onClan(clan === undefined ? null : { clan, spoken: null });
          }}
          row={(clan) => {
            const place = words.places[clan.seatHanja];
            return (
              <>
                {clan.seat} {clan.surname}씨
                {place !== undefined ? <span className={`${KR_CAPTION} block`}>{place}</span> : reading.clans.length > 1 ? <SpokenHanja clan={clan} /> : null}
              </>
            );
          }}
        />
      ) : null}
    </Shell>
  );
}

function ListedClan({ kin, copy, glyphs, onClan, words }: ClanFormProps & { words: ClanByList }): JSX.Element {
  const [surname, setSurname] = useState("");
  const [place, setPlace] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  /** 글자를 넣는 동안에는 못 찾았다고 말하지 않는다. */
  const [left, setLeft] = useState(false);
  const { row: rowName, old } = words;
  const found = clansOfSurname(surname);
  const ordered = rowName === null ? found : found.toSorted((a, b) => a.place.localeCompare(b.place, "en"));
  // 넣은 땅과 맞는 줄을 위로 올리기만 한다. 걸러 내면 다른 철자로 넣은 사람이 자기 본관을 못 본다.
  const clans = ordered.toSorted((a, b) => Number(placeMatches(b, place)) - Number(placeMatches(a, place)));

  function pick(id: string) {
    const clan = clans.find((one) => clanId(one) === id);
    setPicked(id);
    onClan(clan === undefined ? null : { clan, spoken: fmt(copy.reading.clan ?? "", { place: clan.place, family: clan.family, hanja: clanId(clan) }) });
  }

  return (
    <Shell kin={kin} copy={copy} husband="" note={left && surname.trim() !== "" && found.length === 0 ? words.unknown : null} fields={
      <div className="max-w-[320px]">
        <Field
          {...FIELD}
          maxLength={24}
          label={copy.clan.surname}
          placeholder={copy.clan.surnameHint}
          uxKey={jesaKey("jibang", "surname")}
          value={surname}
          onBlur={() => setLeft(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") setLeft(true);
          }}
          onChange={(event) => {
            setSurname(event.target.value);
            setPlace("");
            setPicked(null);
            setLeft(false);
            onClan(null);
          }}
        />
      </div>
    }>
      {clans.length > 0 && glyphs !== null ? (
        <ClanChoices
          copy={copy}
          glyphs={glyphs}
          clans={clans}
          picked={picked}
          onPick={pick}
          finder={
            clans.length > SHORT_LIST ? (
              <div className="mt-2 max-w-[320px]">
                <Field {...FIELD} maxLength={24} label={words.place} placeholder={words.placeHint} uxKey={jesaKey("jibang", "place")} value={place} onChange={(event) => setPlace(event.target.value)} />
                <p className={`${KR_CAPTION} mt-1.5`}>{fmt(words.count, { n: clans.length })}</p>
              </div>
            ) : null
          }
          row={(clan) => (
            <>
              {rowName === null ? null : <span className="block">{fmt(rowName, { place: clan.place, family: clan.family })}</span>}
              <span className={rowName === null ? "" : KR_CAPTION}>
                {old === null || clan.oldPlace === null ? null : `${fmt(old, { old: clan.oldPlace })} · `}
                <span lang="ko" className="whitespace-nowrap">
                  {clan.seat} {clan.surname}씨
                </span>
              </span>
              {clans.length > 1 ? <SpokenHanja clan={clan} /> : null}
            </>
          )}
        />
      ) : null}
    </Shell>
  );
}

function Shell({ kin, copy, husband, fields, note, children }: { kin: JibangKin; copy: JibangToolCopy; husband: string; fields: ReactNode; note: string | null; children: ReactNode }): JSX.Element {
  const { clan: words, names } = copy;
  const name = names[kin] ?? "";
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="mt-8 border-t border-(--kr-seam-line) pt-5">
      <h3 id={titleId} className={KR_BRAND}>
        {fmt(words.title, { name })}
      </h3>
      <p className={`${KR_BODY} mt-1`}>{words.lead}</p>
      <div className="mt-3">{fields}</div>
      <p className={`${KR_LABEL} mt-2`}>{fmt(words.own, { name, husband })}</p>
      <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>{words.privacy}</p>
      <div role="status">{note === null ? null : <p className={`${KR_BODY} mt-3 border-l-4 border-(--kr-text) pl-3`}>{note}</p>}</div>
      {children}
    </section>
  );
}

interface ClanChoicesProps<T extends Clan> {
  copy: JibangToolCopy;
  glyphs: JibangGlyphs;
  clans: readonly T[];
  picked: string | null;
  finder?: ReactNode;
  row: (clan: T) => ReactNode;
  onPick: (id: string) => void;
}

function ClanChoices<T extends Clan | AbroadClan>({ copy, glyphs, clans, picked, finder = null, row, onPick }: ClanChoicesProps<T>): JSX.Element {
  const group = useId();
  return (
    <fieldset data-ux-key={jesaKey("jibang", "clan")} className="mt-4 min-w-0">
      <legend className={`${KR_BODY} font-bold`}>{copy.clan.pick}</legend>
      {finder}
      {/* 안쪽 여백 4px 은 초점 테두리가 잘리지 않게 한다. */}
      <div className={`grid gap-2 ${clans.length > SHORT_LIST ? "-mx-1 mt-1 max-h-[340px] overflow-y-auto overscroll-contain border-y border-(--kr-seam-line) p-1" : "mt-2"}`}>
        {clans.map((clan) => {
          const id = clanId(clan);
          return (
            <label key={id} className={`${choiceClass(picked === id)} justify-start! gap-3 px-4!`}>
              <input type="radio" name={group} value={id} checked={picked === id} onChange={() => onPick(id)} className="sr-only" />
              <HanjaRow glyphs={glyphs} text={`${id}\u6c0f`} />
              <span className="min-w-0 text-left">{row(clan)}</span>
            </label>
          );
        })}
      </div>
      <label className={`${choiceClass(picked === NOT_THIS)} mt-2 justify-start! px-4!`}>
        <input type="radio" name={group} value={NOT_THIS} checked={picked === NOT_THIS} onChange={() => onPick(NOT_THIS)} className="sr-only" />
        {copy.clan.not}
      </label>
      <div role="status">{picked === NOT_THIS ? <p className={`${KR_BODY} mt-3`}>{copy.noHanja}</p> : null}</div>
    </fieldset>
  );
}

/** 소리가 같은 후보 둘이 낭독기에서 같은 이름이 되지 않게 한다. */
function SpokenHanja({ clan }: { clan: Clan }): JSX.Element {
  return (
    <span lang="ko-Hani" className="sr-only">
      {" "}
      {clanId(clan)}
    </span>
  );
}

/** 가로로 놓은 한자다. 기기 글꼴마다 획이 달라 보이지 않게 종이와 같은 윤곽선으로 그린다. */
function HanjaRow({ glyphs, text }: { glyphs: JibangGlyphs; text: string }): JSX.Element {
  const chars = [...text];
  return (
    <svg viewBox={`0 0 ${chars.length * GLYPH_BOX} ${GLYPH_BOX}`} aria-hidden="true" focusable="false" className="h-8 w-auto shrink-0 fill-current">
      {chars.map((char, at) => (
        <JibangGlyph key={at} glyphs={glyphs} char={char} x={(at + 0.5) * GLYPH_BOX} y={GLYPH_BOX / 2} size={GLYPH_BOX * 0.94} />
      ))}
    </svg>
  );
}
