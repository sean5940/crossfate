"use client";

// 생일을 넣고 이름 셋을 받아 카드로 만드는 화면이다. 생일은 이 탭 안에서만 쓰고 어디에도 보내지 않는다.
import { useEffect, useEffectEvent, useRef, useState, type JSX } from "react";

import type { KoreanName, NameReading, NameWish } from "@crossfate/engines/korean-name";

import { BirthDateField, birthProblem, datePartId, type BirthProblem, type DatePart } from "@/components/date-tools/BirthDateField";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { choiceClass, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { KoreanNameCopy, NameTexts } from "@/content/korean-name";
import { fmt } from "@/i18n/format";
import type { KoreanNameLocale } from "@/i18n/korean-name-locales";
import { checkBirthDraft, readStoredBirth, storeBirth, tabStorage, type BirthDraftError, type DateToolBirthDraft } from "@/lib/date-tools/birth";
import { todayFor } from "@/lib/date-tools/today";
import { nameJoins } from "@/lib/korean-name/joins";
import { loadCards, loadNames, type NameCards } from "@/lib/korean-name/load";
import { CARD_SHAPES, type CardShape } from "@/lib/korean-name/shapes";

import { nameKey } from "./keys";
import { NameQuilt } from "./NameQuilt";
import { NameTags } from "./NameTags";
import { ResultTitle } from "./NameText";

/** 만세력 문구 가운데 이 화면이 쓰는 것만 받는다. */
export type BirthWords = Pick<DateToolScreenCopy, "errors" | "failReason" | "offlineTitle" | "offlineReason" | "retry" | "edit"> & {
  birth: DateToolScreenCopy["birth"];
  date: Pick<DateToolScreenCopy["date"], "full" | "months">;
  elements: DateToolScreenCopy["names"]["elements"];
};

type Draft = Pick<DateToolBirthDraft, DatePart>;
type Status = "input" | "loading" | "failed" | "offline" | "result";

const WISHES: readonly NameWish[] = ["f", "m", "any"];
const RESULT_TITLE_ID = "korean-name-result";
const CARD_TITLE_ID = "korean-name-card";
/** 이보다 빨리 끝난 계산에는 기다림을 그리지 않는다. */
const WAITING_DELAY_MS = 300;

/** 만세력에서 넣은 시각과 출생지는 날짜가 같을 때만 남긴다. */
function rememberBirth(draft: Draft): void {
  const storage = tabStorage();
  const before = readStoredBirth(storage);
  const same = before !== null && before.year === draft.year && before.month === draft.month && before.day === draft.day;
  storeBirth(storage, same ? before : { time: "", place: "", gender: "", ...draft });
}

export function NameMaker({ locale, copy, birth }: { locale: KoreanNameLocale; copy: KoreanNameCopy; birth: BirthWords }): JSX.Element {
  const [draft, setDraft] = useState<Draft>({ year: "", month: "", day: "" });
  const [wish, setWish] = useState<NameWish>("any");
  const [status, setStatus] = useState<Status>("input");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<BirthProblem | null>(null);
  const [shown, setShown] = useState<{ reading: NameReading; texts: NameTexts } | null>(null);
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<KoreanName | null>(null);
  const [cards, setCards] = useState<NameCards | null>(null);
  const [cardState, setCardState] = useState<"idle" | "busy" | "failed">("idle");
  const [shape, setShape] = useState<CardShape>(CARD_SHAPES[0]);
  const run = useRef(0);
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    if (pendingFocus.current === null) return;
    const target = document.getElementById(pendingFocus.current);
    if (target === null) return;
    pendingFocus.current = null;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  });

  const fillFromStored = useEffectEvent(() => {
    const stored = readStoredBirth(tabStorage());
    if (stored !== null) setDraft({ year: stored.year, month: stored.month, day: stored.day });
  });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 탭 저장소는 서버에 없어 첫 그림을 맞춘 뒤에야 읽는다
    fillFromStored();
  }, []);

  function reject(error: BirthDraftError) {
    const next = birthProblem(error, { time: "", place: "", gender: "", ...draft });
    if (next.parts[0]) pendingFocus.current = datePartId(next.parts[0]);
    setProblem(next);
    setStatus("input");
    setBusy(false);
  }

  async function submit() {
    run.current += 1;
    const id = run.current;
    const checked = checkBirthDraft({ time: "", place: "", gender: "", ...draft }, todayFor(locale, Date.now()));
    if (!checked.ok) return reject(checked.error);
    setProblem(null);
    setBusy(true);
    const waiting = setTimeout(() => setStatus("loading"), WAITING_DELAY_MS);
    try {
      const { engine, texts } = await loadNames(locale);
      if (id !== run.current) return;
      const reading = engine.readKoreanNames(checked.input, wish);
      if (!reading.ok) return reject(reading.error);
      rememberBirth(draft);
      setShown({ reading, texts });
      setTurn(0);
      setPicked(null);
      setStatus("result");
      setBusy(false);
      pendingFocus.current = RESULT_TITLE_ID;
      // 카드를 고를 때 기다리지 않게 미리 받아 둔다. 못 받으면 누를 때 다시 받는다.
      void loadCards(locale).then(setCards, () => {});
    } catch {
      // 오류에 넣은 값이 섞일 수 있어 어디에도 남기지 않는다.
      if (id !== run.current) return;
      setStatus(navigator.onLine === false ? "offline" : "failed");
      setBusy(false);
    } finally {
      clearTimeout(waiting);
    }
  }

  async function pick(name: KoreanName) {
    setPicked(name);
    pendingFocus.current = CARD_TITLE_ID;
    if (cards !== null) return;
    setCardState("busy");
    try {
      setCards(await loadCards(locale));
      setCardState("idle");
    } catch {
      setCardState("failed");
    }
  }

  function edit() {
    pendingFocus.current = datePartId("year");
    setStatus("input");
  }

  const failed = status === "failed" || status === "offline";
  const reading = status === "result" ? shown?.reading : undefined;
  const names = reading?.sets[turn % reading.sets.length] ?? [];

  return (
    <>
      <form
        data-status={status}
        // 스크립트가 붙기 전에 나가도 넣은 값이 주소에 실리지 않게 한다.
        method="post"
        noValidate
        className="min-w-0 min-[1100px]:col-start-2 min-[1100px]:data-[status=result]:col-span-2 min-[1100px]:data-[status=result]:col-start-1"
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy) void submit();
        }}
      >
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave className="space-y-3 max-[599px]:p-4">
            {reading ? (
              <div className="flex items-center justify-between gap-4">
                <p data-ux-key={nameKey("input_summary")} className={`${KR_LABEL} min-w-0`}>
                  {fmt(birth.date.full, { year: Number(draft.year), month: birth.date.months[Number(draft.month) - 1] ?? "", day: Number(draft.day) })}
                  {nameJoins(locale).list}
                  {copy.form.wishes[wish]}
                </p>
                <Button variant="link" uxKey={nameKey("edit_input")} className="shrink-0 px-2" onClick={edit}>
                  {birth.edit}
                </Button>
              </div>
            ) : (
              <>
                {problem === null ? null : (
                  <p role="alert" className={`${FIELD_ERROR_CLASS} flex items-center gap-2 font-bold`}>
                    <KrIcon name="warning" size={20} />
                    {birth.birth.fix}
                  </p>
                )}
                <BirthDateField
                  locale={locale}
                  words={birth.birth}
                  errors={birth.errors}
                  draft={draft}
                  problem={problem}
                  onChange={(change) => setDraft((current) => ({ ...current, ...change }))}
                  uxKey={nameKey}
                />
                <fieldset className="min-w-0">
                  <legend className={`${KR_LABEL} mb-1`}>{copy.form.wish}</legend>
                  <div className="flex gap-2">
                    {WISHES.map((one) => (
                      <button key={one} type="button" data-ux-key={nameKey(`wish_${one}`)} aria-pressed={wish === one} onClick={() => setWish(one)} className={choiceClass(wish === one)}>
                        {copy.form.wishes[one]}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <Button type="submit" variant={failed ? "secondary" : "primary"} uxKey={nameKey("submit")} aria-busy={busy || undefined} disabled={busy}>
                  {copy.form.submit}
                </Button>
                <p data-ux-key={nameKey("note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
                  {copy.form.note}
                </p>
              </>
            )}
          </Patch>
        </PatchGrid>
      </form>

      {status === "loading" ? (
        <p role="status" className={`${KR_LABEL} min-[1100px]:col-start-2`}>
          {copy.form.waiting}
        </p>
      ) : null}

      {failed ? (
        <PatchGrid columns={1} className="min-[1100px]:col-start-2">
          <Patch tone="kr-saemosi" weave className="space-y-3">
            <p role="alert" className={`${KR_BRAND} flex items-center gap-2`}>
              <KrIcon name={status === "offline" ? "offline" : "warning"} />
              {status === "offline" ? birth.offlineTitle : copy.form.failTitle}
            </p>
            <p className={KR_BODY}>{status === "offline" ? birth.offlineReason : birth.failReason}</p>
            <Button uxKey={nameKey("retry")} disabled={busy} onClick={() => void submit()}>
              {birth.retry}
            </Button>
          </Patch>
        </PatchGrid>
      ) : null}

      {reading && shown ? (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 min-[840px]:gap-8 min-[1100px]:col-span-2">
          <section aria-labelledby={RESULT_TITLE_ID} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 min-[840px]:grid-cols-[minmax(0,1fr)_minmax(0,460px)] min-[840px]:items-center min-[840px]:gap-8">
            <h2 id={RESULT_TITLE_ID} tabIndex={-1} data-ux-key={nameKey("result_title")} className={`${KR_HEADLINE} scroll-mt-3 min-[840px]:text-[32px] min-[840px]:leading-[40px]`}>
              <ResultTitle text={fmt(reading.missing ? copy.result.missing : copy.result.scarce, { element: birth.elements[reading.element] })} locale={locale} />
            </h2>
            <NameQuilt reading={reading} words={{ title: copy.result.quilt, empty: copy.result.empty, elements: birth.elements }} />
          </section>
          <section aria-label={copy.result.tags} className="min-w-0">
            <NameTags names={names} chosen={picked?.id ?? null} locale={locale} copy={copy} texts={shown.texts} busy={cardState === "busy"} onPick={(name) => void pick(name)} />
            <Button variant="secondary" uxKey={nameKey("more")} className="mt-5" onClick={() => setTurn((now) => now + 1)}>
              <KrIcon name="retry" size={20} />
              {copy.result.more}
            </Button>
          </section>
          {cardState === "failed" && picked !== null ? (
            <div role="alert" className="space-y-3">
              <p className={KR_BODY}>{birth.failReason}</p>
              <Button variant="secondary" onClick={() => void pick(picked)}>
                {birth.retry}
              </Button>
            </div>
          ) : null}
          {picked !== null && cards !== null ? (
            <cards.CardDesk name={picked} shape={shape} locale={locale} copy={copy} texts={shown.texts} cardTexts={cards.cardTexts} glyphs={cards.glyphs} elements={birth.elements} onShape={setShape} />
          ) : null}
        </div>
      ) : null}
    </>
  );
}
