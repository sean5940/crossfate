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
import { todayInKorea } from "@/lib/date-tools/today";
import { formatBirthDate } from "@/lib/inputFormat";
import { checkPairBirth, EMPTY_PAIR_BIRTH, isCompleteBirthDate, type PairBirthDraft, type PairErrors } from "@/lib/pair-match/input";
import { loadPairReader } from "@/lib/pair-match/load";
import type { PairReading } from "@/lib/pair-match/read";

import { pairKey } from "./keys";
import { PairAnswer } from "./PairAnswer";
import { PairPaper } from "./PairPaper";
import { PersonFields, type Seat } from "./PersonFields";

type Drafts = Readonly<Record<Seat, PairBirthDraft>>;

interface Desk {
  drafts: Drafts;
  times: boolean;
  /** 답이 서 있으면 그 값이다. 고치는 동안에는 null 이다. */
  reading: PairReading | null;
}

const EMPTY: Desk = { drafts: { me: EMPTY_PAIR_BIRTH, other: EMPTY_PAIR_BIRTH }, times: false, reading: null };
const NO_ERRORS: Readonly<Record<Seat, PairErrors>> = { me: {}, other: {} };
const SEATS = ["me", "other"] as const;

/**
 * 다른 쪽에 다녀와도 답이 남게 이 탭의 메모리에만 두는 값이다. 새로 고치면 사라진다.
 * 서버에서는 아무도 쓰지 않아 늘 비어 있고, 그래서 첫 그림이 서버와 어긋나지 않는다.
 */
let kept: Desk | null = null;

export function PairDesk({
  copy,
  pageTitle,
  lunar,
  minAge,
  underAge,
  shareUrl,
  inviteHref,
}: {
  copy: PairToolCopy;
  pageTitle: string;
  lunar: boolean;
  minAge: number | null;
  /** 기준 나이에 못 미칠 때의 글이다. */
  underAge: string;
  shareUrl: string;
  inviteHref: string;
}): JSX.Element {
  const [desk, setDesk] = useState<Desk>(() => kept ?? EMPTY);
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
  const { drafts, times, reading } = desk;

  useEffect(() => {
    kept = desk;
  }, [desk]);

  // 한 칸을 떠나며 다듬는 일과 다음 칸의 입력이 겹칠 수 있어 늘 앞의 값에서 잇는다.
  function change(seat: Seat, part: Partial<PairBirthDraft>) {
    setDesk((now) => ({ ...now, drafts: { ...now.drafts, [seat]: { ...now.drafts[seat], ...part } } }));
  }

  function typeDate(seat: Seat, value: string) {
    // 다 찬 첫 칸에서 한 번만 넘긴다. 고치러 돌아온 사람은 그 칸에 머문다.
    const jump = seat === "me" && !moved.current && drafts.other.date === "" && value.length > drafts.me.date.length && isCompleteBirthDate(value);
    change(seat, { date: jump ? formatBirthDate(value) : value });
    if (!jump) return;
    moved.current = true;
    otherDate.current?.focus();
  }

  function toggleTimes() {
    const cleared = (draft: PairBirthDraft) => ({ ...draft, time: "" });
    setErrors(({ me, other }) => ({ me: { date: me.date }, other: { date: other.date } }));
    setDesk({ ...desk, times: !times, drafts: times ? { me: cleared(drafts.me), other: cleared(drafts.other) } : drafts });
  }

  async function read() {
    if (state === "busy") return;
    setState("busy");
    try {
      const now = new Date();
      const rules = { today: todayInKorea(now.getTime()), now, minAge };
      // 음력은 계산 묶음이 있어야 검사할 수 있다. 양력만 있으면 묶음을 받기 전에 틀린 칸을 알린다.
      const engine = SEATS.some((seat) => drafts[seat].calendar !== "solar") ? await loadPairReader() : null;
      const [me, other] = [checkPairBirth(drafts.me, rules, engine), checkPairBirth(drafts.other, rules, engine)];
      if (!me.ok || !other.ok) {
        const found = { me: me.ok ? {} : me.errors, other: other.ok ? {} : other.errors };
        setErrors(found);
        setState("idle");
        const wrong = found.me.date || found.me.time ? "me" : "other";
        (found[wrong].date ? dateRefs : timeRefs)[wrong].current?.focus();
        return;
      }
      const { readPair } = engine ?? (await loadPairReader());
      setErrors(NO_ERRORS);
      setState("idle");
      aim.current = "answer";
      setDesk({ ...desk, reading: readPair(me.input, other.input) });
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
          copy={copy}
          reading={reading}
          heading={heading}
          pageTitle={pageTitle}
          shareUrl={shareUrl}
          inviteHref={inviteHref}
          onAnother={() => reopen("other", { ...drafts, other: EMPTY_PAIR_BIRTH })}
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
              seat={seat}
              copy={copy}
              draft={drafts[seat]}
              errors={errors[seat]}
              dateError={errorText(seat)}
              lunar={lunar}
              times={times}
              dateRef={dateRefs[seat]}
              timeRef={timeRefs[seat]}
              onChange={(part) => change(seat, part)}
              onDate={(value) => typeDate(seat, value)}
              // 미리 받다 실패하면 누를 때 다시 받는다.
              onFocus={() => void loadPairReader().catch(() => undefined)}
              onEnter={() => void read()}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3">
          <button type="button" aria-expanded={times} data-ux-key={pairKey("times")} onClick={toggleTimes} className={`${KR_LABEL} inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4`}>
            {times ? form.closeTimes : form.openTimes}
          </button>
          {times ? <p className={`${KR_CAPTION} pb-3 text-(--kr-text-muted)`}>{form.timesNote}</p> : null}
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
