"use client";

/**
 * 두 생일을 받는 종이와 답이다. 셈은 이 브라우저가 하고 생일은 어디로도 보내지 않는다.
 * 값은 리액트 상태와 아래 `kept` 에만 있다. 저장소, 쿠키, 주소, 방문 기록에 쓰지 않는다.
 */
import { useEffect, useRef, useState, type JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { PairToolCopy } from "@/content/pair-match/types";
import { fmt } from "@/i18n/format";
import type { MatchPageLocale } from "@/i18n/match-page-locales";
import { todayInKorea } from "@/lib/date-tools/today";
import { formatBirthDate, toWesternBirthDate } from "@/lib/inputFormat";
import { asksPlace, type BornDefault } from "@/lib/pair-match/born";
import { checkPairBirth, emptyPairBirth, isCompleteBirthDate, type PairBirthDraft, type PairErrors } from "@/lib/pair-match/input";
import { loadPairReader } from "@/lib/pair-match/load";
import type { PairReading } from "@/lib/pair-match/read";

import { filledPlace } from "./born-place";
import { pairKey } from "./keys";
import { PairAnswer } from "./PairAnswer";
import { PairPaper } from "./PairPaper";
import { PersonFields, type Seat } from "./PersonFields";

type Drafts = Readonly<Record<Seat, PairBirthDraft>>;

interface Desk {
  drafts: Drafts;
  times: boolean;
  /** 나라 한 줄을 펼쳐 사람마다 고르는 중이다. */
  places: boolean;
  /** 답이 서 있으면 그 값이다. 고치는 동안에는 null 이다. */
  reading: PairReading | null;
}

function emptyDesk(born: BornDefault): Desk {
  const blank = emptyPairBirth(born);
  return { drafts: { me: blank, other: blank }, times: false, places: false, reading: null };
}

const NO_ERRORS: Readonly<Record<Seat, PairErrors>> = { me: {}, other: {} };
const SEATS = ["me", "other"] as const;

/** 다 친 날짜로 읽히지만 한 글자가 더 올 수 있다. 구분자 뒤의 날 한 자리와, 번체에서 날부터 친 2010년대 생일(`0801201`)이 민국 해로 읽히는 때다. */
function mayGrow(value: string, locale: MatchPageLocale): boolean {
  return /\D\d$/.test(value) || (locale === "zh-hant" && /^(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])20[12]$/.test(value));
}

const TEXT_BUTTON = `${KR_LABEL} inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4`;

/**
 * 다른 쪽에 다녀와도 답이 남게 이 탭의 메모리에만 두는 값이다. 새로 고치면 사라진다.
 * 서버에서는 아무도 쓰지 않아 늘 비어 있고, 그래서 첫 그림이 서버와 어긋나지 않는다.
 * 언어마다 묻는 칸이 달라 언어를 바꾸면 비운 채로 연다.
 */
let kept: { locale: MatchPageLocale; desk: Desk } | null = null;

export function PairDesk({
  locale,
  copy,
  born,
  bornCountry,
  pageTitle,
  lunar,
  minAge,
  underAge,
  shareUrl,
  inviteHref,
}: {
  locale: MatchPageLocale;
  copy: PairToolCopy;
  born: BornDefault;
  /** 처음 골라 둔 나라의 이름이다. 서버와 브라우저의 이름표가 다를 수 있어 서버가 정한다. */
  bornCountry: string;
  pageTitle: string;
  lunar: boolean;
  minAge: number | null;
  /** 기준 나이에 못 미칠 때의 글이다. */
  underAge: string;
  shareUrl: string;
  inviteHref: string;
}): JSX.Element {
  const [desk, setDesk] = useState<Desk>(() => (kept?.locale === locale ? kept.desk : emptyDesk(born)));
  const [errors, setErrors] = useState(NO_ERRORS);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  /** 화면이 바뀐 뒤에 초점을 둘 자리다. */
  const aim = useRef<"answer" | Seat | null>(null);
  const moved = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [myDate, otherDate, myTime, otherTime] = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  const dateRefs = { me: myDate, other: otherDate };
  const timeRefs = { me: myTime, other: otherTime };
  const { form } = copy;
  const { drafts, times, places, reading } = desk;

  useEffect(() => {
    kept = { locale, desk };
  }, [locale, desk]);

  // 한 칸을 떠나며 다듬는 일과 다음 칸의 입력이 겹칠 수 있어 늘 앞의 값에서 잇는다.
  function change(seat: Seat, part: Partial<PairBirthDraft>) {
    setDesk((now) => ({ ...now, drafts: { ...now.drafts, [seat]: { ...now.drafts[seat], ...part } } }));
  }

  function typeDate(seat: Seat, value: string) {
    // 불기와 민국 해는 서기로 바꾼 뒤에 다 찼는지 본다. 한국어의 여섯 자리는 치는 도중인지 알 수 없어 칸을 떠날 때 푼다.
    const western = locale === "ko" ? value : toWesternBirthDate(value, locale, new Date());
    // 다 찬 첫 칸에서 한 번만 넘긴다. 고치러 돌아온 사람은 그 칸에 머문다.
    const jump = seat === "me" && !moved.current && drafts.other.date === "" && value.length > drafts.me.date.length && isCompleteBirthDate(western) && !mayGrow(value, locale);
    change(seat, { date: jump ? formatBirthDate(western) : value });
    if (!jump) return;
    moved.current = true;
    otherDate.current?.focus();
  }

  function toggleTimes() {
    const cleared = (draft: PairBirthDraft) => ({ ...draft, time: "" });
    setErrors(({ me, other }) => ({ me: { date: me.date }, other: { date: other.date } }));
    setDesk({ ...desk, times: !times, drafts: times ? { me: cleared(drafts.me), other: cleared(drafts.other) } : drafts });
  }

  /** 보이지 않는 칸의 나라와 도시로는 셈하지 않는다. */
  const bornOf = (draft: PairBirthDraft) => (asksPlace(born.ask, places, draft) ? draft : born);

  function togglePlaces() {
    const { country, place } = born;
    const back = (draft: PairBirthDraft) => ({ ...draft, country, place });
    setDesk({ ...desk, places: !places, drafts: places ? { me: back(drafts.me), other: back(drafts.other) } : drafts });
  }

  /** 칸에 손이 가면 미리 받는다. 실패하면 누를 때 다시 받는다. */
  function prepare(seat: Seat) {
    void Promise.all([loadPairReader(), filledPlace(bornOf(drafts[seat]))]).catch(() => undefined);
  }

  async function read() {
    if (state === "busy") return;
    setState("busy");
    try {
      const now = new Date();
      const rules = { locale, today: todayInKorea(now.getTime()), now, minAge };
      // 칸을 벗어나지 않고 자판의 보내기를 누르면 해가 아직 적은 그대로다.
      const full = (draft: PairBirthDraft) => ({ ...draft, date: toWesternBirthDate(draft.date, locale, now) });
      const sent = { me: full(drafts.me), other: full(drafts.other) };
      // 음력은 계산 묶음이 있어야 검사할 수 있다. 양력만 있으면 묶음을 받기 전에 틀린 칸을 알린다.
      const engine = SEATS.some((seat) => sent[seat].calendar !== "solar") ? await loadPairReader() : null;
      const check = (seat: Seat, place: string) => checkPairBirth({ ...sent[seat], country: bornOf(drafts[seat]).country, place }, rules, engine);
      const [me, other] = [check("me", ""), check("other", "")];
      if (!me.ok || !other.ok) {
        const found = { me: me.ok ? {} : me.errors, other: other.ok ? {} : other.errors };
        setErrors(found);
        setState("idle");
        const wrong = found.me.date || found.me.time ? "me" : "other";
        (found[wrong].date ? dateRefs : timeRefs)[wrong].current?.focus();
        return;
      }
      const { readPair } = engine ?? (await loadPairReader());
      // 날짜와 시각이 맞은 뒤에 태어난 곳을 채워 그곳의 시각으로 다시 읽는다.
      const [mine, theirs] = await Promise.all([filledPlace(bornOf(sent.me)), filledPlace(bornOf(sent.other))]);
      const [one, two] = [check("me", mine), check("other", theirs)];
      if (!one.ok || !two.ok) throw new Error("태어난 곳을 읽지 못했다");
      setErrors(NO_ERRORS);
      setState("idle");
      aim.current = "answer";
      setDesk({ ...desk, drafts: sent, reading: readPair(one.input, two.input, locale) });
    } catch {
      setState("failed");
    }
  }

  function reopen(seat: Seat, next: Drafts) {
    moved.current = true;
    aim.current = seat;
    setDesk({ ...desk, drafts: next, reading: null });
  }

  useEffect(() => {
    if (aim.current === null) return;
    const target = { answer: heading, me: myDate, other: otherDate }[aim.current].current;
    aim.current = null;
    target?.focus();
    target?.scrollIntoView({ block: "nearest" });
  }, [desk, myDate, otherDate]);

  function errorText(seat: Seat): string | null {
    const error = errors[seat].date;
    if (error === undefined) return null;
    if (error === "underAge") return underAge;
    if (error === "empty") return seat === "me" ? form.errors.shape : form.errors.emptyOther;
    return form.errors[error];
  }

  if (reading !== null) {
    return (
      <>
        <div className="mb-2 flex flex-wrap items-center">
          <p data-ux-key={pairKey("births")} className={`${KR_CAPTION} tabular-nums`}>
            {SEATS.map((seat) => (
              <span key={seat} className="mr-3 inline-block">
                {seat === "me" ? copy.me : copy.other} {dateText(copy, drafts[seat])}
              </span>
            ))}
          </p>
          <button type="button" data-ux-key={pairKey("edit")} onClick={() => reopen("me", drafts)} className={`${KR_CAPTION} -my-1 inline-flex min-h-11 cursor-pointer items-center px-1 underline underline-offset-4`}>
            {form.edit}
          </button>
        </div>
        <PairAnswer
          locale={locale}
          copy={copy}
          reading={reading}
          heading={heading}
          pageTitle={pageTitle}
          shareUrl={shareUrl}
          inviteHref={inviteHref}
          onAnother={() => reopen("other", { ...drafts, other: emptyPairBirth(born) })}
        />
      </>
    );
  }

  return (
    <>
      <p className={`${KR_LABEL} mb-3`}>
        {copy.lead.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <PairPaper faint className="px-4 pt-1.5 pb-4 min-[600px]:px-6">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-1 min-[840px]:grid-cols-2">
          {SEATS.map((seat) => (
            <PersonFields
              key={seat}
              locale={locale}
              seat={seat}
              copy={copy}
              asksBorn={asksPlace(born.ask, places, drafts[seat])}
              draft={drafts[seat]}
              errors={errors[seat]}
              dateError={errorText(seat)}
              lunar={lunar}
              times={times}
              dateRef={dateRefs[seat]}
              timeRef={timeRefs[seat]}
              onChange={(part) => change(seat, part)}
              onDate={(value) => typeDate(seat, value)}
              onFocus={() => prepare(seat)}
              onEnter={() => void read()}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3">
          {born.ask === "line" && copy.born !== null ? (
            <p className={`${KR_LABEL} mr-3 flex flex-wrap items-center gap-x-2`}>
              {places ? null : <span data-ux-key={pairKey("born")}>{fmt(copy.born.bornIn, { country: bornCountry })}</span>}
              <button type="button" aria-expanded={places} data-ux-key={pairKey("places")} onClick={togglePlaces} className={TEXT_BUTTON}>
                {places ? fmt(copy.born.reset, { country: bornCountry }) : copy.born.change}
              </button>
            </p>
          ) : null}
          <button type="button" aria-expanded={times} data-ux-key={pairKey("times")} onClick={toggleTimes} className={TEXT_BUTTON}>
            {times ? form.closeTimes : form.openTimes}
          </button>
          {times ? <p className={`${KR_CAPTION} pb-3 text-(--kr-text-muted) min-[600px]:pb-0`}>{form.timesNote}</p> : null}
        </div>
        <div role="status">{state === "failed" ? <p className={`${FIELD_ERROR_CLASS} mb-2`}>{form.errors.load}</p> : null}</div>
        <Button uxKey={pairKey("submit")} aria-busy={state === "busy" || undefined} onClick={() => void read()} className="min-[840px]:max-w-[calc(50%-1rem)]">
          {state === "failed" ? form.retry : form.submit}
        </Button>
      </PairPaper>
      <noscript>
        <p className={`${KR_BODY} mt-3`}>{copy.noscript}</p>
      </noscript>
    </>
  );
}

function dateText({ form }: PairToolCopy, { date, calendar }: PairBirthDraft): string {
  if (calendar === "solar") return formatBirthDate(date);
  return fmt(calendar === "leap" ? form.leapDate : form.lunarDate, { date: formatBirthDate(date) });
}
