"use client";

/** 어느 분인지 고르고 한글·한자 지방을 받는 도구다. 넣은 성과 본관은 이 컴포넌트의 상태에만 있고 어디에도 쓰지 않는다. */
import { useId, useState, useSyncExternalStore, type JSX } from "react";
import { flushSync } from "react-dom";

import { isWhole, readClan, soundOf, type Clan, type JibangKin } from "@crossfate/engines/jibang";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { choiceClass, Field } from "@/components/ui/Field";
import { CLAN_PLACES, HUSBANDS, JIBANG_TOOL, readingNote, SCRIPT_NAMES, WHO_NAMES, WHO_ROWS } from "@/content/jesa/jibang-tool";
import { fmt } from "@/i18n/format";
import { GLYPH_BOX, loadClanGlyphs, loadGlyphs, type JibangGlyphs } from "@/lib/jibang/glyphs";
import { clanKin, JIBANG_WHO, linesOf, type JibangLines, type JibangWho, type Script } from "@/lib/jibang/who";
import { isInApp, kakaoOpenUrl, lunarDevice, type LunarDevice } from "@/lib/lunar/device";

import { CopyDesk } from "./CopyDesk";
import { JibangPrint } from "./JibangPrint";
import { JibangGlyph, JibangSheet } from "./JibangSheet";
import { jesaKey } from "./keys";

const SCRIPTS: readonly Script[] = ["hangul", "hanja"];
const NOT_THIS = "none";

const clanId = (clan: Clan): string => clan.seatHanja + clan.surnameHanja;
const subscribeNothing = () => () => {};

/** 서버는 어느 기기인지 모른다. 첫 그림을 맞춘 뒤에 안다. */
const useDevice = (): LunarDevice | null =>
  useSyncExternalStore(
    subscribeNothing,
    () => lunarDevice(navigator.userAgent, navigator.maxTouchPoints),
    () => null,
  );

export function JibangDesk({ id, className, pageUrl }: { id: string; className: string; pageUrl: string }): JSX.Element {
  const [who, setWho] = useState<JibangWho | null>(null);
  const [seat, setSeat] = useState("");
  const [surname, setSurname] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [copying, setCopying] = useState<Script | null>(null);
  /** 마지막으로 누른 인쇄다. 메뉴로 인쇄하면 완성된 종이를 모두 낸다. */
  const [printing, setPrinting] = useState<Script | null>(null);
  const [base, setBase] = useState<JibangGlyphs | null>(null);
  const [clanGlyphs, setClanGlyphs] = useState<JibangGlyphs | null>(null);
  const [failed, setFailed] = useState(false);
  const device = useDevice();
  const inApp = device !== null && isInApp(device);

  const woman = who === null ? null : clanKin(who);
  /** 본관 글자는 여자분을 모실 때만 있으면 된다. */
  const glyphs = base === null || (woman !== null && clanGlyphs === null) ? null : { ...base, ...clanGlyphs };
  const reading = readClan(seat, surname);
  const clan = reading.status === "found" ? (reading.clans.find((one) => clanId(one) === picked) ?? null) : null;

  function load(next: JibangWho) {
    setFailed(false);
    const parts = [base === null ? loadGlyphs().then(setBase) : null, clanGlyphs === null && clanKin(next) !== null ? loadClanGlyphs().then(setClanGlyphs) : null];
    Promise.all(parts).catch(() => setFailed(true));
  }
  function choose(next: JibangWho) {
    load(next);
    // 다른 분의 본관이 그대로 남으면 틀린 지방이 된다.
    if (clanKin(next) !== woman) {
      setSeat("");
      setSurname("");
      setPicked(null);
    }
    setWho(next);
    setPrinting(null);
  }
  function type(set: (value: string) => void, value: string) {
    set(value);
    setPicked(null);
    setPrinting(null);
  }
  function print(script: Script) {
    flushSync(() => setPrinting(script));
    window.print();
  }

  const sheets = SCRIPTS.flatMap((script) => {
    const lines = who === null ? null : linesOf(who, script, clan);
    return lines === null ? [] : [{ script, lines }];
  });
  const hangulOnly = who !== null && sheets.length < SCRIPTS.length;
  const ready = sheets.filter(({ script, lines }) => lines.every(isWhole) && (printing === null || printing === script));
  const copied = sheets.find(({ script }) => script === copying);

  return (
    <div className="grid gap-x-10 gap-y-8 min-[1100px]:grid-cols-2">
      <div className="min-w-0">
        <WhoChoices id={id} className={className} who={who} onChoose={choose} />
        {inApp ? <InAppNote device={device} pageUrl={pageUrl} /> : null}
        {who !== null && woman !== null ? (
          <ClanForm
            kin={woman}
            seat={seat}
            surname={surname}
            picked={picked}
            glyphs={glyphs}
            onSeat={(value) => type(setSeat, value)}
            onSurname={(value) => type(setSurname, value)}
            onPick={(value) => {
              setPicked(value);
              setPrinting(null);
            }}
          />
        ) : null}
      </div>
      <div className="min-w-0">
        <div role="status">
          {who !== null && glyphs !== null ? (
            <h2 className={KR_BRAND}>{fmt(JIBANG_TOOL.sheet.whose, { name: WHO_NAMES[who] })}</h2>
          ) : (
            <p className={`${KR_BODY} border border-dashed border-(--kr-text-muted) p-5`}>{who === null ? JIBANG_TOOL.empty : failed ? JIBANG_TOOL.failed : JIBANG_TOOL.loading}</p>
          )}
        </div>
        {failed && who !== null && glyphs === null ? (
          <Button variant="secondary" uxKey={jesaKey("jibang", "retry")} onClick={() => load(who)} className="mt-3 max-w-[320px]">
            {JIBANG_TOOL.retry}
          </Button>
        ) : null}
        {who === null || glyphs === null ? null : (
          <>
            <div className="mt-3 grid grid-cols-2 gap-4">
              {sheets.map(({ script, lines }) => (
                <Paper key={script} script={script} lines={lines} glyphs={glyphs} inApp={inApp} onCopy={() => setCopying(script)} onPrint={() => print(script)} />
              ))}
              {hangulOnly ? <p className={`${KR_LABEL} self-center break-keep`}>{JIBANG_TOOL.hangulOnly}</p> : null}
            </div>
            {inApp ? null : <p className={`${KR_CAPTION} mt-4`}>{JIBANG_TOOL.scale}</p>}
            {!hangulOnly && (woman === null || who !== woman) ? <p className={`${KR_LABEL} mt-3`}>{JIBANG_TOOL.office}</p> : null}
          </>
        )}
      </div>
      {who !== null && glyphs !== null && ready.length > 0 ? <JibangPrint name={WHO_NAMES[who]} sheets={ready.map(({ lines }) => lines)} glyphs={glyphs} pageUrl={pageUrl} /> : null}
      {copied !== undefined && glyphs !== null ? <CopyDesk lines={copied.lines} glyphs={glyphs} onClose={() => setCopying(null)} /> : null}
    </div>
  );
}

function WhoChoices({ id, className, who, onChoose }: { id: string; className: string; who: JibangWho | null; onChoose: (who: JibangWho) => void }): JSX.Element {
  const name = useId();
  const elder = who !== null && /grand/.test(who);
  return (
    <fieldset data-ux-key={jesaKey("jibang", "who")} className="min-w-0">
      <legend>
        <h2 id={id} className={`${KR_HEADLINE} ${className}`}>
          {JIBANG_TOOL.question}
        </h2>
      </legend>
      <p className={`${KR_BODY} mt-1`}>{JIBANG_TOOL.whose}</p>
      <div className="mt-4 grid gap-2">
        {WHO_ROWS.map((row) => (
          <div key={row[0]} className="flex gap-2">
            {row.map((one) => (
              <label key={one} className={`${choiceClass(one === who)} basis-0 break-keep`}>
                <input type="radio" name={name} value={one} checked={one === who} onChange={() => onChoose(one)} className="sr-only" />
                {JIBANG_WHO[one].length > 1 ? fmt(JIBANG_TOOL.together, { name: WHO_NAMES[one] }) : WHO_NAMES[one]}
              </label>
            ))}
          </div>
        ))}
      </div>
      <p role="status" className={`${KR_LABEL} ${elder ? "mt-3" : ""}`}>
        {elder ? JIBANG_TOOL.elder : null}
      </p>
    </fieldset>
  );
}

function ClanForm({
  kin,
  seat,
  surname,
  picked,
  glyphs,
  onSeat,
  onSurname,
  onPick,
}: {
  kin: JibangKin;
  seat: string;
  surname: string;
  picked: string | null;
  glyphs: JibangGlyphs | null;
  onSeat: (value: string) => void;
  onSurname: (value: string) => void;
  onPick: (value: string) => void;
}): JSX.Element {
  const { clan: words, noHanja } = JIBANG_TOOL;
  const name = WHO_NAMES[kin];
  const group = useId();
  const reading = readClan(seat, surname);
  const note = readingNote(reading);
  const field = { autoComplete: "off", autoCorrect: "off", spellCheck: false, maxLength: 8 } as const;
  return (
    <section aria-labelledby={`${group}-title`} className="mt-8 border-t border-(--kr-seam-line) pt-5">
      <h3 id={`${group}-title`} className={KR_BRAND}>
        {fmt(words.title, { name })}
      </h3>
      <p className={`${KR_BODY} mt-1`}>{words.lead}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field {...field} label={words.seat} placeholder={words.seatHint} uxKey={jesaKey("jibang", "seat")} value={seat} onChange={(event) => onSeat(event.target.value)} />
        <Field {...field} label={words.surname} placeholder={words.surnameHint} uxKey={jesaKey("jibang", "surname")} value={surname} onChange={(event) => onSurname(event.target.value)} />
      </div>
      <p className={`${KR_LABEL} mt-2`}>{fmt(words.own, { name, husband: HUSBANDS[kin] ?? "" })}</p>
      <p className={`${KR_CAPTION} mt-1 text-(--kr-text-muted)`}>{words.privacy}</p>
      <div role="status">{note === null ? null : <p className={`${KR_BODY} mt-3 border-l-4 border-(--kr-text) pl-3`}>{note}</p>}</div>
      {reading.status === "found" && glyphs !== null ? (
        <fieldset data-ux-key={jesaKey("jibang", "clan")} className="mt-4 min-w-0">
          <legend className={`${KR_BODY} font-bold`}>{words.pick}</legend>
          <div className="mt-2 grid gap-2">
            {reading.clans.map((clan) => {
              const id = clanId(clan);
              const place = CLAN_PLACES[clan.seatHanja];
              return (
                <label key={id} className={`${choiceClass(picked === id)} justify-start! gap-3 px-4!`}>
                  <input type="radio" name={group} value={id} checked={picked === id} onChange={() => onPick(id)} className="sr-only" />
                  <HanjaRow glyphs={glyphs} text={`${clan.seatHanja}${clan.surnameHanja}\u6c0f`} />
                  <span className="min-w-0 text-left">
                    {clan.seat} {clan.surname}씨
                    {place !== undefined ? (
                      <span className={`${KR_CAPTION} block`}>{place}</span>
                    ) : reading.clans.length > 1 ? (
                      // 소리가 같은 후보 둘이 낭독기에서 같은 이름이 되지 않게 한다.
                      <span lang="ko-Hani" className="sr-only">
                        {" "}
                        {id}
                      </span>
                    ) : null}
                  </span>
                </label>
              );
            })}
            <label className={`${choiceClass(picked === NOT_THIS)} justify-start! px-4!`}>
              <input type="radio" name={group} value={NOT_THIS} checked={picked === NOT_THIS} onChange={() => onPick(NOT_THIS)} className="sr-only" />
              {words.not}
            </label>
          </div>
          <div role="status">{picked === NOT_THIS ? <p className={`${KR_BODY} mt-3`}>{noHanja}</p> : null}</div>
        </fieldset>
      ) : null}
    </section>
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

function Paper({
  script,
  lines,
  glyphs,
  inApp,
  onCopy,
  onPrint,
}: {
  script: Script;
  lines: JibangLines;
  glyphs: JibangGlyphs;
  inApp: boolean;
  onCopy: () => void;
  onPrint: () => void;
}): JSX.Element {
  const { left, right, copy, print, gap, gapLocked } = JIBANG_TOOL;
  const whole = lines.every(isWhole);
  const title = SCRIPT_NAMES[script];
  return (
    <section aria-label={title} data-script={script} className="min-w-0">
      <h3 className={`${KR_LABEL} text-center font-bold`}>{title}</h3>
      <JibangSheet lines={lines} glyphs={glyphs} className="mx-auto mt-2 h-[264px] w-auto min-[1100px]:h-[330px]" />
      <div className={`${KR_LABEL} mt-2 text-center break-keep`}>
        {lines.map((line, at) => (
          <p key={at}>
            {lines.length > 1 ? <span className="sr-only">{at === 0 ? left : right} </span> : null}
            {soundOf(line, " (본관과 성) ")}
          </p>
        ))}
      </div>
      {whole ? (
        <div className="mt-3 grid gap-2">
          <Button variant="secondary" uxKey={jesaKey("jibang", `${script}_copy`)} aria-label={`${title} ${copy}`} onClick={onCopy} className="px-2!">
            {copy}
          </Button>
          {inApp ? null : (
            <Button variant="secondary" uxKey={jesaKey("jibang", `${script}_print`)} aria-label={`${title} ${print}`} onClick={onPrint} className="px-2!">
              {print}
            </Button>
          )}
        </div>
      ) : (
        <p className={`${KR_LABEL} mt-3`}>
          {gap} {inApp ? null : gapLocked}
        </p>
      )}
    </section>
  );
}

/** 다 넣은 뒤에 알리면 헛일이 되므로 성과 본관을 묻기 전에 둔다. */
function InAppNote({ device, pageUrl }: { device: "kakao" | "in_app"; pageUrl: string }): JSX.Element {
  const { inApp } = JIBANG_TOOL;
  return (
    <div data-ux-key={jesaKey("jibang", "in_app")} className="mt-5 border-2 border-(--kr-text) p-4">
      <p className={`${KR_BODY} font-bold`}>{inApp.note}</p>
      <p className={`${KR_LABEL} mt-1`}>{device === "kakao" ? inApp.kakao : inApp.other}</p>
      {device === "kakao" ? (
        <a href={kakaoOpenUrl(pageUrl)} data-ux-key={jesaKey("jibang", "open_browser")} className={`${KR_SECONDARY_BUTTON} mt-3 max-w-[320px]`}>
          {inApp.open}
        </a>
      ) : null}
    </div>
  );
}
