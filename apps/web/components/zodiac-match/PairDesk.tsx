"use client";

/**
 * 띠 둘을 고르면 장면·판정·까닭이 그 자리에서 바뀌는 판이다. 처음 답은 서버가 그려 스크립트 없이도 보인다.
 * 주소에는 띠 번호 둘만 적는다. 고른 것을 저장하거나 기록하지 않는다.
 */
import { useRef, useState, type JSX } from "react";

import { verdictOf, type ZodiacVerdict } from "@crossfate/engines/zodiac-match";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { PairText, PairTitle } from "@/components/pair-match/PairText";
import { Button } from "@/components/ui/Button";
import { Link } from "@/components/ui/Link";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { ZodiacEye, ZodiacEyes, ZodiacUi } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { pairQuery, zodiacEyeHref, zodiacSignHref, type ZodiacPair } from "@/lib/zodiac-match/address";
import { loadZodiacEyes } from "@/lib/zodiac-match/load";
import { gapText, joinText, lineKey, pairVars, sceneLabel, type SignNames } from "@/lib/zodiac-match/words";
import { ddiSlugOf } from "@/server/newyear/constants";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

import { hubKey } from "./keys";
import { PairScene } from "./PairScene";
import { PairSend } from "./PairSend";

export type DeskWords = Pick<ZodiacUi, "pair" | "scene" | "gap" | "gapSame" | "cutoff" | "desk" | "said" | "shareText">;

type Seat = keyof ZodiacPair;

/** 앞이 내가 보는 글, 뒤가 상대가 보는 글이다. 본문이 빈 목록이면 제목만 보인다. */
type EyePair = readonly [ZodiacEye, ZodiacEye];

type Loaded = { state: "first" } | { state: "loading" } | { state: "failed" } | { state: "ready"; eyes: ZodiacEyes };

const BRANCHES = Array.from({ length: 12 }, (_, branch) => branch);

export function PairDesk({
  locale,
  words,
  names,
  verdicts,
  lines,
  first,
  firstEyes,
  sent,
  pageUrl,
  cutoffHref,
}: {
  locale: ZodiacMatchLocale;
  words: DeskWords;
  names: SignNames;
  verdicts: Readonly<Record<ZodiacVerdict, string>>;
  lines: Readonly<Record<string, string>>;
  first: ZodiacPair;
  /** 처음 짝의 글이다. 받은 주소면 본문까지, 보통 허브면 제목만 있다. */
  firstEyes: EyePair;
  /** 누가 보낸 짝이면 참이다. */
  sent: boolean;
  /** 이 쪽의 절대 주소다. 보내는 주소와 저장하는 그림에 적는다. */
  pageUrl: string;
  /** 띠가 바뀌는 날을 푼 글의 주소다. 그 언어에 글이 없으면 null 이다. */
  cutoffHref: string | null;
}): JSX.Element {
  const [pair, setPair] = useState(first);
  const [turn, setTurn] = useState<Seat>("a");
  const [loaded, setLoaded] = useState<Loaded>({ state: "first" });
  const plate = useRef<HTMLDivElement>(null);
  const { a, b } = pair;
  const vars = pairVars(names, a, b);
  const verdict = verdictOf(a, b);
  const { desk } = words;

  function pick(branch: number) {
    const next = { ...pair, [turn]: branch };
    setPair(next);
    setTurn(turn === "a" ? "b" : "a");
    window.history.replaceState(null, "", `${window.location.pathname}${pairQuery(next)}`);
    if (loaded.state === "ready" || loaded.state === "loading") return;
    setLoaded({ state: "loading" });
    loadZodiacEyes(locale).then(
      (eyes) => setLoaded({ state: "ready", eyes }),
      () => setLoaded({ state: "failed" }),
    );
  }

  function restart() {
    setTurn("a");
    plate.current?.scrollIntoView({ block: "center", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  const eyes = eyesOf(loaded, pair, firstEyes);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start min-[1100px]:grid-cols-[minmax(0,576fr)_minmax(0,336fr)] min-[1100px]:gap-x-2">
      <PatchGrid columns={1}>
        <PairScene a={a} b={b} names={names.full} label={sceneLabel(locale, words.scene, names, a, b)} eager drawn={loaded.state !== "first"} />
        <div className="grid grid-cols-2 gap-[2px]">
          {(["a", "b"] as const).map((seat) => (
            <button
              key={seat}
              type="button"
              aria-pressed={turn === seat}
              data-ux-key={hubKey(`seat_${seat}`)}
              onClick={() => setTurn(seat)}
              className="flex min-h-12 min-w-0 cursor-pointer items-center justify-center gap-2 border-y-4 border-transparent bg-(--kr-saemosi) px-2 focus-visible:z-10 aria-pressed:border-b-(--kr-hongwha) dark:bg-(--kr-ottchil-raised)"
            >
              <span className={`${KR_CAPTION} text-(--kr-text-muted)`}>{seat === "a" ? desk.mine : desk.yours}</span>
              <span className={KR_BRAND}>{vars[seat]}</span>
            </button>
          ))}
        </div>
        <div ref={plate} role="group" aria-label={desk.plate} data-ux-key={hubKey("plate")} className="grid grid-cols-6 gap-[2px] max-[359px]:grid-cols-4">
          {BRANCHES.map((branch) => (
            <button
              key={branch}
              type="button"
              aria-pressed={branch === a || branch === b}
              data-ux-key={hubKey(`sign_${ddiSlugOf(branch)}`)}
              onClick={() => pick(branch)}
              className={`${KR_CAPTION} flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center bg-(--kr-saemosi) leading-[18px]! focus-visible:z-10 aria-pressed:bg-(--kr-yeonchija) aria-pressed:font-bold min-[1100px]:min-h-20 dark:bg-(--kr-ottchil-raised) dark:aria-pressed:bg-(--kr-mosi-muted) dark:aria-pressed:text-(--kr-ottchil)`}
            >
              <span aria-hidden="true">
                <KitFigure asset={kitAssetOfBranch(branch)} size={160} box={32} alt={names.full[branch] ?? ""} eager className="block! rounded-full bg-transparent! min-[1100px]:size-12! dark:bg-(--kr-mosi-muted)!" />
              </span>
              {names.tile[branch]}
            </button>
          ))}
        </div>
      </PatchGrid>

      <PatchGrid columns={1} className="-mt-[2px] min-[1100px]:mt-0">
        <Patch tone="kr-saemosi" className="px-5! py-4!">
          <div role="status" data-ux-key={hubKey("answer")}>
            <h2 className={KR_HEADLINE}>
              <PairText text={verdicts[verdict]} locale={locale} />
            </h2>
            <p className={`${KR_BODY} mt-1`}>
              <PairText text={lines[lineKey(a, b)] ?? ""} locale={locale} />
            </p>
          </div>
          <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{gapText({ gap: words.gap, same: words.gapSame }, names, a, b)}</p>
          {cutoffHref === null ? (
            <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{words.cutoff}</p>
          ) : (
            <Link href={cutoffHref} prefetch={false} data-ux-key={hubKey("cutoff")} className={`${KR_CAPTION} -mb-2 inline-flex min-h-9 items-center underline underline-offset-4`}>
              {words.cutoff}
            </Link>
          )}
        </Patch>
        <div className={`grid gap-[2px] min-[1100px]:grid-cols-1 ${eyes === null || eyes[0].body.length === 0 ? "grid-cols-2" : "grid-cols-1 min-[600px]:grid-cols-2"}`}>
          {([[a, b], [b, a]] as const).map(([from, to], index) => (
            <Patch key={index} tone={index === 0 ? "kr-yeonjjok" : "kr-saemosi"} className="min-h-[120px] p-4!">
              <p className={KR_CAPTION}>{fmt(desk.eye, pairVars(names, from, to))}</p>
              <EyeText locale={locale} eye={eyes?.[index] ?? null} words={desk} state={loaded.state} href={loaded.state === "failed" ? zodiacSignHref(locale, ddiSlugOf(from)) : zodiacEyeHref(locale, from, to)} uxKey={hubKey(`eye_${index + 1}`)} />
            </Patch>
          ))}
        </div>
        <Patch tone="kr-saemosi" className="px-5! pt-0! pb-4!">
          <PairSend key={`${a}-${b}`} locale={locale} pageUrl={pageUrl} words={words} names={names} pair={pair} verdict={verdicts[verdict]} titles={eyes === null ? null : [eyes[0].title, eyes[1].title]} early={sent || loaded.state === "ready"} />
          {sent ? (
            <Button uxKey={hubKey("restart")} onClick={restart} className="mt-2">
              {desk.restart}
            </Button>
          ) : null}
        </Patch>
      </PatchGrid>
    </div>
  );
}

/** 아직 받지 못했으면 null 이다. */
function eyesOf(loaded: Loaded, { a, b }: ZodiacPair, first: EyePair): EyePair | null {
  if (loaded.state === "first") return first;
  if (loaded.state !== "ready") return null;
  const [mine, yours] = [ddiSlugOf(a), ddiSlugOf(b)];
  return [loaded.eyes[mine].eyes[yours], loaded.eyes[yours].eyes[mine]];
}

function EyeText({ locale, eye, words, state, href, uxKey }: { locale: ZodiacMatchLocale; eye: ZodiacEye | null; words: ZodiacUi["desk"]; state: Loaded["state"]; href: string; uxKey: string }): JSX.Element {
  // 자리까지 가는 주소는 브라우저가 스스로 열어야 닿은 자리에 테두리가 켜진다.
  const link = (
    <a href={href} data-ux-key={uxKey} className={`${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`}>
      {words.read}
    </a>
  );
  if (eye === null) {
    return (
      <>
        <p className={`${KR_LABEL} mt-1`}>{state === "failed" ? words.failed : words.loading}</p>
        {state === "failed" ? link : null}
      </>
    );
  }
  return (
    <>
      <p className={`${KR_BRAND} mt-0.5`}>
        <PairTitle text={eye.title} locale={locale} />
      </p>
      {eye.body.length === 0 ? (
        link
      ) : (
        <p className={`${KR_BODY} mt-2`}>
          <PairText text={joinText(locale, eye.body)} locale={locale} />
        </p>
      )}
    </>
  );
}
