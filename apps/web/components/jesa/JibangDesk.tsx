"use client";

/** 어느 분인지 고르고 한글·한자 지방을 받는 도구다. 넣은 성과 본관은 브라우저의 상태에만 있고 어디에도 쓰지 않는다. */
import { useId, useState, useSyncExternalStore, type JSX } from "react";
import { flushSync } from "react-dom";

import { isWhole } from "@crossfate/engines/jibang";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { choiceClass } from "@/components/ui/Field";
import type { JibangToolCopy } from "@/content/jesa/jibang-copy/types";
import { fmt } from "@/i18n/format";
import type { JibangLocale } from "@/i18n/jesa-locales";
import { loadClanGlyphs, loadGlyphs, type JibangGlyphs } from "@/lib/jibang/glyphs";
import { readAloud } from "@/lib/jibang/reading";
import { clanKin, linesOf, WHO_ROWS, type JibangLines, type JibangWho, type Script } from "@/lib/jibang/who";
import { isInApp, kakaoOpenUrl, lunarDevice, type LunarDevice } from "@/lib/lunar/device";

import { ClanForm, type PickedClan } from "./ClanForm";
import { CopyDesk } from "./CopyDesk";
import { JibangPrint } from "./JibangPrint";
import { JibangSheet } from "./JibangSheet";
import { jesaKey } from "./keys";

const SCRIPTS: readonly Script[] = ["hangul", "hanja"];

const subscribeNothing = () => () => {};

/** 서버는 어느 기기인지 모른다. 첫 그림을 맞춘 뒤에 안다. */
const useDevice = (): LunarDevice | null =>
  useSyncExternalStore(
    subscribeNothing,
    () => lunarDevice(navigator.userAgent, navigator.maxTouchPoints),
    () => null,
  );

export function JibangDesk({ id, className, pageUrl, copy, locale = "ko" }: { id: string; className: string; pageUrl: string; copy: JibangToolCopy; locale?: JibangLocale }): JSX.Element {
  const [who, setWho] = useState<JibangWho | null>(null);
  const [clan, setClan] = useState<PickedClan | null>(null);
  const [copying, setCopying] = useState<Script | null>(null);
  /** 마지막으로 누른 인쇄다. 메뉴로 인쇄하면 완성된 종이를 모두 낸다. */
  const [printing, setPrinting] = useState<Script | null>(null);
  const [base, setBase] = useState<JibangGlyphs | null>(null);
  const [clanGlyphs, setClanGlyphs] = useState<JibangGlyphs | null>(null);
  const [failed, setFailed] = useState(false);
  const device = useDevice();
  const inApp = device !== null && isInApp(device);

  const woman = who === null ? null : clanKin(who);
  const name = who === null ? "" : (copy.names[who] ?? "");
  const meaning = who === null ? undefined : copy.meanings[who];
  /** 본관 글자는 여자분을 모실 때만 있으면 된다. */
  const glyphs = base === null || (woman !== null && clanGlyphs === null) ? null : { ...base, ...clanGlyphs };

  function load(next: JibangWho) {
    setFailed(false);
    const parts = [base === null ? loadGlyphs().then(setBase) : null, clanGlyphs === null && clanKin(next) !== null ? loadClanGlyphs().then(setClanGlyphs) : null];
    Promise.all(parts).catch(() => setFailed(true));
  }
  function choose(next: JibangWho) {
    load(next);
    // 다른 분의 본관이 그대로 남으면 틀린 지방이 된다. 넣던 글은 `ClanForm` 의 `key` 가 지운다.
    if (clanKin(next) !== woman) setClan(null);
    setWho(next);
    setPrinting(null);
  }
  function print(script: Script) {
    flushSync(() => setPrinting(script));
    window.print();
  }

  const sheets = SCRIPTS.flatMap((script) => {
    const lines = who === null ? null : linesOf(who, script, clan?.clan ?? null);
    return lines === null ? [] : [{ script, lines, sounds: lines.map((line) => readAloud(line, copy.reading, clan?.spoken ?? null)) }];
  });
  const hangulOnly = who !== null && sheets.length < SCRIPTS.length;
  const ready = sheets.filter(({ script, lines }) => lines.every(isWhole) && (printing === null || printing === script));
  const copied = sheets.find(({ script }) => script === copying);

  return (
    <div className="grid gap-x-10 gap-y-8 min-[1100px]:grid-cols-2">
      <div className="min-w-0">
        <WhoChoices id={id} className={className} who={who} copy={copy} onChoose={choose} />
        {inApp ? <InAppNote device={device} pageUrl={pageUrl} copy={copy.inApp} /> : null}
        {woman !== null ? (
          <ClanForm
            key={woman}
            kin={woman}
            copy={copy}
            glyphs={glyphs}
            onClan={(next) => {
              setClan(next);
              setPrinting(null);
            }}
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <div role="status">
          {who !== null && glyphs !== null ? (
            <>
              <h2 className={KR_BRAND}>{fmt(copy.sheet.whose, { name })}</h2>
              {meaning === undefined ? null : <p className={`${KR_BODY} mt-1`}>{meaning}</p>}
            </>
          ) : (
            <p className={`${KR_BODY} border border-dashed border-(--kr-text-muted) p-5`}>{who === null ? copy.empty : failed ? copy.failed : copy.loading}</p>
          )}
        </div>
        {failed && who !== null && glyphs === null ? (
          <Button variant="secondary" uxKey={jesaKey("jibang", "retry")} onClick={() => load(who)} className="mt-3 max-w-[320px]">
            {copy.retry}
          </Button>
        ) : null}
        {who === null || glyphs === null ? null : (
          <>
            <div className="mt-3 grid grid-cols-2 gap-4">
              {sheets.map(({ script, lines, sounds }) => (
                <Paper key={script} locale={locale} script={script} lines={lines} sounds={sounds} glyphs={glyphs} inApp={inApp} copy={copy} onCopy={() => setCopying(script)} onPrint={() => print(script)} />
              ))}
              {hangulOnly ? <p className={`${KR_LABEL} self-center break-keep`}>{copy.hangulOnly}</p> : null}
            </div>
            {copy.readingNote === null ? null : <p className={`${KR_CAPTION} mt-4`}>{copy.readingNote}</p>}
            {inApp ? null : <p className={`${KR_CAPTION} ${copy.readingNote === null ? "mt-4" : "mt-1"}`}>{copy.scale}</p>}
            {!hangulOnly && (woman === null || who !== woman) ? <p className={`${KR_LABEL} mt-3`}>{copy.office}</p> : null}
          </>
        )}
      </div>
      {who !== null && glyphs !== null && ready.length > 0 ? <JibangPrint name={name} sheets={ready} glyphs={glyphs} pageUrl={pageUrl} copy={copy.sheet} /> : null}
      {copied !== undefined && glyphs !== null ? <CopyDesk lines={copied.lines} glyphs={glyphs} copy={copy} onClose={() => setCopying(null)} /> : null}
    </div>
  );
}

function WhoChoices({ id, className, who, copy, onChoose }: { id: string; className: string; who: JibangWho | null; copy: JibangToolCopy; onChoose: (who: JibangWho) => void }): JSX.Element {
  const name = useId();
  const elder = who !== null && /grand/.test(who);
  const rows = WHO_ROWS.filter((row) => row.every((one) => copy.labels[one] !== undefined));
  return (
    <fieldset data-ux-key={jesaKey("jibang", "who")} className="min-w-0">
      <legend>
        <h2 id={id} className={`${KR_HEADLINE} ${className}`}>
          {copy.question}
        </h2>
      </legend>
      <p className={`${KR_BODY} mt-1`}>{copy.whose}</p>
      <div className="mt-4 grid gap-2">
        {rows.map((row) => {
          const side = row[0] === undefined ? undefined : copy.sides[row[0]];
          // 「Grandmother」 는 휴대폰의 세 칸에 보통 크기로 들지 않는다. 320px 에서는 두 칸으로 접는다.
          const long = row.some((one) => copy.labels[one]?.split(/[\s-]/).some((word) => word.length > 8));
          return (
            <div key={row[0]} className="min-w-0">
              {side === undefined ? null : (
                <p aria-hidden="true" className={`${KR_CAPTION} mb-1`}>
                  {side}
                </p>
              )}
              <div className={`flex gap-2 ${long ? "max-[340px]:flex-wrap" : ""}`}>
                {row.map((one) => (
                  <label
                    key={one}
                    className={`${choiceClass(one === who)} basis-0 break-keep ${long ? "max-[400px]:px-0.5! max-[400px]:text-[14px]! max-[374px]:text-[13px]! max-[340px]:basis-[calc(50%-4px)]!" : ""}`}
                  >
                    <input type="radio" name={name} value={one} checked={one === who} onChange={() => onChoose(one)} className="sr-only" />
                    {side === undefined ? null : <span className="sr-only">{side}</span>} {copy.labels[one]}
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p role="status" className={`${KR_LABEL} ${elder ? "mt-3" : ""}`}>
        {elder ? copy.elder : null}
      </p>
    </fieldset>
  );
}

/** 로마자로 적은 성과 「-ssi」 다. 번체와 태국어에서 붙임표 뒤에 줄이 바뀌면 성이 잘려 읽힌다. */
const SURNAME_SSI = /(\S+-ssi)/;

function Sound({ text, locale }: { text: string; locale: JibangLocale }): JSX.Element {
  if (locale !== "th" && locale !== "zh-hant") return <>{text}</>;
  return (
    <>
      {text.split(SURNAME_SSI).map((part, at) =>
        at % 2 === 0 ? part : (
          <span key={at} className="whitespace-nowrap">
            {part}
          </span>
        ),
      )}
    </>
  );
}

interface PaperProps {
  locale: JibangLocale;
  script: Script;
  lines: JibangLines;
  sounds: readonly string[];
  glyphs: JibangGlyphs;
  inApp: boolean;
  copy: JibangToolCopy;
  onCopy: () => void;
  onPrint: () => void;
}

function Paper({ locale, script, lines, sounds, glyphs, inApp, copy, onCopy, onPrint }: PaperProps): JSX.Element {
  const whole = lines.every(isWhole);
  const title = copy.scripts[script];
  return (
    <section aria-label={title} data-script={script} className="min-w-0">
      <h3 className={`${KR_LABEL} text-center font-bold`}>{title}</h3>
      <JibangSheet lines={lines} glyphs={glyphs} className="mx-auto mt-2 h-[264px] w-auto min-[1100px]:h-[330px]" />
      <div className={`${KR_LABEL} kr-by-word mt-2 text-center break-keep`}>
        {sounds.map((sound, at) => (
          <p key={at}>
            {sounds.length > 1 ? <span className="sr-only">{at === 0 ? copy.left : copy.right} </span> : null}
            <Sound text={sound} locale={locale} />
          </p>
        ))}
      </div>
      {whole ? (
        <div className="mt-3 grid gap-2">
          <Button variant="secondary" uxKey={jesaKey("jibang", `${script}_copy`)} aria-label={fmt(copy.copyLabel, { script: title })} onClick={onCopy} className="px-2!">
            {copy.copy}
          </Button>
          {inApp ? null : (
            <Button variant="secondary" uxKey={jesaKey("jibang", `${script}_print`)} aria-label={fmt(copy.printLabel, { script: title })} onClick={onPrint} className="px-2!">
              {copy.print}
            </Button>
          )}
        </div>
      ) : (
        <p className={`${KR_LABEL} mt-3`}>
          {copy.gap} {inApp ? null : copy.gapLocked}
        </p>
      )}
    </section>
  );
}

/** 다 넣은 뒤에 알리면 헛일이 되므로 성과 본관을 묻기 전에 둔다. */
function InAppNote({ device, pageUrl, copy }: { device: "kakao" | "in_app"; pageUrl: string; copy: JibangToolCopy["inApp"] }): JSX.Element {
  return (
    <div data-ux-key={jesaKey("jibang", "in_app")} className="mt-5 border-2 border-(--kr-text) p-4">
      <p className={`${KR_BODY} font-bold`}>{copy.note}</p>
      <p className={`${KR_LABEL} mt-1`}>{device === "kakao" ? copy.kakao : copy.other}</p>
      {device === "kakao" ? (
        <a href={kakaoOpenUrl(pageUrl)} data-ux-key={jesaKey("jibang", "open_browser")} className={`${KR_SECONDARY_BUTTON} mt-3 max-w-[320px]`}>
          {copy.open}
        </a>
      ) : null}
    </div>
  );
}
